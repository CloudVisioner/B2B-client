import React, { useState } from 'react';
import { useReducedMotion } from '../home/useLoop';
import { tr, msg } from '../../i18n';

/**
 * "How it is built". Honest diagram:
 *  - solid = exists in the code today
 *  - dashed grey + "Planned" tag = not built yet
 * What exists was checked in: both ci.yml files, docker-compose.yml, docker-compose.prod.yml, the Dockerfile and the backend modules.
 */

type Group = 'client' | 'server' | 'data' | 'services' | 'devops';
type NodeId =
  | 'browser' | 'next' | 'api' | 'ws' | 'mongo' | 'batch'
  | 'cloud' | 'gemini' | 'chatbase'
  | 'github' | 'ci' | 'compose' | 'vps' | 'domain';

interface NodeDef {
  title: string;
  role: string;
  logos: string[]; // files in /logos/arch (light). A "-dark" file is used in dark mode when it exists.
  darkLogos?: string[];
  icon?: string; // material icon when there is no logo
  what: string;
  why: string;
  group: Group;
  x: number;
  y: number;
  w: number;
  planned?: boolean;
}

const H = 72; // node height in diagram units
const NODES: Record<NodeId, NodeDef> = {
  browser: { title: msg('User (browser)'), role: msg('Buyers, providers, admin'), logos: [], icon: 'person', group: 'client', x: 35, y: 62, w: 210,
    what: msg('Anyone using the site on a phone or computer. Buyers post jobs, providers send quotes.'),
    why: msg('No app to install, it works in any browser.') },
  next: { title: msg('Next.js frontend'), role: msg('Pages + Apollo Client'), logos: ['nextjs', 'apollo'], darkLogos: ['nextjs-dark', 'apollo-dark'], group: 'client', x: 35, y: 162, w: 210,
    what: msg('The website: marketplace, job forms, quotes, orders and dashboards. It talks to the API with GraphQL and keeps a cache of the answers.'),
    why: msg('Routing and fast page loads come built in, and Apollo handles GraphQL caching.') },
  api: { title: msg('NestJS GraphQL API'), role: msg('All rules and checks'), logos: ['nestjs', 'graphql'], group: 'server', x: 315, y: 162, w: 230,
    what: msg('Every rule lives here: who can post, quote, accept and complete. All checks run on the server, never only in the browser.'),
    why: msg('Modules and guards keep rules in one place, and code-first GraphQL gives typed queries.') },
  ws: { title: msg('WebSocket gateway'), role: msg('Live chat + notifications'), logos: ['nestjs'], group: 'server', x: 315, y: 62, w: 230,
    what: msg('Live chat messages and live notifications. The browser connects to it directly.'),
    why: msg('It runs inside the API process, so it reuses the same login and limits.') },
  mongo: { title: 'MongoDB', role: msg('Users, jobs, quotes, orders'), logos: ['mongodb'], darkLogos: ['mongodb-dark'], group: 'data', x: 615, y: 162, w: 230,
    what: msg('Stores users, organizations, jobs, quotes and orders. Accepting a quote changes several records in one transaction.'),
    why: msg('Jobs have different fields per category, and a replica set gives real transactions.') },
  batch: { title: msg('Batch app'), role: msg('Expires old quotes'), logos: ['nestjs'], group: 'data', x: 615, y: 62, w: 230,
    what: msg('A small second app. Every hour it marks old quotes as expired directly in the database.'),
    why: msg('A separate app means a slow cleanup can never block the API.') },
  cloud: { title: 'Cloudinary', role: msg('Image storage'), logos: ['cloudinary'], darkLogos: ['cloudinary-dark'], group: 'services', x: 315, y: 340, w: 230,
    what: msg('Stores uploaded logos and pictures. Files go to the API first, which checks type and size, then to Cloudinary.'),
    why: msg('No files on our own server, and resizing is included.') },
  gemini: { title: 'Gemini', role: msg('AI request assistant'), logos: ['gemini'], group: 'services', x: 575, y: 340, w: 230,
    what: msg('Reads the buyer\u2019s plain-text request and suggests the form fields. The server checks every answer.'),
    why: msg('Fast and cheap for short text. Output is validated, so a wrong answer cannot break anything.') },
  chatbase: { title: 'Chatbase', role: msg('Support bot'), logos: ['chatbase'], darkLogos: ['chatbase-dark'], group: 'services', x: 835, y: 340, w: 230,
    what: msg('The support chatbot in the chat widget. The API gives it a signed identity for logged-in users.'),
    why: msg('A ready-made support bot, so there was no need to build one.') },
  github: { title: msg('GitHub repo'), role: msg('Frontend + backend code'), logos: ['github'], darkLogos: ['github-dark'], group: 'devops', x: 35, y: 510, w: 185,
    what: msg('Two repositories: the frontend and the backend. Work happens on a branch, then it is merged.'),
    why: msg('History, branches and review in one place.') },
  ci: { title: msg('GitHub Actions CI'), role: msg('Type check, tests, build'), logos: ['githubactions'], group: 'devops', x: 248, y: 510, w: 185,
    what: msg('ci.yml in both repos runs on every push. Backend: type check, unit and access tests, build, Docker image build. Frontend: type check and build. There is no lint step yet.'),
    why: msg('Catches broken code before it is merged.') },
  compose: { title: msg('Docker Compose'), role: msg('b2b-api, b2b-batch, mongo'), logos: ['docker'], group: 'devops', x: 461, y: 510, w: 185,
    what: msg('Runs the API, the batch app and MongoDB as containers. A local file for development and a production file with the production image.'),
    why: msg('The same setup on every machine, started with one command.') },
  vps: { title: msg('VPS + Nginx + HTTPS'), role: msg('Server and certificate'), logos: ['nginx'], group: 'devops', x: 674, y: 510, w: 185, planned: true,
    what: msg('A small server with Nginx in front and an HTTPS certificate. Not set up yet.'),
    why: msg('Cheap, simple and enough for this size of app.') },
  domain: { title: 'smeconnect.pro', role: msg('Public address'), logos: [], icon: 'language', group: 'devops', x: 887, y: 510, w: 185, planned: true,
    what: msg('The public web address. Not live yet, the app only runs locally today.'),
    why: msg('A real address makes the project easy to share.') },
};

