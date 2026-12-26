import React, { useState } from 'react';
import { useReducedMotion } from '../home/useLoop';

type NodeId = 'web' | 'api' | 'db' | 'ai' | 'img' | 'chat' | 'batch';

const NODES: Record<NodeId, { title: string; sub: string; x: number; y: number; text: string }> = {
  web: { title: 'Next.js frontend', sub: 'What you see', x: 12, y: 50, text: 'The website: marketplace, job forms, quotes and orders. It talks to the API with GraphQL.' },
  api: { title: 'GraphQL API', sub: 'NestJS', x: 38, y: 50, text: 'All the rules live here: who can post, quote, accept and complete. Every check is done on the server.' },
  db: { title: 'MongoDB', sub: 'Database', x: 64, y: 50, text: 'Stores users, organizations, jobs, quotes and orders. Accepting a quote changes several records in one transaction.' },
  batch: { title: 'Batch app', sub: 'Quote expiry', x: 88, y: 50, text: 'A small second app. Every hour it marks old quotes as expired directly in the database.' },
  ai: { title: 'Gemini', sub: 'AI', x: 64, y: 14, text: 'Reads the buyer\u2019s plain-text request and suggests the form fields, and explains why the matched providers fit. The server checks every answer.' },
  img: { title: 'Cloudinary', sub: 'Images', x: 38, y: 14, text: 'Stores uploaded logos and pictures. Files go through the API first, then to Cloudinary.' },
  chat: { title: 'WebSocket chat', sub: 'Live messages', x: 25, y: 86, text: 'A live chat room and live notifications. It runs inside the API server and the browser connects to it directly.' },
};

const EDGES: [NodeId, NodeId][] = [
  ['web', 'api'],
  ['api', 'db'],
  ['api', 'ai'],
  ['api', 'img'],
  ['web', 'chat'],
  ['chat', 'api'],
  ['batch', 'db'],
];

const ArchitectureDiagram: React.FC = () => {
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState<NodeId | null>(null);
  const shown: NodeId = selected ?? 'api';
  const linked = (a: NodeId, b: NodeId) => selected !== null && (a === selected || b === selected);
  const friends = EDGES.filter(([a, b]) => a === shown || b === shown).map(([a, b]) => (a === shown ? b : a));

  const box = (id: NodeId, extra = '') => {
    const n = NODES[id];
    const on = selected === id || (selected !== null && friends.includes(id));
    return (
      <button
        key={id}
        type="button"
        onMouseEnter={() => setSelected(id)}
        onMouseLeave={() => setSelected(null)}
        onFocus={() => setSelected(id)}
        onBlur={() => setSelected(null)}
        onClick={() => setSelected(id)}
        className={`rounded-2xl border px-4 py-3 text-left transition-all duration-300 ${extra} ${
          selected === id
            ? 'border-transparent bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 text-white shadow-lg shadow-indigo-500/30'
            : on
              ? 'border-indigo-400 bg-indigo-50 text-slate-900 dark:bg-indigo-500/15 dark:text-white'
              : selected !== null
                ? 'border-slate-200 bg-white text-slate-500 opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
        }`}
      >
        <span className="block text-base font-bold leading-tight">{n.title}</span>
        <span className={`block text-sm ${selected === id ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'}`}>{n.sub}</span>
      </button>
    );
  };

  return (
    <div>
      {/* Desktop / tablet: boxes placed on a canvas, lines behind them */}
      <div className="relative hidden h-[460px] md:block">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {EDGES.map(([a, b]) => {
            const on = linked(a, b);
            return (
              <line
                key={a + b}
                x1={NODES[a].x}
                y1={NODES[a].y}
                x2={NODES[b].x}
                y2={NODES[b].y}
                vectorEffect="non-scaling-stroke"
                strokeWidth={on ? 3 : 2}
                strokeDasharray={on ? undefined : '6 6'}
                className={`transition-all duration-300 ${
                  on ? 'stroke-indigo-500' : selected !== null ? 'stroke-slate-300 opacity-40 dark:stroke-slate-600' : 'stroke-slate-300 dark:stroke-slate-600'
                } ${!reduced && !on ? 'arch-line-flow' : ''}`}
              />
            );
          })}
        </svg>
        {(Object.keys(NODES) as NodeId[]).map((id) => (
          <div
            key={id}
            className="absolute w-[150px] -translate-x-1/2 -translate-y-1/2 lg:w-[170px]"
            style={{ left: `${NODES[id].x}%`, top: `${NODES[id].y}%` }}
          >
            {box(id, 'w-full')}
          </div>
        ))}
      </div>

      {/* Phones: simple list, tap a box */}
      <div className="grid grid-cols-2 gap-3 md:hidden">
        {(Object.keys(NODES) as NodeId[]).map((id) => box(id))}
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-lg leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200" aria-live="polite">
        <p>
          <span className="font-bold text-indigo-600 dark:text-indigo-400">{NODES[shown].title}: </span>
          {NODES[shown].text}
        </p>
        <p className="mt-2 text-base text-slate-500 dark:text-slate-400">
          Connected to: {friends.map((f) => NODES[f].title).join(', ')}
        </p>
      </div>
      <style jsx global>{`
        .arch-line-flow {
          animation: arch-flow 2.4s linear infinite;
        }
        @keyframes arch-flow {
          to {
            stroke-dashoffset: -24;
          }
        }
      `}</style>
    </div>
  );
};

export default ArchitectureDiagram;
