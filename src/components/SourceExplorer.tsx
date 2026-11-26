import React, { useState } from 'react';
import { Check, Copy, Download, FileCode2, FileText } from 'lucide-react';
import { JAVA_PROJECT_FILES, JavaProjectFile } from '../data/javaFiles';

export const SourceExplorer: React.FC = () => {
  const [selectedFileId, setSelectedFileId] = useState<string>(JAVA_PROJECT_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeFile: JavaProjectFile =
    JAVA_PROJECT_FILES.find((f) => f.id === selectedFileId) ?? JAVA_PROJECT_FILES[0];

  const lines = activeFile.content.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedId(activeFile.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleDownloadFile = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeFile.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* File Tree */}
      <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">Java Project Files</h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {JAVA_PROJECT_FILES.length} source &amp; documentation files
          </p>
        </div>
        <ul className="divide-y divide-slate-100">
          {JAVA_PROJECT_FILES.map((file) => {
            const isSelected = file.id === activeFile.id;
            return (
              <li key={file.id}>
                <button
                  type="button"
                  onClick={() => setSelectedFileId(file.id)}
                  className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-50/70 text-indigo-950'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  {file.language === 'java' ? (
                    <FileCode2
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        isSelected ? 'text-indigo-600' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                  ) : (
                    <FileText
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        isSelected ? 'text-indigo-600' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-mono font-semibold truncate">
                      {file.fileName}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 truncate">
                      {file.packageName}
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Code Viewer */}
      <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 font-mono truncate">
              {activeFile.relativePath}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{activeFile.role}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedId === activeFile.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Code</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadFile}
              className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download File</span>
            </button>
          </div>
        </div>

        <div className="bg-slate-950 text-slate-100 overflow-x-auto max-h-[600px] overflow-y-auto">
          <table className="w-full border-collapse font-mono text-xs leading-6">
            <tbody>
              {lines.map((line, index) => (
                <tr key={index} className="hover:bg-slate-900/70">
                  <td className="select-none text-right pr-4 pl-4 py-0 text-slate-500 w-12 tabular-nums border-r border-slate-800/80">
                    {index + 1}
                  </td>
                  <td className="pl-4 pr-6 py-0 whitespace-pre text-slate-100">
                    {line || ' '}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
