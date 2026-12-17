const ACCENT_THEMES = {
  blue: {
    iconBg: 'bg-blue-50 text-blue-600 border-blue-100',
    stroke: '#3B82F6',
    fill: '#DBEAFE',
  },
  purple: {
    iconBg: 'bg-violet-50 text-violet-600 border-violet-100',
    stroke: '#8B5CF6',
    fill: '#EDE9FE',
  },
  emerald: {
    iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    stroke: '#10B981',
    fill: '#D1FAE5',
  },
  amber: {
    iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
    stroke: '#F59E0B',
    fill: '#FEF3C7',
  },
  slate: {
    iconBg: 'bg-slate-100 text-slate-500 border-slate-200',
    stroke: '#94A3B8',
    fill: '#F1F5F9',
  },
};

export default function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  accent = 'blue',
  muted = false,
  showSparkline = false,
}) {
  const theme = ACCENT_THEMES[accent] || ACCENT_THEMES.blue;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition hover:border-blue-200/90 hover:shadow-md">
      <div className="relative z-10 flex items-center gap-3.5">
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${theme.iconBg}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-slate-500">{label}</p>
          <p
            className={`mt-0.5 text-xl font-bold tracking-tight tabular-nums ${
              muted ? 'text-slate-400' : 'text-slate-900'
            }`}
          >
            {value}
          </p>
          {subtext && <p className="mt-0.5 truncate text-[11px] text-slate-400">{subtext}</p>}
        </div>
      </div>

      {showSparkline && (
        <svg
          viewBox="0 0 120 36"
          className="pointer-events-none absolute bottom-0 right-0 h-10 w-24 opacity-70"
          aria-hidden="true"
        >
          <path
            d="M4,30 C22,28 32,16 48,20 C64,24 76,10 94,14 C106,17 112,8 118,6 L118,36 L4,36 Z"
            fill={theme.fill}
          />
          <path
            d="M4,30 C22,28 32,16 48,20 C64,24 76,10 94,14 C106,17 112,8 118,6"
            fill="none"
            stroke={theme.stroke}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
}