type Pt = [number, number];
interface Edge {
  a: NodeId;
  b: NodeId;
  pts: Pt[];
  label?: string;
  planned?: boolean;
  both?: boolean; // dots travel there and back
}

const EDGES: Edge[] = [
  { a: 'browser', b: 'next', pts: [[140, 134], [140, 162]], both: true },
  { a: 'next', b: 'api', pts: [[245, 198], [315, 198]], both: true },
  { a: 'next', b: 'ws', pts: [[245, 198], [280, 198], [280, 98], [315, 98]], both: true },
  { a: 'api', b: 'ws', pts: [[430, 162], [430, 134]] },
  { a: 'api', b: 'mongo', pts: [[545, 198], [615, 198]], both: true },
  { a: 'batch', b: 'mongo', pts: [[730, 134], [730, 162]], both: true },
  { a: 'api', b: 'cloud', pts: [[430, 234], [430, 340]] },
  { a: 'api', b: 'gemini', pts: [[470, 234], [470, 282], [690, 282], [690, 340]], both: true },
  { a: 'api', b: 'chatbase', pts: [[510, 234], [510, 270], [950, 270], [950, 340]] },
  { a: 'github', b: 'ci', pts: [[220, 546], [248, 546]] },
  { a: 'ci', b: 'compose', pts: [[433, 546], [461, 546]], planned: true, label: msg('CD') },
  { a: 'compose', b: 'vps', pts: [[646, 546], [674, 546]], planned: true },
  { a: 'vps', b: 'domain', pts: [[859, 546], [887, 546]], planned: true },
];

const GROUPS: { id: Group; label: string; right?: boolean; x: number; y: number; w: number; h: number }[] = [
  { id: 'client', label: msg('Client'), x: 20, y: 30, w: 240, h: 230 },
  { id: 'server', label: msg('Server'), x: 300, y: 30, w: 260, h: 230 },
  { id: 'data', label: msg('Data'), x: 600, y: 30, w: 260, h: 230 },
  { id: 'services', label: msg('External services'), right: true, x: 300, y: 308, w: 780, h: 116 },
  { id: 'devops', label: msg('DevOps'), x: 20, y: 462, w: 1060, h: 150 },
];
const VB_W = 1100;
const VB_H = 640;

const d = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
const rev = (pts: Pt[]) => [...pts].reverse();
const ids = Object.keys(NODES) as NodeId[];
const imgSrc = (f: string) => `/logos/arch/${f}.svg`;

