import { useRef, useState } from 'react';
import { UploadCloud, FileSpreadsheet, AlertCircle } from 'lucide-react';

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
      className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm"
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">Upload Business Dataset</h2>
          <p className="text-xs text-slate-400">
            Target industry: <span className="font-medium capitalize text-indigo-400">{activeIndustry}</span>
          </p>
        </div>
        <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs text-slate-300">
          CSV / XLSX · Max 25 MB
        </span>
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
        className={`cursor-pointer rounded-lg border-2 border-dashed p-6 text-center transition ${
          isDragging
            ? 'border-indigo-400 bg-indigo-950/30'
            : 'border-slate-700 bg-slate-950/50 hover:border-slate-500'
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
            <FileSpreadsheet className="h-8 w-8 text-emerald-400" />
            <p className="text-sm font-medium text-white">{selectedFile.name}</p>
            <p className="text-xs text-slate-400">
              {(selectedFile.size / 1024).toFixed(1)} KB · Click to change file
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <UploadCloud className="h-8 w-8 text-indigo-400" />
            <p className="text-sm font-medium text-slate-200">
              Drag & drop a dataset here, or click to browse
            </p>
            <p className="text-xs text-slate-400">
              Columns are automatically sanitized and profiled in SQLite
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
          className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isUploading || !selectedFile}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUploading ? 'Validating & Loading...' : 'Upload & Profile'}
        </button>
      </div>

      {localError && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-rose-800 bg-rose-950/50 px-3 py-2 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{localError}</span>
        </div>
      )}
    </form>
  );
}
