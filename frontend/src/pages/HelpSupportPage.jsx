import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  ChevronDown,
  Database,
  FileText,
  FlaskConical,
  HelpCircle,
  MessageSquareText,
  UploadCloud,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import SectionHeader from '../components/common/SectionHeader';

const GUIDES = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    icon: BookOpen,
    page: 'overview',
    cta: 'Go to Overview',
    body: 'Start by selecting an industry in the top bar (Retail, Manufacturing, Healthcare, or Banking). From Overview, either upload your own CSV/Excel file or load a prepared synthetic sample dataset.',
  },
  {
    id: 'upload-guide',
    title: 'Dataset Upload Guide',
    icon: UploadCloud,
    page: 'data',
    cta: 'Open Data Management',
    body: 'Data Management accepts .csv and .xlsx files up to 25 MB. Column headers are automatically normalized into SQLite-safe snake_case names, currency values are parsed safely, and missing values and duplicates are profiled immediately.',
  },
  {
    id: 'ai-analyst-guide',
    title: 'AI Analyst Guide',
    icon: MessageSquareText,
    page: 'analyst',
    cta: 'Open AI Analyst',
    body: 'The AI Analyst workspace lets you ask natural-language questions against your active dataset. Every generated SQL query passes through SQLGlot AST validation before executing on a read-only SQLite connection.',
  },
  {
    id: 'analytics-guide',
    title: 'Analytics Guide',
    icon: BarChart3,
    page: 'dashboard',
    cta: 'Open Dashboard',
    body: 'Analytics Dashboard displays industry-specific KPI definitions and Plotly chart containers tailored to your chosen industry configuration. Healthcare metrics track operational throughput only.',
  },
  {
    id: 'ml-guide',
    title: 'ML Lab Guide',
    icon: FlaskConical,
    page: 'ml',
    cta: 'Open ML Lab',
    body: 'Choose Regression, Classification, Clustering, or Anomaly Detection, pick a target column for supervised tasks, and select input features from your dataset schema. Datasets generally need at least 30 rows.',
  },
  {
    id: 'reports-guide',
    title: 'Reports Guide',
    icon: FileText,
    page: 'reports',
    cta: 'Open Reports',
    body: 'Reports compiles dataset quality audits, KPI snapshots, and analysis findings into exportable HTML or Markdown summaries once Phase 5 reporting is connected.',
  },
];

const FAQS = [
  {
    q: 'Which file formats are supported for dataset uploads?',
    a: 'CSV (.csv with UTF-8 or Latin-1 encoding) and Excel (.xlsx) files up to 25 MB are supported.',
  },
  {
    q: 'Are uploaded datasets safe from accidental modification by AI queries?',
    a: 'Yes. Uploaded tables live in analytics_data.db separately from app_metadata.db, and AI queries are validated by SQLGlot AST rules and executed over a strict read-only SQLite connection.',
  },
  {
    q: 'Why do AI Queries, Dashboard charts, ML runs, or Reports show "Not connected yet"?',
    a: 'Data ingestion, profiling, SQL security, and industry sample loading are currently active. The LangGraph chat, live Plotly dashboard, Scikit-learn ML, and report export backends are upcoming implementation phases.',
  },
  {
    q: 'Can I test the platform without uploading my own file?',
    a: 'Yes. Click "Explore Sample Datasets" on Overview or "Load Sample" in Data Management to ingest synthetic sample datasets for any of the four industries.',
  },
];

export default function HelpSupportPage({ onNavigate }) {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Help & Support"
        description="Guides for every workspace module and answers to common questions."
      />

      {/* Module Guides */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {GUIDES.map((guide) => {
          const Icon = guide.icon;
          return (
            <div
              key={guide.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
            >
              <div>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-3.5 text-sm font-semibold text-slate-900">{guide.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{guide.body}</p>
              </div>
              <div className="mt-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate(guide.page)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  {guide.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Frequently Asked Questions */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <SectionHeader
          title="Frequently Asked Questions"
          subtitle="Answers based on the current NEXUS AI implementation"
          right={<HelpCircle className="h-4 w-4 text-blue-600" />}
        />

        <div className="divide-y divide-slate-100">
          {FAQS.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={idx} className="py-3 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => setOpenFaq(expanded ? -1 : idx)}
                  aria-expanded={expanded}
                  className="flex w-full items-center justify-between gap-3 py-1 text-left text-xs font-semibold text-slate-900 hover:text-blue-700"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                      expanded ? 'rotate-180 text-blue-600' : ''
                    }`}
                  />
                </button>
                {expanded && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