function Logos({ n }: { n: NodeDef }) {
  if (!n.logos.length) {
    return (
      <span className="flex h-[2.6cqw] min-h-[22px] w-[2.6cqw] min-w-[22px] shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-200">
        <span translate="no" className="notranslate material-symbols-outlined" style={{ fontSize: 'inherit' }}>{n.icon}</span>
      </span>
    );
  }
  return (
    <span className="flex shrink-0 items-center gap-1">
      {n.logos.map((l, i) => (
        <React.Fragment key={l}>
          <img src={imgSrc(l)} alt="" className={`h-[2.4cqw] min-h-[20px] w-auto max-w-[max(6cqw,64px)] min-w-[20px] object-contain ${planned(n) ? 'grayscale opacity-60' : ''} ${n.darkLogos ? 'dark:hidden' : ''}`} />
          {n.darkLogos ? <img src={imgSrc(n.darkLogos[i])} alt="" className="hidden h-[2.4cqw] min-h-[20px] w-auto max-w-[max(6cqw,64px)] min-w-[20px] object-contain dark:block" /> : null}
        </React.Fragment>
      ))}
    </span>
  );
}
const planned = (n: NodeDef) => !!n.planned;

const ArchitectureDiagram: React.FC = () => {
  const reduced = useReducedMotion();
  const [active, setActive] = useState<NodeId | null>(null);
  const [pinned, setPinned] = useState<NodeId | null>(null);
  const focus = active ?? pinned;
  const shown = focus ?? 'api';
  const edgeOn = (e: Edge) => focus !== null && (e.a === focus || e.b === focus);
  const friends = new Set<NodeId>();
  if (focus) EDGES.forEach((e) => edgeOn(e) && (friends.add(e.a), friends.add(e.b)));
  const dim = (id: NodeId) => focus !== null && id !== focus && !friends.has(id);
  const connected = EDGES.filter((e) => e.a === shown || e.b === shown).map((e) => (e.a === shown ? e.b : e.a));

  const nodeButton = (id: NodeId, extra: string, style?: React.CSSProperties) => {
    const n = NODES[id];
    const sel = focus === id;
    return (
      <button
        key={id}
        type="button"
        style={style}
        onMouseEnter={() => setActive(id)}
        onMouseLeave={() => setActive(null)}
        onFocus={() => setActive(id)}
        onBlur={() => setActive(null)}
        onClick={() => setPinned((p) => (p === id ? null : id))}
        aria-pressed={pinned === id}
        className={`${extra.includes('absolute') ? '' : 'relative'} flex items-center gap-2 rounded-xl border px-3 text-left transition-[opacity,border-color,box-shadow] duration-300 ${extra} ${
          n.planned
            ? 'border-dashed border-slate-300 bg-slate-50 text-slate-500 dark:border-slate-600 dark:bg-slate-800/60 dark:text-slate-400'
            : sel
              ? 'border-transparent bg-white text-slate-900 shadow-lg ring-2 ring-purple-500 dark:bg-slate-800 dark:text-white'
              : 'border-slate-200 bg-white text-slate-800 hover:border-purple-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
        } ${dim(id) ? 'opacity-35' : ''}`}
      >
        <Logos n={n} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="font-bold leading-tight" style={{ fontSize: 'clamp(11px, 1.2cqw, 15px)' }}>{tr(n.title)}</span>

          </span>
          <span className="block leading-tight text-slate-500 dark:text-slate-400" style={{ fontSize: 'clamp(10px, 1.05cqw, 13px)' }}>{tr(n.role)}</span>
        </span>
        {n.planned ? (
          <span className="absolute -top-2 right-3 rounded-full border border-slate-300 bg-white px-2 text-[10px] font-semibold uppercase leading-4 tracking-wide text-slate-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-400">{tr('Planned')}</span>
        ) : null}
      </button>
    );
  };

  const card = NODES[shown];

  return (
    <div>
      {/* Desktop: one SVG for groups and lines, buttons on top */}
      <div className="hidden lg:block">
        <div className="relative w-full" style={{ containerType: 'inline-size', aspectRatio: `${VB_W} / ${VB_H}` }}>
          <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${VB_W} ${VB_H}`} aria-hidden="true">
            <defs>
              <linearGradient id="arch-grad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={VB_W} y2="0">
                <stop offset="0" stopColor="#6366f1" />
                <stop offset="0.5" stopColor="#a855f7" />
                <stop offset="1" stopColor="#ec4899" />
              </linearGradient>
              <marker id="arch-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" className="fill-slate-400 dark:fill-slate-500" />
              </marker>
              <marker id="arch-arrow-on" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" fill="#a855f7" />
              </marker>
            </defs>

            {GROUPS.map((g) => (
              <g key={g.id}>
                <rect x={g.x} y={g.y} width={g.w} height={g.h} rx="18" className="fill-slate-50/70 stroke-slate-200 dark:fill-slate-900/40 dark:stroke-slate-700" strokeWidth="1.5" />
                <text x={g.right ? g.x + 160 : g.x + 18} y={g.y + 22} className="fill-slate-400 dark:fill-slate-500" style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  {tr(g.label)}
                </text>
              </g>
            ))}

            {EDGES.map((e, i) => {
              const on = edgeOn(e);
              const faded = focus !== null && !on;
              const solidStroke = on ? 'url(#arch-grad)' : undefined;
              return (
                <g key={i} className={`transition-opacity duration-300 ${faded ? 'opacity-25' : ''}`}>
                  <path
                    d={d(e.pts)}
                    fill="none"
                    strokeWidth={on ? 3 : 2}
                    strokeLinejoin="round"
                    strokeDasharray={e.planned ? '6 6' : undefined}
                    stroke={solidStroke}
                    className={on ? '' : e.planned ? 'stroke-slate-300 dark:stroke-slate-600' : 'stroke-slate-400 dark:stroke-slate-500'}
                    markerEnd={e.planned ? undefined : e.both ? undefined : `url(#arch-arrow${on ? '-on' : ''})`}
                  />
                  {e.label ? (
                    <text x={(e.pts[0][0] + e.pts[e.pts.length - 1][0]) / 2} y={604} textAnchor="middle" className="fill-slate-400" style={{ fontSize: 11, fontWeight: 600 }}>{tr('{label}: Planned', { label: tr(e.label) })}</text>
                  ) : null}
                  {!reduced && !e.planned
                    ? (e.both ? [e.pts, rev(e.pts)] : [e.pts]).map((pts, k) => (
                        <circle key={k} r={on ? 4.5 : 3.5} fill={on ? '#a855f7' : '#6366f1'}>
                          <animateMotion dur={`${e.pts.length > 3 ? 3.2 : 1.8}s`} begin={`${k * 0.9}s`} repeatCount="indefinite" path={d(pts)} />
                        </circle>
                      ))
                    : null}
                </g>
              );
            })}
          </svg>

          {ids.map((id) => {
            const n = NODES[id];
            return nodeButton(id, 'absolute', {
              left: `${(n.x / VB_W) * 100}%`,
              top: `${(n.y / VB_H) * 100}%`,
              width: `${(n.w / VB_W) * 100}%`,
              height: `${(H / VB_H) * 100}%`,
            });
          })}

          {/* legend */}
          <div className="absolute left-[2.5%] top-[53%] flex flex-col gap-1.5 text-slate-500 dark:text-slate-400" style={{ fontSize: 'clamp(10px, 1.05cqw, 13px)' }}>
            <span className="flex items-center gap-2"><span className="inline-block w-6 border-t-2 border-slate-400" />{' '}{tr('Built and working')}</span>
            <span className="flex items-center gap-2"><span className="inline-block w-6 border-t-2 border-dashed border-slate-300" />{' '}{tr('Planned, not built yet')}</span>
            <span className="flex items-center gap-2"><span className="inline-block h-2 w-2 rounded-full bg-indigo-500" />{' '}{tr('A request moving')}</span>
          </div>
        </div>
      </div>

      {/* Phones and tablets: vertical stack, same boxes and same info */}
      <div id="arch-mobile" className="space-y-4 lg:hidden" style={{ containerType: 'inline-size' }}>
        {GROUPS.map((g) => (
          <div key={g.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-900/40">
            <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">{tr(g.label)}</p>
            <div className="space-y-2">
              {ids.filter((id) => NODES[id].group === g.id).map((id) => (
                <div key={id}>
                  {nodeButton(id, 'w-full py-2.5', { minHeight: 56 })}
                </div>
              ))}
            </div>
          </div>
        ))}
        <p className="px-1 text-sm text-slate-500 dark:text-slate-400">{tr('Dashed grey boxes are planned and not built yet.')}</p>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-base leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200" aria-live="polite">
        <p className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-indigo-600 dark:text-indigo-400">{tr(card.title)}</span>
          <span className={`rounded-full border px-2 text-xs font-semibold uppercase tracking-wide ${card.planned ? 'border-slate-300 text-slate-500 dark:border-slate-600 dark:text-slate-400' : 'border-emerald-300 text-emerald-700 dark:border-emerald-500/40 dark:text-emerald-300'}`}>
            {card.planned ? tr('Planned') : tr('Built')}
          </span>
        </p>
        <p className="mt-2"><span className="font-semibold">{tr('What it does:')}{' '}</span>{tr(card.what)}</p>
        <p className="mt-1"><span className="font-semibold">{tr('Why I chose it:')}{' '}</span>{tr(card.why)}</p>
        {connected.length > 0 ? (
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{tr('Connected to: {value}', { value: connected.map((c) => tr(NODES[c].title)).join(', ') })}</p>
        ) : null}
        {!focus ? <p className="mt-2 text-sm text-slate-400">{tr('Hover or tap any box to change this card.')}</p> : null}
      </div>
    </div>
  );
};

export default ArchitectureDiagram;
