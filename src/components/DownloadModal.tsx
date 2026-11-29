import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Download,
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Play,
  Database,
  FileText,
  Copy,
  Check,
  Printer,
  Calendar,
} from 'lucide-react';
import {
  DayColumn,
  ThemeId,
  THEMES,
  generateStandaloneHtmlExport,
  generateMarkdownExport,
  generateStandupSummary,
  generateIcsExport,
} from '../utils/todoLogic';

interface DownloadModalProps {
  isOpen: boolean;
  initialTab?: 'download' | 'demo';
  onClose: () => void;
  columns: DayColumn[];
  activeTheme: ThemeId;
  weekRangeLabel: string;
  selectedDate?: string;
  onExportCsv: () => void;
  onExportJsonBackup?: () => void;
  onImportJsonBackup?: (rawJson: string) => boolean;
}

export const DownloadModal: React.FC<DownloadModalProps> = ({
  isOpen,
  initialTab = 'download',
  onClose,
  columns,
  activeTheme,
  weekRangeLabel,
  selectedDate,
  onExportCsv,
  onExportJsonBackup,
  onImportJsonBackup,
}) => {
  const [activeTab, setActiveTab] = useState<'download' | 'demo'>(initialTab);
  const [downloadedItem, setDownloadedItem] = useState<string | null>(null);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [copiedStandup, setCopiedStandup] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setDownloadedItem(null);
      setCopiedMarkdown(false);
      setCopiedStandup(false);
      setImportError(null);
    }
  }, [initialTab, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const theme = THEMES[activeTheme];

  const handleDownloadStandaloneHtml = () => {
    const htmlContent = generateStandaloneHtmlExport(
      columns,
      activeTheme,
      weekRangeLabel
    );

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'my-tasks.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloadedItem('my-tasks.html');
    setImportError(null);
  };

  const handleDownloadMarkdown = () => {
    const mdContent = generateMarkdownExport(
      columns,
      activeTheme,
      weekRangeLabel
    );

    const blob = new Blob([mdContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'weekly-tasks.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloadedItem('weekly-tasks.md');
    setImportError(null);
  };

  const handleDownloadIcs = () => {
    const icsContent = generateIcsExport(columns, selectedDate);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'weekly-tasks.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloadedItem('Exported weekly-tasks.ics for Google/Apple/Outlook Calendar!');
    setImportError(null);
  };

  const handleCopyMarkdown = async () => {
    try {
      const mdContent = generateMarkdownExport(
        columns,
        activeTheme,
        weekRangeLabel
      );
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(mdContent);
        setCopiedMarkdown(true);
        setDownloadedItem('Copied Markdown checklist to clipboard!');
        setImportError(null);
        setTimeout(() => setCopiedMarkdown(false), 2000);
      } else {
        setImportError('Clipboard access is not supported in this browser.');
      }
    } catch {
      setImportError('Unable to copy Markdown to clipboard. Please use Download Markdown.');
    }
  };

  const handleCopyStandup = async () => {
    try {
      const summary = generateStandupSummary(columns, weekRangeLabel);
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(summary);
        setCopiedStandup(true);
        setDownloadedItem('Copied plain-text standup summary to clipboard!');
        setImportError(null);
        setTimeout(() => setCopiedStandup(false), 2000);
      } else {
        setImportError('Clipboard access is not supported in this browser.');
      }
    } catch {
      setImportError('Unable to copy standup summary to clipboard.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setImportError('File size exceeds the 2MB limit for backups.');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (!text || typeof text !== 'string') {
          throw new Error('Empty file content');
        }
        if (onImportJsonBackup) {
          const success = onImportJsonBackup(text);
          if (success) {
            setDownloadedItem(`Backup imported from ${file.name}`);
            setImportError(null);
          } else {
            setImportError('Invalid or corrupted backup file format.');
          }
        }
      } catch {
        setImportError('Failed to parse JSON file. Please ensure it is a valid backup.');
      } finally {
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    };
    reader.onerror = () => {
      setImportError('Failed to read file from disk.');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-[#FAF7F2] dark:bg-[#1E1B18] border border-[#E2D9CC] dark:border-[#38332E] rounded-2xl max-w-xl w-full max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Modal Top Bar */}
        <div className="bg-[#EFEBE4] dark:bg-[#28231E] px-3 sm:px-5 py-3 border-b border-[#E2D9CC] dark:border-[#38332E] flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-3 h-3 rounded-full bg-[#ED6A5E] shrink-0" />
            <span className="w-3 h-3 rounded-full bg-[#F4BF4F] shrink-0" />
            <span className="w-3 h-3 rounded-full bg-[#61C554] shrink-0" />
            <h2
              id="download-modal-title"
              className="ml-1.5 sm:ml-2 text-xs font-bold text-[#4A433C] dark:text-[#EDE8E1] truncate"
            >
              Interactive To-Do Dashboard Bundle &amp; Backup
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-[#7A7269] hover:text-[#2F2B28] p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 touch-manipulation min-h-[36px] min-w-[36px] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Tabs */}
        <div
          role="tablist"
          aria-label="Download bundle options"
          className="px-3 sm:px-6 pt-3 flex flex-wrap gap-2 border-b border-[#E8E2D8] dark:border-[#38332E]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'download'}
            onClick={() => setActiveTab('download')}
            className={`pb-2.5 px-3 py-1 text-xs font-bold border-b-2 transition-colors cursor-pointer touch-manipulation ${
              activeTab === 'download'
                ? 'border-[#C26D43] text-[#2F2B28] dark:text-[#EDE8E1]'
                : 'border-transparent text-[#8A8279] hover:text-[#2F2B28] dark:text-[#A7A097]'
            }`}
          >
            Instant Digital Download &amp; Backup
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'demo'}
            onClick={() => setActiveTab('demo')}
            className={`pb-2.5 px-3 py-1 text-xs font-bold border-b-2 transition-colors cursor-pointer touch-manipulation ${
              activeTab === 'demo'
                ? 'border-[#C26D43] text-[#2F2B28] dark:text-[#EDE8E1]'
                : 'border-transparent text-[#8A8279] hover:text-[#2F2B28] dark:text-[#A7A097]'
            }`}
          >
            Quick-Start &amp; Walkthrough
          </button>
        </div>

        <div className="p-4 sm:p-6">
          {activeTab === 'download' ? (
            <div className="space-y-4">
              <p className="text-xs text-[#6E675F] dark:text-[#A8A199] leading-relaxed">
                Download your standalone files directly to your device. Your current tasks and selected{' '}
                <strong className="text-[#2F2B28] dark:text-[#EDE8E1]">{theme.name}</strong> theme are included automatically.
              </p>

              {downloadedItem && (
                <div className="flex items-center gap-2 bg-[#E3F1E6] dark:bg-[#1B2F21] border border-[#B8DEC0] dark:border-[#274830] text-[#265D36] dark:text-[#74D69B] px-3.5 py-2.5 rounded-xl text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{downloadedItem}</span>
                </div>
              )}

              {importError && (
                <div className="flex items-center gap-2 bg-[#FDE8E8] dark:bg-[#381E1C] border border-[#F8B4B4] dark:border-[#522926] text-[#9B1C1C] dark:text-[#FF8A8A] px-3.5 py-2.5 rounded-xl text-xs font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{importError}</span>
                </div>
              )}

              <div className="space-y-2.5">
                <div className="bg-white dark:bg-[#231F1C] border border-[#E8E2D8] dark:border-[#38332E] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-[#2F2B28] dark:text-[#EDE8E1]">
                      1. Interactive HTML Dashboard (my-tasks.html)
                    </div>
                    <div className="text-xs text-[#8A8279] dark:text-[#9A9187]">
                      Opens in any browser · works offline · saves automatically
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadStandaloneHtml}
                    className="bg-[#C26D43] hover:bg-[#AE5D35] text-white px-4 py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download HTML</span>
                  </button>
                </div>

                <div className="bg-white dark:bg-[#231F1C] border border-[#E8E2D8] dark:border-[#38332E] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-[#2F2B28] dark:text-[#EDE8E1]">
                      2. Google Sheets &amp; Excel Tracker (.csv)
                    </div>
                    <div className="text-xs text-[#8A8279] dark:text-[#9A9187]">
                      Horizontal 7-day layout with completion totals
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onExportCsv();
                      setDownloadedItem('Downloaded weekly-todo-tracker.csv to your device!');
                      setImportError(null);
                    }}
                    className="bg-[#238854] hover:bg-[#1C6F44] text-white px-4 py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Export Sheet</span>
                  </button>
                </div>

                <div className="bg-white dark:bg-[#231F1C] border border-[#E8E2D8] dark:border-[#38332E] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-[#2F2B28] dark:text-[#EDE8E1] flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-[#5A524A] dark:text-[#A8A199]" />
                      <span>3. Full Data Backup &amp; Restore (.json)</span>
                    </div>
                    <div className="text-xs text-[#8A8279] dark:text-[#9A9187]">
                      Transfer full planner state, archives &amp; goals between devices
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {onExportJsonBackup && (
                      <button
                        type="button"
                        onClick={() => {
                          onExportJsonBackup();
                          setDownloadedItem('Exported JSON backup file to your device!');
                          setImportError(null);
                        }}
                        className="bg-[#4A433C] dark:bg-[#38332E] hover:bg-[#38332E] dark:hover:bg-[#453F39] text-white px-3.5 py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export Backup</span>
                      </button>
                    )}
                    {onImportJsonBackup && (
                      <>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".json,application/json"
                          className="hidden"
                          onChange={handleFileChange}
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="bg-[#FAF7F2] dark:bg-[#28231E] hover:bg-[#EFEBE4] dark:hover:bg-[#332C25] text-[#4A433C] dark:text-[#EDE8E1] border border-[#DDD5C7] dark:border-[#38332E] px-3.5 py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Restore</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="bg-white dark:bg-[#231F1C] border border-[#E8E2D8] dark:border-[#38332E] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-[#2F2B28] dark:text-[#EDE8E1] flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#5A524A] dark:text-[#A8A199]" />
                      <span>4. Markdown Daily Agenda (.md)</span>
                    </div>
                    <div className="text-xs text-[#8A8279] dark:text-[#9A9187]">
                      Clean checklist for Obsidian, Notion, GitHub issues &amp; logbooks
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleCopyStandup}
                      data-testid="copy-standup-btn"
                      aria-label="Copy plain-text standup summary to clipboard"
                      className="bg-[#FAF7F2] dark:bg-[#28231E] hover:bg-[#EFEBE4] dark:hover:bg-[#332C25] text-[#4A433C] dark:text-[#EDE8E1] border border-[#DDD5C7] dark:border-[#38332E] px-3 py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {copiedStandup ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#2D6E48] dark:text-[#74D69B]" />
                          <span>Standup Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Standup</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyMarkdown}
                      aria-label="Copy Markdown checklist to clipboard"
                      className="bg-[#FAF7F2] dark:bg-[#28231E] hover:bg-[#EFEBE4] dark:hover:bg-[#332C25] text-[#4A433C] dark:text-[#EDE8E1] border border-[#DDD5C7] dark:border-[#38332E] px-3.5 py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {copiedMarkdown ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#2D6E48] dark:text-[#74D69B]" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadMarkdown}
                      className="bg-[#564385] hover:bg-[#46356E] text-white px-4 py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Markdown</span>
                    </button>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#231F1C] border border-[#E8E2D8] dark:border-[#38332E] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-[#2F2B28] dark:text-[#EDE8E1] flex items-center gap-1.5">
                      <Printer className="w-3.5 h-3.5 text-[#5A524A] dark:text-[#A8A199]" />
                      <span>5. Print-Friendly Weekly Sheet / PDF</span>
                    </div>
                    <div className="text-xs text-[#8A8279] dark:text-[#9A9187]">
                      Ink-saving layout with navigation &amp; dialogs automatically hidden
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      setTimeout(() => window.print(), 100);
                    }}
                    className="bg-[#FAF7F2] dark:bg-[#28231E] hover:bg-[#EFEBE4] dark:hover:bg-[#332C25] text-[#4A433C] dark:text-[#EDE8E1] border border-[#DDD5C7] dark:border-[#38332E] px-4 py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print / Save PDF</span>
                  </button>
                </div>

                <div className="bg-white dark:bg-[#231F1C] border border-[#E8E2D8] dark:border-[#38332E] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-[#2F2B28] dark:text-[#EDE8E1] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#5A524A] dark:text-[#A8A199]" />
                      <span>6. Calendar Sync (.ics)</span>
                    </div>
                    <div className="text-xs text-[#8A8279] dark:text-[#9A9187]">
                      Import pending weekly tasks into Google, Apple, or Outlook Calendar
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadIcs}
                    data-testid="download-ics-btn"
                    className="bg-[#355C85] hover:bg-[#2A496A] text-white px-4 py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Export .ics</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-white dark:bg-[#231F1C] border border-[#E8E2D8] dark:border-[#38332E] rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#B07B54] dark:text-[#E28E64] uppercase tracking-wider">
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>How the Interactive Dashboard Works</span>
                </div>
                <ol className="text-xs text-[#4A433C] dark:text-[#D5CEC4] space-y-2 list-decimal list-inside leading-relaxed">
                  <li>
                    <strong>Open the file in any browser:</strong> Double-click{' '}
                    <code className="bg-[#FAF6F0] dark:bg-[#2B2622] px-1 py-0.5 rounded text-[#2F2B28] dark:text-[#EDE8E1]">my-tasks.html</code> or use the live dashboard right on this page.
                  </li>
                  <li>
                    <strong>Bookmark with one star click:</strong> Press{' '}
                    <kbd className="px-1.5 py-0.5 text-[10px] font-bold bg-[#FAF6F0] dark:bg-[#2B2622] border border-[#DCD3C6] dark:border-[#38332E] rounded text-[#2F2B28] dark:text-[#EDE8E1]">Ctrl+D</kbd> / <kbd className="px-1.5 py-0.5 text-[10px] font-bold bg-[#FAF6F0] dark:bg-[#2B2622] border border-[#DCD3C6] dark:border-[#38332E] rounded text-[#2F2B28] dark:text-[#EDE8E1]">Cmd+D</kbd> to keep it on your bookmark bar.
                  </li>
                  <li>
                    <strong>Click anything to update instantly:</strong> Check off tasks, tap any colored dot to cycle High / Med / Low priority, or tap status pills to cycle To Do / In Progress / Done.
                  </li>
                  <li>
                    <strong>Switch themes &amp; views anytime:</strong> Toggle between Terracotta, Candy Pastel, Lavender Mist, and Soft Neutral without losing a single task.
                  </li>
                </ol>
              </div>
            </div>
          )}

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-bold text-[#5A534C] dark:text-[#EDE8E1] hover:bg-[#EFEBE4] dark:hover:bg-[#28231E] transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
