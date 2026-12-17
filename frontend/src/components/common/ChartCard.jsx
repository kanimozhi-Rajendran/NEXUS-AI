export default function ChartCard({
  title,
  subtitle,
  badge,
  dark = false,
  children,
  footer,
}) {
  return (
    <div
      className={`flex flex-col rounded-2xl border shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition ${
        dark
          ? 'border-slate-800 bg-[#0F1B3D] text-slate-100'
          : 'border-slate-200/80 bg-white text-slate-900'
      }`}
    >
      <div
        className={`flex flex-wrap items-start justify-between gap-2 border-b px-5 py-4 ${
          dark ? 'border-white/10' : 'border-slate-100'
        }`}
      >
        <div className="min-w-0">
          <h3 className={`text-sm font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>
            {title}
          </h3>
          {subtitle && (
            <p className={`mt-0.5 text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
              {subtitle}
            </p>
          )}
        </div>
        {badge && <div className="shrink-0">{badge}</div>}
      </div>

      <div className="flex-1 p-5">{children}</div>

      {footer && (
        <div
          className={`border-t px-5 py-3 text-xs ${
            dark
              ? 'border-white/10 text-slate-400'
              : 'border-slate-100 bg-slate-50/70 text-slate-500'
          }`}
        >
          {footer}
        </div>
      )}
    </div>
  );
}
