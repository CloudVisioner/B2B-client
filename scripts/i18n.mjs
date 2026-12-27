// Translation tool.
//   node scripts/i18n.mjs check   fails if fixed English text is not wrapped in tr(), or ko.json is incomplete
//   node scripts/i18n.mjs wrap    wraps what it safely can (run again after adding pages)
//   node scripts/i18n.mjs keys    writes en.json and lists the keys that still need Korean
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Text that stays the same in both languages. Add here with a reason. */
export const EXCEPTIONS = new Set([
  'SME', 'Connect', 'SME Connect', 'SMEConnect', '| SME Connect', 'EN', 'AI', 'QA', 'USD', 'UI/UX', 'API', // names and terms (glossary section 7)
  'Next.js', 'React', 'NestJS', 'MongoDB', 'Docker', 'GraphQL', 'Node.js', 'TypeScript', 'Tailwind CSS', 'Apollo', 'Nginx', // technology names
  'GitHub', 'LinkedIn', 'Instagram', 'Chatbase', 'Groq', 'Cloudinary', 'Gemini', 'WebSocket', 'JWT', 'CORS', // product and protocol names
  'N/A', 'km', 'px',
]);
const TEXT_ATTRS = new Set(['placeholder', 'title', 'aria-label', 'alt', 'label', 'subtitle', 'description', 'helperText', 'confirmLabel', 'emptyText', 'heading', 'caption', 'hint', 'actionLabel', 'buttonText', 'loadingText']);
const DATA_PROPS = new Set(['label', 'title', 'description', 'desc', 'subtitle', 'text', 'question', 'answer', 'placeholder', 'hint', 'heading', 'cta', 'caption', 'summary', 'helper']);
const MESSAGE_CALLS = /^(showToast|setError|setErrorMsg|setErrorMessage|setFormError|setSuccess|setSuccessMessage|confirm|alert|window\.confirm|window\.alert|toast(\.\w+)?|showNotification)$/;
const LABEL_FUNCTIONS = /(label|status|text|title|greeting|message|describe|format|name)/i;

const files = (dir) =>
  readdirSync(join(ROOT, dir)).flatMap((f) => {
    const p = `${dir}/${f}`;
    if (statSync(join(ROOT, p)).isDirectory()) return files(p);
    return /\.tsx?$/.test(f) && !f.endsWith('.d.ts') && !/^libs\/i18n\/(index|content-ko|demo-ko|errors-ko)/.test(p) ? [p] : [];
  });
export const sourceFiles = () => [...files('pages'), ...files('libs')];

