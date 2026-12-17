import { FileSpreadsheet, UploadCloud } from 'lucide-react';

function AnalyticsLaptopIllustration() {
  return (
    <svg
      viewBox="0 0 240 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-auto w-44 shrink-0 select-none sm:w-52"
      aria-hidden="true"
    >
      {/* Subtle ambient glow */}
      <ellipse cx="120" cy="144" rx="88" ry="8" fill="#C7D2FE" fillOpacity="0.45" />

      {/* Laptop screen bezel */}
      <rect
        x="34"
        y="16"
        width="172"
        height="108"
        rx="10"
        fill="#0F172A"
        stroke="#334155"
        strokeWidth="2"
      />
      {/* Camera dot */}
      <circle cx="120" cy="23" r="2" fill="#475569" />

      {/* Screen canvas */}
      <rect x="42" y="30" width="156" height="86" rx="5" fill="#F8FAFC" />

      {/* Mini top bar inside screen */}
      <rect x="42" y="30" width="156" height="14" rx="4" fill="#EFF6FF" />
      <circle cx="52" cy="37" r="2.2" fill="#3B82F6" />
      <circle cx="59" cy="37" r="2.2" fill="#8B5CF6" />
      <rect x="68" y="35" width="38" height="4" rx="2" fill="#CBD5E1" />
      <rect x="164" y="35" width="24" height="4" rx="2" fill="#C7D2FE" />

      {/* Mini KPI pills */}
      <rect x="48" y="50" width="44" height="20" rx="4" fill="#FFFFFF" stroke="#E2E8F0" />
      <rect x="53" y="55" width="18" height="3" rx="1.5" fill="#94A3B8" />
      <rect x="53" y="61" width="26" height="4" rx="2" fill="#2563EB" />

      <rect x="98" y="50" width="44" height="20" rx="4" fill="#FFFFFF" stroke="#E2E8F0" />
      <rect x="103" y="55" width="20" height="3" rx="1.5" fill="#94A3B8" />
      <rect x="103" y="61" width="24" height="4" rx="2" fill="#7C3AED" />

      <rect x="148" y="50" width="44" height="20" rx="4" fill="#FFFFFF" stroke="#E2E8F0" />
      <rect x="153" y="55" width="16" height="3" rx="1.5" fill="#94A3B8" />
      <rect x="153" y="61" width="28" height="4" rx="2" fill="#4F46E5" />

      {/* Mini Bar + Line chart card */}
      <rect x="48" y="75" width="84" height="35" rx="4" fill="#FFFFFF" stroke="#E2E8F0" />
      <rect x="56" y="96" width="8" height="10" rx="1.5" fill="#93C5FD" />
      <rect x="68" y="90" width="8" height="16" rx="1.5" fill="#60A5FA" />
      <rect x="80" y="93" width="8" height="13" rx="1.5" fill="#818CF8" />
      <rect x="92" y="84" width="8" height="22" rx="1.5" fill="#6366F1" />
      <rect x="104" y="87" width="8" height="19" rx="1.5" fill="#8B5CF6" />
      <rect x="116" y="80" width="8" height="26" rx="1.5" fill="#7C3AED" />

      {/* Mini Trend Line card */}
      <rect x="138" y="75" width="54" height="35" rx="4" fill="#FFFFFF" stroke="#E2E8F0" />
      <path
        d="M144 102 L154 94 L163 97 L173 86 L185 82"
        stroke="#4F46E5"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="173" cy="86" r="2.5" fill="#7C3AED" />
      <circle cx="185" cy="82" r="2.5" fill="#2563EB" />

      {/* Laptop base */}
      <path
        d="M16 126 C16 124.895 16.8954 124 18 124 H222 C223.105 124 224 124.895 224 126 V131 C224 135.418 220.418 139 216 139 H24 C19.5817 139 16 135.418 16 131 V126 Z"
        fill="#1E293B"
      />
      <rect x="98" y="124" width="44" height="4" rx="2" fill="#475569" />
      <line x1="28" y1="139" x2="212" y2="139" stroke="#334155" strokeWidth="1" />
    </svg>
  );
}

export default function WelcomeBanner({ onUploadClick, onExploreSamplesClick }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-indigo-100/90 bg-gradient-to-r from-blue-50/90 via-indigo-50/75 to-purple-50/90 px-6 py-5 shadow-sm sm:px-8 sm:py-6">
      <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
        <div className="min-w-0 text-center md:text-left">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Turn Your Data into NEXUS AI
          </h2>
          <p className="mt-1.5 text-sm font-medium text-slate-600">
            Upload • Analyse • Visualize • Get Insights
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 md:justify-start">
            <button
              type="button"
              onClick={onUploadClick}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            >
              <UploadCloud className="h-4 w-4" />
              Upload Dataset
            </button>

            <button
              type="button"
              onClick={onExploreSamplesClick}
              className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-white px-4 py-2.5 text-xs font-semibold text-indigo-700 shadow-sm transition hover:border-purple-300 hover:bg-purple-50/60 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
            >
              <FileSpreadsheet className="h-4 w-4 text-purple-600" />
              Explore Sample Datasets
            </button>
          </div>
        </div>

        <AnalyticsLaptopIllustration />
      </div>
    </section>
  );
}
