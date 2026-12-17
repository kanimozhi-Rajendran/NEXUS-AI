import { useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Bot,
  Code2,
  Database,
  Info,
  Loader2,
  Send,
  Sparkles,
  Table2,
  Trash2,
} from 'lucide-react';
import ChartCard from '../components/common/ChartCard';
import DataTable from '../components/common/DataTable';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import SectionHeader from '../components/common/SectionHeader';
import StatusBadge from '../components/common/StatusBadge';

export default function AiAnalystPage({
  activeIndustryInfo,
  selectedProfile,
  onNavigate,
}) {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [isSending, setIsSending] = useState(false);

  const suggestedQuestions = activeIndustryInfo?.suggested_questions || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || isSending) return;

    if (!selectedProfile) {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-err`,
          role: 'system_error',
          text: 'Please select or upload an active dataset in Data Management before asking a question.',
        },
      ]);
      return;
    }

    setIsSending(true);
    setQuestion('');
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-u`, role: 'user', text: trimmed },
      {
        id: `${Date.now()}-s`,
        role: 'pending_backend',
        text: 'The AI Analyst backend endpoint (/api/chat/ask) is not yet implemented. Once Phase 3 backend orchestration is connected, this prompt will route through LangGraph, SQLGlot validation, and read-only SQLite execution.',
      },
    ]);
    setIsSending(false);
  };

  const handleClear = () => {
    setQuestion('');
    setMessages([]);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Analyst"
        description="Ask natural-language questions about your active dataset, inspect validated SQL, and review explanations."
        badge={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="dark">Mode: Live AI / Demo Fallback</StatusBadge>
            <StatusBadge tone="warning">Backend Not Connected Yet</StatusBadge>
          </div>
        }
        actions={
          <button
            type="button"
            onClick={handleClear}
            disabled={messages.length === 0 && !question}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Conversation
          </button>
        }
      />

      {/* Active Dataset Context */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <div className="flex items-center gap-2.5 text-xs">
          <Database className="h-4 w-4 text-blue-600" />
          {selectedProfile ? (
            <span className="text-slate-700">
              Active Dataset:{' '}
              <strong className="text-slate-900">{selectedProfile.display_name}</strong> (
              {selectedProfile.row_count.toLocaleString()} rows &middot; {selectedProfile.col_count} cols)
            </span>
          ) : (
            <span className="text-slate-500">
              No active dataset selected. Load or upload a dataset to begin.
            </span>
          )}
        </div>
        {!selectedProfile && (
          <button
            type="button"
            onClick={() => onNavigate('data')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            Go to Data Management &rarr;
          </button>
        )}
      </div>

      {/* Suggested Questions */}
      {suggestedQuestions.length > 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <SectionHeader
            title={`Suggested Questions · ${activeIndustryInfo?.label || 'Industry'}`}
            subtitle="Click a prompt from your industry configuration to populate the input"
          />
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {suggestedQuestions.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setQuestion(q)}
                className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left text-xs text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-900"
              >
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                <span>{q}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Chat + Result Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Conversation Area */}
        <div className="flex min-h-[420px] flex-col rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.03)] lg:col-span-6">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-semibold text-slate-900">Conversation</h3>
            </div>
            <StatusBadge tone="neutral">Awaiting /api/chat/ask</StatusBadge>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-5">
            {messages.length === 0 ? (
              <EmptyState
                compact
                icon={Bot}
                title="AI Analyst backend not yet connected"
                description="This workspace is prepared for natural-language SQL queries, SQLGlot validation, and insights. Chat requests will activate once the Phase 3 backend endpoint is added."
              />
            ) : (
              messages.map((msg) => {
                if (msg.role === 'user') {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs text-white shadow-sm">
                        {msg.text}
                      </div>
                    </div>
                  );
                }
                if (msg.role === 'system_error') {
                  return (
                    <div
                      key={msg.id}
                      className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{msg.text}</span>
                    </div>
                  );
                }
                return (
                  <div
                    key={msg.id}
                    className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-3 text-xs text-blue-950"
                  >
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                    <div>
                      <p className="font-semibold">Not Yet Connected</p>
                      <p className="mt-0.5 text-blue-900/80">{msg.text}</p>
                    </div>
                  </div>
                );
              })
            )}

            {isSending && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
                <span>Processing query...</span>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="border-t border-slate-100 p-4">
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask a question about your dataset (Enter to send)..."
                aria-label="Ask AI Analyst"
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <button
                type="submit"
                disabled={!question.trim() || isSending}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                Send
              </button>
            </div>
          </form>
        </div>

        {/* SQL, Explanation & Result / Chart Panels */}
        <div className="space-y-5 lg:col-span-6">
          <ChartCard
            dark
            title="Generated & Validated SQL"
            subtitle="Read-only SQLite query validated via SQLGlot AST guard"
            badge={<StatusBadge tone="dark">SQLite RO</StatusBadge>}
          >
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/60 p-4 font-mono text-xs text-slate-400">
              <Code2 className="h-4 w-4 shrink-0 text-blue-400" />
              <span>-- Validated SQL will appear here once /api/chat/ask is connected.</span>
            </div>
          </ChartCard>

          <ChartCard
            title="AI Explanation"
            subtitle="Plain-language takeaway and execution-mode provenance"
          >
            <p className="text-xs text-slate-500">
              No explanation generated yet. When the agent backend is connected, narrative insights will appear here.
            </p>
          </ChartCard>

          <ChartCard
            title="Result Table & Chart"
            subtitle="Interactive Plotly visualization or tabular output returned by backend"
            badge={<BarChart3 className="h-4 w-4 text-slate-400" />}
          >
            <DataTable
              columns={[]}
              rows={[]}
              emptyText="Query result rows and charts will display here when returned by the backend."
            />
          </ChartCard>
        </div>
      </div>
    </div>
  );
}
