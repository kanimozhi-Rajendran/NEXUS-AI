import { useRef, useState } from 'react';
import { AlertCircle, FileSpreadsheet, UploadCloud } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';

export default function UploadPanel({ activeIndustry, onUpload, isUploading }) {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [displayName, setDisplayName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleFileSelect = (file) => {
    setLocalError('');
    if (!file) return;
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.csv') && !lower.endsWith('.xlsx')) {
      setLocalError('Please select a .csv or .xlsx file.');
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setLocalError('Select a CSV or Excel file before uploading.');
      return;
    }
    try {
      await onUpload(selectedFile, activeIndustry, displayName);
      setSelectedFile(null);
      setDisplayName('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch {
      // Parent handles API error display
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">2. Upload CSV or Excel File</h4>
          <p className="mt-0.5 text-xs text-slate-500">
            Target industry:{' '}
            <span className="font-semibold capitalize text-blue-600">{activeIndustry}</span>
          </p>
        </div>
        <StatusBadge tone="blue">CSV / XLSX &middot; Max 25 MB</StatusBadge>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFileSelect(e.dataTransfer.files?.[0]);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50/70'
            : 'border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-slate-50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx"
          className="hidden"
          onChange={(e) => handleFileSelect(e.target.files?.[0])}
        />
        {selectedFile ? (
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-slate-900">{selectedFile.name}</p>
            <p className="text-xs text-slate-500">
              {(selectedFile.size / 1024).toFixed(1)} KB · Click to change file
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <UploadCloud className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-slate-800">
              Drag & drop a dataset here, or click to browse
            </p>
            <p className="text-xs text-slate-500">
              Headers are sanitized to SQL-safe identifiers and profiled in SQLite
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Optional dataset label (e.g., Q4 Store Sales)"
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
        <button
          type="submit"
          disabled={isUploading || !selectedFile}
          className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUploading ? 'Validating & Loading...' : 'Upload & Profile'}
        </button>
      </div>

      {localError && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{localError}</span>
        </div>
      )}
    </form>
  );
}
