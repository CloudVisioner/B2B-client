// Clicks through the main flows in a real browser, once per language. It FAILS when
//   - any GraphQL answer has an error (BAD_USER_INPUT and friends),
//   - any request carries Korean text (the test only types English, so it is a translated label),
//   - an expected request is never sent.
// Needs a running web app, API and THROWAWAY database (see e2e/README.md). Never point it at real data.
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const WEB = process.env.WEB_URL || 'http://localhost:3201';
const API = process.env.API_URL || 'http://localhost:4301/graphql';
const MONGO = process.env.MONGO_CONTAINER || 'b2b-mongo';
const DB = process.env.E2E_DB || 'ServiceMarketplace_e2e_test';
if (!DB.endsWith('_test') || !API.includes('localhost')) throw new Error('This test only runs on a local *_test database.');
const LOCALES = (process.env.LOCALES || 'en,ko').split(',');
const KO = JSON.parse(readFileSync(new URL('../libs/i18n/ko.json', import.meta.url), 'utf8'));
const HANGUL = /[가-힣]/;
const PASSWORD = 'Passw0rd!e2e';

const mongo = (js) => execFileSync('docker', ['exec', MONGO, 'mongosh', '--quiet', DB, '--eval', js]).toString().trim();
const failures = [];
let sent = 0;

function watch(context, where) {
  context.on('request', (r) => {
    if (r.url() !== API || r.method() !== 'POST') return;
    const body = r.postData() || '';
    if (!body.startsWith('{')) return; // file upload
    sent++;
    const { operationName, variables } = JSON.parse(body);
    if (HANGUL.test(JSON.stringify(variables ?? {}))) failures.push(`${where()} ${operationName}: translated text sent: ${JSON.stringify(variables)}`);
  });
  context.on('response', async (res) => {
    if (res.url() !== API || res.request().method() !== 'POST') return;
    const json = await res.json().catch(() => null);
    for (const e of json?.errors || []) failures.push(`${where()} ${res.request().postDataJSON()?.operationName}: ${e.message}`);
  });
}