const hasWords = (s) => /[A-Za-z]{2}/.test(s);
const isCode = (s) => /^[A-Z0-9]+(_[A-Z0-9]+)+$/.test(s) || /^(\/|#|https?:|mailto:|\.\/)/.test(s) || /^[\w.+-]+@[\w-]+\.\w+$/.test(s);
export const needsTranslation = (s) => {
  const t = s.trim();
  return hasWords(t) && !isCode(t) && !EXCEPTIONS.has(t);
};

const ENTITIES = { apos: "'", quot: '"', amp: '&', lt: '<', gt: '>', nbsp: '\u00a0', mdash: '—', ndash: '–', rarr: '→', larr: '←', hellip: '…', copy: '©', middot: '·', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', bull: '•' };
const decode = (s) => s.replace(/&(#?\w+);/g, (all, e) => (e[0] === '#' ? String.fromCodePoint(Number(e[1] === 'x' ? `0${e.slice(1)}` : e.slice(1))) : ENTITIES[e] ?? all));
/** The string React really renders for a piece of JSX text. */
function rendered(raw) {
  const lines = raw.split(/\r\n|\n|\r/);
  const kept = lines.map((l, i) => {
    let x = l.replace(/\t/g, ' ');
    if (i > 0) x = x.replace(/^ +/, '');
    if (i < lines.length - 1) x = x.replace(/ +$/, '');
    return x;
  });
  return decode(kept.filter(Boolean).join(' '));
}
const quote = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;

const containsJsx = (node) => {
  let found = false;
  const walk = (n) => {
    if (ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n) || ts.isJsxFragment(n)) found = true;
    else ts.forEachChild(n, walk);
  };
  walk(node);
  return found;
};
/** An expression that becomes plain text or a number, so it can be a {variable} inside a sentence. */
function isSimple(e) {
  if (containsJsx(e)) return false;
  if (ts.isIdentifier(e)) return !/^(children|icon|content|body|node|element)$/i.test(e.text);
  if (ts.isPropertyAccessExpression(e)) return !/^(children|icon|content|element)$/i.test(e.name.text);
  if (ts.isElementAccessExpression(e) || ts.isTemplateExpression(e) || ts.isNumericLiteral(e) || ts.isStringLiteral(e)) return true;
  if (ts.isCallExpression(e)) return !/\.(map|filter|split)$/.test(e.expression.getText());
  if (ts.isNonNullExpression(e) || ts.isParenthesizedExpression(e)) return isSimple(e.expression);
  if (ts.isBinaryExpression(e)) return e.operatorToken.kind !== ts.SyntaxKind.AmpersandAmpersandToken && isSimple(e.left) && isSimple(e.right);
  if (ts.isConditionalExpression(e)) return isSimple(e.whenTrue) && isSimple(e.whenFalse);
  return false;
}
function varName(e, used) {
  let base = 'value';
  if (ts.isIdentifier(e)) base = e.text;
  else if (ts.isPropertyAccessExpression(e)) base = e.name.text;
  else if (ts.isConditionalExpression(e) && [e.whenTrue, e.whenFalse].every((b) => ts.isStringLiteral(b) && b.text.length <= 3)) base = 's';
  else if (ts.isCallExpression(e) && ts.isPropertyAccessExpression(e.expression) && ts.isIdentifier(e.expression.expression)) base = e.expression.expression.text;
  if (base === 'length') base = 'count';
  let name = base;
  for (let i = 2; used.has(name); i++) name = `${base}${i}`;
  used.add(name);
  return name;
}

function templateCall(node) {
  const used = new Set();
  const vars = [];
  let key = node.head.text;
  for (const span of node.templateSpans) {
    const name = varName(span.expression, used);
    vars.push(`${name}: ${span.expression.getText()}`);
    key += `{${name}}${span.literal.text}`;
  }
  return needsTranslation(key.replace(/\{\w+\}/g, ' ')) ? `tr(${quote(key.trim())}, { ${vars.join(', ')} })` : null;
}

/** Looks at one file and returns the edits and the problems it cannot fix by itself. */
function analyse(path, code) {
  const sf = ts.createSourceFile(path, code, ts.ScriptTarget.Latest, true, path.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const edits = [];
  const manual = [];
  const line = (n) => sf.getLineAndCharacterOfPosition(n.getStart()).line + 1;
  const edit = (node, text, start = node.getStart(), end = node.getEnd()) => edits.push({ start, end, text });
  const isTr = (n) => ts.isCallExpression(n) && ts.isIdentifier(n.expression) && (n.expression.text === 'tr' || n.expression.text === 'msg');

  // names of constants that hold msg(...) texts, and the property names used for them
  const messageHolders = new Set();
  const messageProps = new Set();
  const findHolders = (n) => {
    if (isTr(n) && n.expression.text === 'msg') {
      let p = n.parent;
      if (p && ts.isPropertyAssignment(p)) messageProps.add(p.name.getText().replace(/['"]/g, ''));
      while (p && !ts.isVariableDeclaration(p)) p = p.parent;
      if (p) messageHolders.add(p.name.getText());
    }
    ts.forEachChild(n, findHolders);
  };
  findHolders(sf);

  const insideFunction = (n) => {
    for (let p = n.parent; p; p = p.parent) if (ts.isFunctionLike(p)) return true;
    return false;
  };

  /** A place whose value is shown to the user: wrap the strings in it. */
  function value(e) {
    if (!e || isTr(e)) return;
    if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) {
      if (needsTranslation(e.text)) edit(e, `tr(${quote(e.text)})`);
      return;
    }
    if (ts.isTemplateExpression(e)) {
      const call = templateCall(e);
      if (call) edit(e, call);
      else e.templateSpans.forEach((s) => value(s.expression));
      return;
    }
    if (ts.isConditionalExpression(e)) return value(e.whenTrue), value(e.whenFalse);
    if (ts.isParenthesizedExpression(e)) return value(e.expression);
    if (ts.isBinaryExpression(e)) {
      const op = e.operatorToken.kind;
      if (op === ts.SyntaxKind.BarBarToken || op === ts.SyntaxKind.QuestionQuestionToken || op === ts.SyntaxKind.PlusToken) return value(e.left), value(e.right);
      if (op === ts.SyntaxKind.AmpersandAmpersandToken) return value(e.right);
      return;
    }
    if (ts.isPropertyAccessExpression(e) || ts.isElementAccessExpression(e)) {
      let root = e;
      while (ts.isPropertyAccessExpression(root) || ts.isElementAccessExpression(root) || ts.isNonNullExpression(root)) root = root.expression;
      const byName = ts.isPropertyAccessExpression(e) && messageProps.has(e.name.text);
      if (byName || (ts.isIdentifier(root) && messageHolders.has(root.text) && !(ts.isPropertyAccessExpression(e) && /^(length|icon|href|id|key|value|color|className|path|src)$/.test(e.name.text)))) edit(e, `tr(${e.getText()})`);
    }
  }

  const skipElement = (el) => {
    const open = ts.isJsxElement(el) ? el.openingElement : null;
    if (!open) return false;
    const tag = open.tagName.getText();
    return /^(style|code|script|pre)$/.test(tag) || /material-symbols/.test(open.getText());
  };

  function children(parent) {
    const list = [...parent.children];
    let group = [];
    const flush = () => {
      const texts = group.filter((c) => ts.isJsxText(c));
      if (texts.some((c) => needsTranslation(rendered(c.text)))) {
        const parts = group.filter((c) => ts.isJsxText(c) || c.expression);
        const exprs = parts.filter((c) => ts.isJsxExpression(c) && !(ts.isStringLiteral(c.expression) && !c.expression.text.trim()));
        if (exprs.length === 0) {
          for (const t of texts) {
            const r = rendered(t.text);
            if (!needsTranslation(r)) continue;
            const raw = t.text;
            const lead = /^\s*/.exec(raw)[0];
            const trail = /\s*$/.exec(raw)[0];
            const space = (s) => (s && !/\n/.test(s) ? "{' '}" : '');
            edit(t, `${/\n/.test(lead) ? lead : ''}${space(lead)}{tr(${quote(r.trim())})}${space(trail)}${/\n/.test(trail) ? trail : ''}`, t.pos, t.end);
          }
        } else if (exprs.every((c) => isSimple(c.expression))) {
          const used = new Set();
          const vars = [];
          let key = '';
          for (const c of parts) {
            if (ts.isJsxText(c)) key += rendered(c.text);
            else if (ts.isStringLiteral(c.expression)) key += c.expression.text;
            else {
              const name = varName(c.expression, used);
              vars.push(`${name}: ${c.expression.getText()}`);
              key += `{${name}}`;
            }
          }
          const lead = key.startsWith(' ') ? "{' '}" : '';
          const trail = key.endsWith(' ') ? "{' '}" : '';
          edit(parts[0], `${lead}{tr(${quote(key.trim())}, { ${vars.join(', ')} })}${trail}`, parts[0].pos, parts[parts.length - 1].end);
        } else {
          manual.push(`${path}:${line(texts[0])} sentence mixed with a condition: ${texts.map((t) => rendered(t.text).trim()).join(' … ')}`);
        }
      }
      group = [];
    };
    for (const c of list) {
      if (ts.isJsxText(c) || (ts.isJsxExpression(c) && (!c.expression || !containsJsx(c.expression)))) group.push(c);
      else flush();
    }
    flush();
  }

  function visit(n) {
    if (ts.isJsxElement(n) && skipElement(n)) return ts.forEachChild(n.openingElement, visit);
    if (ts.isJsxElement(n) || ts.isJsxFragment(n)) children(n);
    if (ts.isJsxExpression(n) && n.expression && (ts.isJsxElement(n.parent) || ts.isJsxFragment(n.parent))) value(n.expression);
    if (ts.isJsxAttribute(n) && n.initializer) {
      const name = n.name.getText();
      if (TEXT_ATTRS.has(name)) {
        if (ts.isStringLiteral(n.initializer)) {
          if (needsTranslation(decode(n.initializer.text))) edit(n.initializer, `{tr(${quote(decode(n.initializer.text))})}`);
        } else if (ts.isJsxExpression(n.initializer)) value(n.initializer.expression);
      }
    }
    if (ts.isCallExpression(n)) {
      // every text argument (some pages have showToast(type, title, message)); the type itself is a code
      if (MESSAGE_CALLS.test(n.expression.getText())) n.arguments.filter((a) => !(ts.isStringLiteral(a) && /^(success|error|warning|info)$/.test(a.text))).forEach(value);
      if (isTr(n) && n.arguments[1] && ts.isObjectLiteralExpression(n.arguments[1])) {
        for (const p of n.arguments[1].properties) if (ts.isPropertyAssignment(p) && !ts.isStringLiteral(p.initializer)) value(p.initializer);
      }
    }
    if (ts.isPropertyAssignment(n)) {
      const key = n.name.getText().replace(/['"]/g, '');
      const init = n.initializer;
      const statusMap = /^[A-Z]+(_[A-Z]+)*$/.test(key) && ts.isStringLiteral(init) && /^[A-Z]/.test(init.text) && !/^[A-Z_]+$/.test(init.text);
      if ((DATA_PROPS.has(key) || statusMap) && (ts.isStringLiteral(init) || ts.isNoSubstitutionTemplateLiteral(init)) && needsTranslation(init.text) && /[\sA-Z]/.test(init.text)) {
        edit(init, `${insideFunction(n) ? 'tr' : 'msg'}(${quote(init.text)})`);
      } else if (DATA_PROPS.has(key) && ts.isTemplateExpression(init) && insideFunction(n)) value(init);
    }
    if (ts.isReturnStatement(n) && n.expression && (ts.isStringLiteral(n.expression) || ts.isTemplateExpression(n.expression) || ts.isConditionalExpression(n.expression))) {
      let f = n.parent;
      while (f && !ts.isFunctionLike(f)) f = f.parent;
      const fname = f?.name?.getText() || (f?.parent && ts.isVariableDeclaration(f.parent) ? f.parent.name.getText() : '');
      const e = n.expression;
      const sentence = ts.isStringLiteral(e) ? /^[A-Z][a-z]/.test(e.text) : true;
      // 'DRAFT' : 'OPEN' are codes for the API, not words for people (mapStatus once sent the Korean for them).
      const code = (x) => ts.isStringLiteral(x) && /^[A-Z][A-Z0-9_]+$/.test(x.text);
      const codes = ts.isConditionalExpression(e) && code(e.whenTrue) && code(e.whenFalse);
      if (LABEL_FUNCTIONS.test(fname) && sentence && !codes) value(e);
    }
    ts.forEachChild(n, visit);
  }
  visit(sf);
  return { edits, manual, sf };
}

/** Outermost edits first; overlapping inner ones are picked up in the next pass. */
function apply(code, edits) {
  edits.sort((a, b) => a.start - b.start || b.end - a.end);
  const chosen = [];
  let end = -1;
  for (const e of edits) if (e.start >= end) (chosen.push(e), (end = e.end));
  for (const e of chosen.reverse()) code = code.slice(0, e.start) + e.text + code.slice(e.end);
  return code;
}

function addImport(path, code) {
  const names = ['tr', 'msg'].filter((n) => new RegExp(`(?<![.\\w])${n}\\(`).test(code));
  if (!names.length) return code;
  let from = relative(dirname(path), 'libs/i18n');
  if (!from.startsWith('.')) from = `./${from}`;
  const existing = new RegExp(`import \\{([^}]*)\\} from '${from.replace(/[.\/]/g, '\\$&')}';`).exec(code);
  if (existing) {
    const all = new Set([...existing[1].split(',').map((s) => s.trim()).filter(Boolean), ...names]);
    return code.replace(existing[0], `import { ${[...all].join(', ')} } from '${from}';`);
  }
  const sf = ts.createSourceFile(path, code, ts.ScriptTarget.Latest, true);
  const imports = sf.statements.filter(ts.isImportDeclaration);
  const at = imports.length ? imports[imports.length - 1].end : 0;
  return `${code.slice(0, at)}\nimport { ${names.join(', ')} } from '${from}';${code.slice(at)}`;
}

export function collectKeys() {
  const keys = new Map();
  for (const path of sourceFiles()) {
    const sf = ts.createSourceFile(path, readFileSync(join(ROOT, path), 'utf8'), ts.ScriptTarget.Latest, true);
    const walk = (n) => {
      if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && /^(tr|msg)$/.test(n.expression.text) && n.arguments[0] && ts.isStringLiteralLike(n.arguments[0])) {
        keys.set(n.arguments[0].text, path);
      }
      ts.forEachChild(n, walk);
    };
    walk(sf);
  }
  return keys;
}

const readJson = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const writeJson = (p, o) => writeFileSync(join(ROOT, p), JSON.stringify(o, null, 1) + '\n');

const mode = process.argv[2];
if (mode === 'wrap') {
  let manual = [];
  let changed = 0;
  for (const path of sourceFiles()) {
    const before = readFileSync(join(ROOT, path), 'utf8');
    let code = before;
    let result;
    for (let pass = 0; pass < 6; pass++) {
      result = analyse(path, code);
      if (!result.edits.length) break;
      code = apply(code, result.edits);
    }
    manual.push(...result.manual);
    if (code !== before) (writeFileSync(join(ROOT, path), addImport(path, code)), changed++);
  }
  console.log(`changed files: ${changed}`);
  console.log(manual.join('\n'));
} else if (mode === 'keys') {
  const keys = [...collectKeys().keys()].sort();
  const ko = readJson('libs/i18n/ko.json');
  writeJson('libs/i18n/en.json', Object.fromEntries(keys.map((k) => [k, k])));
  const missing = keys.filter((k) => !ko[k]);
  console.log(`keys: ${keys.length}, without Korean: ${missing.length}`);
  if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(missing, null, 0).replace(/","/g, '",\n"'));
} else if (mode === 'check') {
  const problems = [];
  for (const path of sourceFiles()) {
    const { edits, manual } = analyse(path, readFileSync(join(ROOT, path), 'utf8'));
    const code = readFileSync(join(ROOT, path), 'utf8');
    for (const e of edits) problems.push(`${path}:${code.slice(0, e.start).split('\n').length} not translated: ${code.slice(e.start, e.end).trim().slice(0, 80)}`);
    problems.push(...manual);
    // An icon is its name as text: a browser translator would translate it and show words instead of the icon.
    for (const [tag] of code.matchAll(/<\w+[^<]*?material-symbols-outlined[^>]*>/g)) {
      if (!(tag.includes('notranslate') && tag.includes('translate="no"'))) problems.push(`${path}: icon without notranslate / translate="no": ${tag.slice(0, 80)}`);
    }
  }
  const keys = [...collectKeys().keys()].sort();
  const en = readJson('libs/i18n/en.json');
  const ko = readJson('libs/i18n/ko.json');
  for (const k of keys) {
    if (!ko[k]) problems.push(`ko.json has no text for: ${k}`);
    if (!en[k]) problems.push(`en.json has no text for: ${k}`);
  }
  for (const k of Object.keys(ko)) if (!(k in en)) problems.push(`ko.json has an unused key: ${k}`);
  for (const k of Object.keys(en)) if (!(k in ko)) problems.push(`en.json key missing in ko.json: ${k}`);
  console.log(problems.join('\n') || `OK: ${keys.length} texts, both languages complete.`);
  process.exit(problems.length ? 1 : 0);
}
