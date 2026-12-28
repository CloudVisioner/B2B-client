import { tr, msg } from '../../i18n';
import { useRequestQuotes } from './hooks/useRequestQuotes';

interface RequestSummaryCardsProps {
  metaCounter: ReturnType<typeof useRequestQuotes>['metaCounter'];
}

export function RequestSummaryCards({ metaCounter }: RequestSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {[
        { label: tr('Total Requests'), value: metaCounter.total || 0, sub: msg('Lifetime') },
        { label: tr('Open'), value: metaCounter.open || 0, sub: msg('Published'), subColor: 'text-emerald-600' },
        { label: tr('Active'), value: metaCounter.inProgress || 0, sub: msg('In Progress'), subColor: 'text-blue-600' },
        { label: tr('Completed'), value: metaCounter.completed || 0, sub: msg('Delivered'), subColor: 'text-purple-600' },
      ].map((card) => (
        <div key={card.label} className="p-5 bg-white border border-transparent rounded-xl">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{card.label}</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">{card.value}</span>
            <span className={`text-sm font-semibold ${card.subColor || 'text-slate-500'}`}>{tr(card.sub)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