async function run(locale) {
  const tag = `${locale}${Date.now().toString(36).slice(-5)}`;
  let step = 'start';
  const where = () => `[${locale}] ${step}:`;
  const t = (key) => (locale === 'ko' ? KO[key] || key : key).replace(/^[a-z]+\|/, '');
  const url = (path) => `${WEB}${locale === 'ko' ? '/ko' : ''}${path}`;
  const browser = await chromium.launch({ channel: 'chrome' });
  const actor = async () => {
    const context = await browser.newContext({ locale: locale === 'ko' ? 'ko-KR' : 'en-US', viewport: { width: 1440, height: 1000 } });
    await context.addCookies([{ name: 'NEXT_LOCALE', value: locale, url: WEB }]);
    watch(context, where);
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    page.on('dialog', (d) => d.accept());
    page.on('pageerror', (e) => failures.push(`${where()} page crashed: ${e.message}`));
    return page;
  };
  /** Does the action and waits for the named request to be answered without an error. */
  const op = async (page, name, action) => {
    const answer = page.waitForResponse((r) => r.url() === API && (r.request().postData() || '').includes(`"operationName":"${name}"`));
    answer.catch(() => {});
    await action();
    const res = await answer;
    const json = await res.json();
    if (json.errors) throw new Error(`${name} refused: ${json.errors[0].message}`);
    return { data: json.data, variables: res.request().postDataJSON().variables };
  };
  const button = (page, key) => page.getByRole('button', { name: t(key) }).first();
  const byPlaceholder = (page, key) => page.getByPlaceholder(t(key)).first();
  const select = (page, value) => page.locator(`select:has(option[value="${value}"])`).first();
  const check = (ok, what) => { if (!ok) failures.push(`${where()} ${what}`); };
  /** Types like a Korean keyboard (real composition events) into a budget field that must keep digits only. */
  const koreanTyping = async (page) => {
    const field = page.getByPlaceholder('3500');
    const ime = await page.context().newCDPSession(page);
    const compose = async (half, full) => {
      await ime.send('Input.imeSetComposition', { text: half, selectionStart: 1, selectionEnd: 1 });
      if (full) await ime.send('Input.insertText', { text: full });
    };
    const expect = async (digits, when) => check((await field.inputValue()) === digits, `budget ${when}: "${await field.inputValue()}" instead of "${digits}"`);
    await field.fill('');
    await field.pressSequentially('12');
    await compose('ㅎ'); // half a letter, still being built
    await expect('12', 'while composing');
    await compose('하', '한');
    await field.pressSequentially('3원');
    await expect('123', 'after Korean letters');
    await field.fill('1,000,000원');
    await expect('1000000', 'after pasting 1,000,000원');
    // the currency sign must end before the text starts
    const [textStart, prefixEnd] = await field.evaluate((el) => [el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingLeft), el.previousElementSibling.getBoundingClientRect().right]);
    check(textStart >= prefixEnd + 4, `budget text starts at ${textStart}, the currency sign ends at ${prefixEnd}`);
  };

  /** A company or profile name: a lone Korean letter is refused with a message, a half-typed syllable is not judged. */
  const badNames = async (page, field) => {
    const ime = await page.context().newCDPSession(page);
    const error = page.getByTestId('name-error');
    const message = async (key, when) => {
      const text = (await error.count()) ? await error.innerText() : '';
      check(text === (key ? t(key) : ''), `name ${when}: message "${text}"`);
    };
    const lone = 'The name has unfinished Korean letters (such as ㄱ or ㅏ). Please type full syllables.';
    await field.fill('');
    await ime.send('Input.imeSetComposition', { text: 'ㅎ', selectionStart: 1, selectionEnd: 1 });
    await message(null, 'while composing');
    await ime.send('Input.insertText', { text: '한빛' });
    await message(null, 'after a full word');
    await field.fill('ㄹㄴㅇㄹㄴㅇ');
    await message(lone, 'with lone letters');
    await field.fill('  a  ');
    await message('The name must have at least 2 letters or numbers.', 'with one letter');
    await field.fill('ㄹㄴㅇㄹㄴㅇ');
  };
  /** Presses the button of a form with a bad name: the named request must not leave the browser. */
  const notSent = async (page, name, action) => {
    let went = false;
    const seen = (r) => (went ||= (r.postData() || '').includes(`"operationName":"${name}"`));
    page.on('request', seen);
    await action();
    await page.waitForTimeout(800);
    page.off('request', seen);
    check(!went, `${name} was sent with a bad name`);
  };

  const signup = async (role, nick) => {
    const page = await actor();
    await page.goto(url('/signup'));
    await page.locator(`label:has(input[name="role"][value="${role}"])`).click();
    await page.fill('#email', `${nick}@e2e.test`);
    await page.fill('#password', PASSWORD);
    await badNames(page, page.locator('#userNick'));
    await notSent(page, 'Signup', () => page.locator('form button[type="submit"]').click());
    await page.fill('#userNick', nick);
    await op(page, 'Signup', () => page.locator('form button[type="submit"]').click());
    await page.waitForURL((u) => !u.pathname.endsWith('/signup'));
    return page;
  };

  try {
    step = 'sign up';
    const buyer = await signup('buyer', `b${tag}`);
    const provider = await signup('provider', `p${tag}`);

    step = 'buyer company profile';
    await buyer.goto(url('/organizations'));
    const industry = buyer.locator('select').filter({ has: buyer.locator('option[value=""]') }).first();
    await industry.selectOption({ index: 1 });
    await byPlaceholder(buyer, 'e.g., San Francisco, CA, USA').fill('Seoul, South Korea');
    await buyer.locator('textarea').first().fill('We buy services for our small shop.');
    await badNames(buyer, byPlaceholder(buyer, 'Enter your organization name'));
    await notSent(buyer, 'CreateOrUpdateBuyerOrganization', () => button(buyer, 'Create Organization').click());
    await byPlaceholder(buyer, 'Enter your organization name').fill(`Buyer Co ${tag}`);
    await op(buyer, 'CreateOrUpdateBuyerOrganization', () => button(buyer, 'Create Organization').click());

    step = 'provider company profile';
    await provider.goto(url('/provider/organizations'));
    await provider.waitForLoadState('networkidle');
    // without a company the form may already be open
    if (await byPlaceholder(provider, 'Tech Solutions Inc').isDisabled()) await button(provider, 'Create Organization').click();
    await byPlaceholder(provider, 'Tech Solutions Inc').fill(`Studio ${tag}`);
    await provider.getByPlaceholder('contact@example.com').fill(`studio${tag}@e2e.test`);
    await byPlaceholder(provider, 'USA').fill('South Korea');
    await provider.locator('textarea').first().fill('We build websites for small shops.');
    await button(provider, 'IT & Software').click();
    await button(provider, 'Web & App Development').click();
    await op(provider, 'CreateProviderOrgProf', () => provider.locator('button', { hasText: t('Create Organization') }).last().click());

    const title = `Website ${tag}`;
    const fillRequest = async (name) => {
      await byPlaceholder(buyer, 'e.g. Web Design & Brand Identity Refresh').fill(name);
      await button(buyer, 'IT & Software').click();
      await button(buyer, 'Web & App Development').click();
      await button(buyer, 'urgency|Urgent').click();
      await byPlaceholder(buyer, 'Describe the scope of work, deliverables, and any special requirements...').fill('A small website with online ordering.');
      await buyer.getByPlaceholder('3500').fill('2000');
      await buyer.locator('input[type="date"]').fill(new Date(Date.now() + 40 * 864e5).toISOString().slice(0, 10));
    };
    const post = async (buttonKey) => {
      if (buttonKey === 'Publish Request') await buyer.locator('button', { hasText: t('Preview') }).last().click(); // step 2
      return op(buyer, 'CreateServiceRequest', () => buyer.locator('button', { hasText: t(buttonKey) }).last().click());
    };

    step = 'post request (normal form)';
    await buyer.goto(url('/post-job'));
    await buyer.getByText(`Buyer Co ${tag}`).first().waitFor();
    await fillRequest(title);
    await koreanTyping(buyer);
    await buyer.getByPlaceholder('3500').fill('2000');
    const posted = await post('Publish Request');
    check(posted.variables.input.reqStatus === 'OPEN', 'published request is not OPEN');

    step = 'save a draft';
    await buyer.goto(url('/post-job'));
    await buyer.getByText(`Buyer Co ${tag}`).first().waitFor();
    await fillRequest(`Draft ${tag}`);
    await post('Save as Draft');

    step = 'post request (AI fill)';
    // The AI itself is replaced by a fixed answer unless REAL_AI=1; posting is real.
    if (!process.env.REAL_AI) {
      await buyer.route(API, async (route) => {
        if (!(route.request().postData() || '').includes('"operationName":"AiFillJobForm"')) return route.fallback();
        await route.fulfill({ json: { data: { aiFillJobForm: { __typename: 'AiFillResult', fields: { __typename: 'AiFields', title: `AI ${tag}`, description: 'Logo and menu design for a cafe.', category: 'DESIGN_AND_CREATIVE', subCategory: 'VISUAL_IDENTITY_AND_BRANDING', budgetUsd: 900, deadline: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10), urgency: 'CRITICAL', skills: ['Figma'] }, questions: [], providers: [], providersMessage: null, providersExplainedByAi: false, location: null } } } });
      });
    }
    await buyer.goto(url('/post-job?ai=1'));
    await buyer.getByText(`Buyer Co ${tag}`).first().waitFor();
    await buyer.locator(`textarea[aria-label="${t('Describe what you need')}"]`).fill(`I need a logo and menu design for my cafe ${tag}, about $900, in one month, very urgent.`);
    await op(buyer, 'AiFillJobForm', () => button(buyer, 'Fill with AI').click());
    await buyer.waitForTimeout(3000); // fields are filled one after another
    if (process.env.REAL_AI) {
      // the real model may leave a field empty: complete it like a person would
      if (!(await buyer.getByPlaceholder('3500').inputValue())) await buyer.getByPlaceholder('3500').fill('900');
      if (!(await buyer.locator('input[type="date"]').inputValue())) await buyer.locator('input[type="date"]').fill(new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10));
    }
    const ai = await post('Publish Request');
    if (!process.env.REAL_AI) check(ai.variables.input.reqCategory === 'DESIGN_AND_CREATIVE' && ai.variables.input.reqUrgency === 'CRITICAL', 'AI values did not reach the request');

    step = 'my requests: filters and sort';
    await buyer.goto(url('/service-requests'));
    await buyer.getByText(title).first().waitFor();
    for (const value of ['draft', 'open', 'active', 'completed', 'closed', 'cancelled', 'all']) {
      await select(buyer, 'cancelled').selectOption(value);
      await buyer.waitForTimeout(400);
    }
    for (const value of ['budget', 'deadline', 'newest']) await select(buyer, 'budget').selectOption(value), await buyer.waitForTimeout(400);
    await byPlaceholder(buyer, 'Search requests...').fill(title);
    await buyer.waitForTimeout(800);
    await byPlaceholder(buyer, 'Search requests...').fill('');

    const openCard = async (name) => {
      await byPlaceholder(buyer, 'Search requests...').fill(name);
      await buyer.waitForTimeout(1200);
      await button(buyer, 'View Details').click();
    };
    step = 'edit request';
    await openCard(title);
    await button(buyer, 'Edit').click();
    await select(buyer, 'MARKETING_AND_SALES').selectOption('MARKETING_AND_SALES');
    await select(buyer, 'DIGITAL_MARKETING').selectOption('DIGITAL_MARKETING');
    await select(buyer, 'MARKETING_AND_SALES').selectOption('IT_AND_SOFTWARE');
    await select(buyer, 'DATA_AND_AI').selectOption('WEB_APP_DEVELOPMENT');
    await button(buyer, 'urgency|Critical').click();
    await koreanTyping(buyer);
    await buyer.getByPlaceholder('3500').fill('2500');
    const edited = await op(buyer, 'UpdateServiceRequest', () => button(buyer, 'Save Changes').click());
    check(edited.variables.input.reqCategory === 'IT_AND_SOFTWARE', 'edit sent the wrong category');

    step = 'publish the draft, then cancel it';
    await buyer.goto(url('/service-requests'));
    await openCard(`Draft ${tag}`);
    await op(buyer, 'UpdateServiceRequestStatus', () => buyer.getByRole('button', { name: t('Publish Request') }).last().click());
    await buyer.goto(url('/service-requests'));
    await openCard(`Draft ${tag}`);
    await op(buyer, 'UpdateServiceRequestStatus', () => buyer.getByRole('button', { name: t('Cancel request') }).last().click());

    step = 'provider browses with filters';
    await provider.goto(url('/provider/jobs'));
    await provider.getByText(title).first().waitFor();
    await op(provider, 'GetServiceRequests', () => select(provider, 'IT_AND_SOFTWARE').selectOption('IT_AND_SOFTWARE'));
    await select(provider, 'WEB_APP_DEVELOPMENT').selectOption('WEB_APP_DEVELOPMENT');
    for (const value of ['budget', 'urgent', 'newest']) await select(provider, 'urgent').selectOption(value), await provider.waitForTimeout(400);

    step = 'send and edit a quote';
    await byPlaceholder(provider, 'Search by title or description...').fill(title);
    await button(provider, 'Propose').click();
    await provider.getByPlaceholder('7500').fill('1800');
    const until = new Date(Date.now() + 10 * 864e5).toISOString().slice(0, 16);
    await provider.locator('input[type="datetime-local"]').fill(until);
    await byPlaceholder(provider, 'Describe your approach, timeline, and scope...').fill('Two weeks, with weekly updates for you.');
    await op(provider, 'CreateQuote', () => button(provider, 'Submit').click());
    await provider.goto(url('/provider/jobs'));
    await byPlaceholder(provider, 'Search by title or description...').fill(title);
    await button(provider, 'View').click();
    await button(provider, 'Edit Quote').click();
    await provider.getByPlaceholder('7500').fill('1700');
    await op(provider, 'UpdateQuote', () => button(provider, 'Update').click());

    step = 'buyer accepts the quote';
    await buyer.goto(url('/service-requests'));
    await byPlaceholder(buyer, 'Search requests...').fill(title);
    await buyer.waitForTimeout(1200);
    await button(buyer, 'View Quotes').click();
    await op(buyer, 'AcceptQuote', () => button(buyer, 'Accept').click());

    step = 'chat';
    await buyer.goto(url('/orders'));
    await buyer.locator('main button', { hasText: t('Message') }).first().click();
    await byPlaceholder(buyer, 'Type a message...').fill('Hello, when can you start?');
    await op(buyer, 'SendChatMessage', () => button(buyer, 'Send').click());

    step = 'order: start, deliver, complete';
    await provider.goto(url('/orders'));
    await op(provider, 'StartOrder', () => button(provider, 'Start work').click());
    await op(provider, 'DeliverOrder', () => provider.getByRole('button', { name: t('Mark as delivered') }).last().click()); // the filter pill has the same Korean word
    await buyer.goto(url('/orders'));
    await op(buyer, 'CompleteOrder', () => button(buyer, 'Confirm completed').click());
    await buyer.goto(url('/orders')); // closes the rating window
    const pills = buyer.locator('main button.rounded-full.text-xs'); // New, In progress, ... All
    check((await pills.count()) >= 6, 'order filters not found');
    for (let i = (await pills.count()) - 1; i >= 0; i--) await pills.nth(i).click(), await buyer.waitForTimeout(400);

    step = 'notifications';
    await op(provider, 'GetMyNotifications', () => provider.goto(url('/notifications')));
    for (const tab of ['Unread', 'Archived', 'All']) await provider.locator('button', { hasText: t(tab) }).first().click(), await provider.waitForTimeout(500);
    await provider.waitForTimeout(1000);
    if (await button(provider, 'Mark all as read').isVisible()) await op(provider, 'MarkAllNotificationsAsRead', () => button(provider, 'Mark all as read').click());

    step = 'marketplace filters';
    for (const query of ['', '&sort=Cheapest', '&sort=Highest%20Rated', '&subcategory=web-app-development', '&location=South%20Korea&budget=100&search=Studio']) {
      await op(buyer, 'GetProvidersSorted', () => buyer.goto(url(`/marketplace?category=it-software${query}`)));
    }

    step = 'support message';
    await buyer.goto(url('/customer-support'));
    await buyer.locator('form input').filter({ hasNot: buyer.locator('[type="search"]') }).nth(1).waitFor();
    const form = buyer.locator('form').last();
    await form.locator('input').nth(0).fill('E2E Buyer');
    await form.locator('input[type="email"]').fill(`b${tag}@e2e.test`);
    await form.locator('select').selectOption({ index: 1 });
    await form.locator('textarea').fill('This is a test message, please ignore it.');
    await op(buyer, 'CreateSupportRequest', () => form.locator('button[type="submit"]').click());

    step = 'admin filters';
    const admin = await signup('buyer', `a${tag}`);
    mongo(`db.users.updateOne({ userEmail: 'a${tag}@e2e.test' }, { $set: { userRole: 'SUPER_ADMIN' } })`);
    await admin.evaluate(() => localStorage.clear());
    await admin.goto(url('/admin/login'));
    await admin.locator('input[type="email"]').fill(`a${tag}@e2e.test`);
    await admin.locator('input[type="password"]').fill(PASSWORD);
    await op(admin, 'AdminLogin', () => admin.locator('form button[type="submit"]').click());
    await admin.waitForURL((u) => !u.pathname.endsWith('/login'));
    for (const [path, name] of [['users', 'GetAllUsers'], ['organizations', 'GetAllOrganizations'], ['orders', 'GetAllOrders'], ['quotes', 'GetAllQuotes'], ['service-requests', 'GetAllServiceRequests'], ['articles', 'GetAllArticles']]) {
      step = `admin ${path} filters`;
      await op(admin, name, () => admin.goto(url(`/admin/${path}`)));
      const selects = admin.locator('main select');
      for (let i = 0; i < (await selects.count()); i++) {
        const values = await selects.nth(i).locator('option').evaluateAll((o) => o.map((x) => x.value));
        for (const value of values) await selects.nth(i).selectOption(value), await admin.waitForTimeout(250);
        await selects.nth(i).selectOption(values[0]);
      }
    }

    step = 'demo company: an edit keeps the stored English';
    // The demo buttons appear once a shared "showcase" record exists (the seed script makes them on real servers).
    mongo(`db.users.updateOne({ userNick: 'showcase-e2e' }, { $set: { isDemo: true, demoSandboxId: null, userEmail: 'showcase@e2e.test', userRole: 'BUYER', userStatus: 'ACTIVE' } }, { upsert: true })`);
    const demo = await actor();
    await demo.goto(url('/login'));
    await op(demo, 'DemoLogin', () => demo.locator('button', { hasText: t('Try as buyer') }).first().click());
    await demo.waitForURL((u) => u.pathname.endsWith('/dashboard'));
    await demo.goto(url('/service-requests'));
    await select(demo, 'cancelled').selectOption('open');
    await demo.waitForTimeout(1200);
    await button(demo, 'View Details').click();
    await demo.getByRole('button', { name: t('Edit') }).last().click();
    const saved = await op(demo, 'UpdateServiceRequest', () => button(demo, 'Save Changes').click());
    check(!HANGUL.test(JSON.stringify(saved.variables)), 'demo edit sent Korean');

    step = 'demo bar: never over the page, the hint stays closed';
    const bar = demo.getByTestId('demo-bar');
    const clear = async (when) => {
      const [top, pageBottom] = await demo.evaluate(() => [document.querySelector('[data-testid="demo-bar"]').getBoundingClientRect().top, document.querySelector('.h-screen')?.getBoundingClientRect().bottom ?? 0]);
      check(pageBottom > 0 && pageBottom <= top + 1, `${when}: the page reaches ${pageBottom}, the bar starts at ${top}`);
    };
    await bar.waitFor();
    for (const width of [390, 1440]) {
      await demo.setViewportSize({ width, height: 800 });
      await demo.waitForTimeout(300);
      await clear(`at ${width}px`);
    }
    await demo.setViewportSize({ width: 1440, height: 1000 });
    if (await demo.getByTestId('demo-hint-close').count()) await demo.getByTestId('demo-hint-close').click();
    await demo.reload({ waitUntil: 'networkidle' });
    await bar.waitFor();
    check((await demo.getByTestId('demo-hint-close').count()) === 0, 'the closed hint came back');

    step = 'demo company: the code after the name is never shown';
    const CODE = /· [0-9a-f]{6}(?![0-9a-z])/;
    const stored = () => mongo(`db.organizations.findOne({ organizationName: /^Maru Coffee Roasters · /, demoSandboxId: { $ne: null } }, {}, { sort: { _id: -1 } }).organizationName`);
    const before = stored();
    check(CODE.test(before), `the stored name has no code: ${before}`);
    for (const path of ['/dashboard', '/organizations', '/settings', '/marketplace', '/orders', '/notifications']) {
      await demo.goto(url(path));
      await demo.waitForLoadState('networkidle');
      const shown = await demo.evaluate(() => [document.body.innerText, ...[...document.querySelectorAll('input')].map((i) => i.value)].join('\n'));
      check(!CODE.test(shown), `${path} shows the code: ${shown.match(CODE)?.[0]}`);
    }
    // "Edit" on the company page leads here; this is the edit form a buyer uses
    await demo.goto(url('/settings?tab=organization'));
    await demo.waitForLoadState('networkidle');
    await button(demo, 'Edit').click();
    await badNames(demo, byPlaceholder(demo, 'ABC Corporation'));
    await notSent(demo, 'CreateOrUpdateBuyerOrganization', () => button(demo, 'Save Changes').click());
    await byPlaceholder(demo, 'ABC Corporation').fill('Maru Coffee Roasters');
    const resaved = await op(demo, 'CreateOrUpdateBuyerOrganization', () => button(demo, 'Save Changes').click());
    check(resaved.variables.input.organizationName === 'Maru Coffee Roasters', `demo form sends "${resaved.variables.input.organizationName}"`);
    check(stored() === before, `saving changed the stored name to ${stored()}`);
    await demo.goto(url('/settings'));
    await demo.waitForLoadState('networkidle');
    const fields = await demo.locator('input').evaluateAll((all) => all.map((i) => i.value));
    check(!fields.some((v) => /demo-(buyer|provider)-[0-9a-f]/.test(v)), `settings shows the demo code: ${fields.join(', ')}`);
    check((await demo.locator('input[type="password"]').count()) === 0 && !(await button(demo, 'Change Password').count()), 'settings still offers a password change');

    step = 'public pages';
    const guest = await actor();
    await guest.goto(url('/customer-support'));
    await guest.getByTestId('faq-item').first().waitFor();
    const questions = await guest.getByTestId('faq-item').count();
    check(questions >= 12 && questions <= 15, `${questions} FAQ questions`);
    await guest.getByTestId('faq-item').first().locator('button').click();
    check((await guest.getByTestId('faq-item').first().locator('p').isVisible()), 'the FAQ answer does not open');
    await guest.goto(url('/results'));
    check(new URL(guest.url()).pathname.endsWith('/about'), `/results goes to ${guest.url()}`);
    for (const path of ['/', '/marketplace', '/about', '/customer-support', '/articles', '/login', '/signup']) {
      await guest.goto(url(path));
      await guest.waitForLoadState('networkidle');
      // scroll through, so lazy pictures load
      for (let y = 0; y < 12000; y += 700) await guest.mouse.wheel(0, 700), await guest.waitForTimeout(60);
      await guest.waitForTimeout(500);
      const found = await guest.evaluate(() => ({
        broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.getAttribute('src')).map((i) => i.getAttribute('src')),
        text: document.body.innerText,
        dead: [...document.querySelectorAll('a[href="#"]')].length,
      }));
      check(found.broken.length === 0, `${path}: broken pictures ${found.broken.join(' ')}`);
      const bad = found.text.match(/coming soon|lorem ipsum|TODO|Planned|준비 중|\*\*[^*\n]+\*\*|^#{1,4} |\{[a-zA-Z]+\}/m);
      check(!bad, `${path}: placeholder text "${bad?.[0]}"`);
      check(found.dead === 0, `${path}: ${found.dead} links that go nowhere`);
    }
  } catch (error) {
    const pages = browser.contexts().flatMap((c) => c.pages());
    for (const [i, page] of pages.entries()) await page.screenshot({ path: `e2e/failure-${locale}-${i}.png` }).catch(() => {});
    failures.push(`${where()} ${error.message.split('\n').slice(0, 4).join(' | ')}`);
  } finally {
    await new Promise((r) => setTimeout(r, 1000));
    await browser.close();
  }
}

/**
 * The language switcher on the pages without the main header: it must really receive the click, switch both ways,
 * survive a reload, sign-up and login, and the form errors must be in the chosen language.
 */
async function languageSwitch() {
  const browser = await chromium.launch({ channel: 'chrome' });
  const check = (ok, what) => { if (!ok) failures.push(`[language] ${what}`); };
  for (const width of [1440, 390]) {
    const context = await browser.newContext({ locale: 'en-US', viewport: { width, height: 800 } });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    const lang = () => page.evaluate(() => document.documentElement.lang);
    const switchTo = async (to) => {
      await page.locator('button[aria-haspopup="menu"]:visible').first().click();
      // A real click: it fails when something lies over the menu.
      await Promise.all([page.waitForEvent('load'), page.locator(`[role="menuitemradio"][lang="${to}"]`).click()]);
      await page.waitForLoadState('networkidle');
    };
    try {
      for (const path of ['/login', '/signup', '/no-such-page', '/admin/login']) {
        await page.goto(`${WEB}${path}`, { waitUntil: 'networkidle' });
        if ((await lang()) !== 'en') await switchTo('en');
        for (const to of ['ko', 'en']) {
          await switchTo(to);
          check((await lang()) === to, `${width} ${path}: did not switch to ${to}`);
          check(new URL(page.url()).pathname === (to === 'ko' ? `/ko${path}` : path), `${width} ${path}: wrong address ${page.url()}`);
          await page.reload({ waitUntil: 'networkidle' });
          check((await lang()) === to, `${width} ${path}: ${to} lost after reload`);
        }
      }
    } catch (error) {
      check(false, `${width} ${page.url()}: ${error.message.split('\n').slice(0, 4).join(' | ')}`);
    }
    await context.close();
  }
  // Choose Korean, then sign up and log in: errors and the pages after them stay Korean.
  const context = await browser.newContext({ locale: 'en-US', viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const tag = `lang${Date.now().toString(36).slice(-5)}`;
  const submit = () => page.locator('form button[type="submit"]').click();
  const koreanError = async (what) => {
    const found = await page.getByText(/[가-힣].*(주세요|없어요|있어요|했어요|않아요|돼요|니다)/).first().waitFor().then(() => true, () => false);
    check(found, `${what}: no Korean error message`);
  };
  try {
    await page.goto(`${WEB}/signup`, { waitUntil: 'networkidle' });
    await page.locator('button[aria-haspopup="menu"]:visible').first().click();
    await Promise.all([page.waitForURL(/\/ko\/signup/), page.locator('[role="menuitemradio"][lang="ko"]').click()]);
    await page.waitForLoadState('networkidle');
    const fill = async (nick, email, password) => {
      await page.locator('input[type="text"]').first().fill(nick);
      await page.locator('input[type="email"]').fill(email);
      await page.locator('input[type="password"]').fill(password);
      await submit();
    };
    await submit();
    await koreanError('sign-up, empty form');
    await fill(tag, 'not-an-email', PASSWORD);
    await koreanError('sign-up, bad email');
    await fill(tag, `${tag}@e2e.test`, '123');
    await koreanError('sign-up, short password');
    await fill(tag, `${tag}@e2e.test`, PASSWORD);
    await page.waitForURL(/\/ko\/(provider\/)?dashboard/);
    await page.goto(`${WEB}/dashboard`, { waitUntil: 'networkidle' });
    check(new URL(page.url()).pathname.startsWith('/ko/'), 'Korean lost on an address without /ko after sign-up');
    await context.clearCookies({ name: 'accessToken' });
    await page.evaluate(() => localStorage.clear());
    await page.goto(`${WEB}/login`, { waitUntil: 'networkidle' });
    check((await page.evaluate(() => document.documentElement.lang)) === 'ko', 'Korean lost on /login after sign-up');
    await page.locator('input[type="text"]').first().fill(tag);
    await page.locator('input[type="password"]').fill('wrong-password');
    await submit();
    await koreanError('login, wrong password');
    await page.goto(`${WEB}/signup`, { waitUntil: 'networkidle' });
    await fill(tag, `${tag}@e2e.test`, PASSWORD);
    await koreanError('sign-up, name already used');
    await page.goto(`${WEB}/login`, { waitUntil: 'networkidle' });
    await page.locator('input[type="text"]').first().fill(tag);
    await page.locator('input[type="password"]').fill(PASSWORD);
    await submit();
    await page.waitForURL(/\/ko\/(provider\/)?dashboard/);
  } catch (error) {
    check(false, `sign-up and login: ${error.message.split('\n').slice(0, 4).join(' | ')}`);
  }
  await browser.close();
}

await languageSwitch();
for (const locale of LOCALES) {
  const before = failures.length;
  sent = 0;
  await run(locale);
  console.log(`${locale}: ${sent} requests, ${failures.length - before} failures`);
}
if (failures.length) console.log([...new Set(failures)].join('\n'));
// GitHub shows these on the run page, also to someone who cannot open the log.
if (process.env.GITHUB_ACTIONS) for (const f of new Set(failures)) console.log(`::error::${f.replace(/\r?\n/g, ' ')}`);
process.exit(failures.length ? 1 : 0);
