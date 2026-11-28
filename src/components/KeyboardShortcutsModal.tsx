import React, { useEffect } from 'react';
import { X, Keyboard, CheckCircle2, Sparkles } from 'lucide-react';
import {
  KEYBOARD_SHORTCUTS,
  KeyboardShortcutCategory,
} from '../utils/todoLogic';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTriggerSave: () => void;
}

const SHORTCUT_CATEGORIES: KeyboardShortcutCategory[] = [
  'Saving & Editing',
  'Views & Search',
  'Navigation & Modals',
];

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
  onTriggerSave,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="keyboard-shortcuts-modal-title"
      data-testid="keyboard-shortcuts-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-[#FAF7F2] dark:bg-[#1E1B18] border border-[#E2D9CC] dark:border-[#38332E] rounded-2xl max-w-2xl w-full max-h-[92dvh] sm:max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Top Chrome Bar */}
        <div className="bg-[#EFEBE4] dark:bg-[#28231E] px-3 sm:px-5 py-3 border-b border-[#E2D9CC] dark:border-[#38332E] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-3 h-3 rounded-full bg-[#ED6A5E] shrink-0" />
            <span className="w-3 h-3 rounded-full bg-[#F4BF4F] shrink-0" />
            <span className="w-3 h-3 rounded-full bg-[#61C554] shrink-0" />
            <div className="ml-1.5 sm:ml-2 flex items-center gap-1.5 min-w-0">
              <Keyboard className="w-3.5 h-3.5 text-[#B05C37] shrink-0" />
              <h2
                id="keyboard-shortcuts-modal-title"
                className="text-xs sm:text-sm font-bold text-[#2F2B28] dark:text-[#EDE8E1] truncate"
              >
                Keyboard Shortcuts &amp; Quick Navigation
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close keyboard shortcuts modal"
            data-testid="close-shortcuts-modal-btn"
            className="text-[#7A7269] hover:text-[#2F2B28] dark:text-[#A8A199] dark:hover:text-[#EDE8E1] px-2 py-1 rounded-lg transition-colors cursor-pointer shrink-0 flex items-center gap-1 text-xs font-semibold touch-manipulation min-h-[36px]"
          >
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-bold bg-white dark:bg-[#2B2622] border border-[#D8CFC2] dark:border-[#423C35] rounded text-[#5A534C] dark:text-[#D5CFC7]">
              Esc
            </kbd>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Quick Highlight Banner */}
          <div className="bg-white dark:bg-[#231F1C] border border-[#E6DFD3] dark:border-[#38332E] rounded-xl p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#2F2B28] dark:text-[#EDE8E1]">
                <Sparkles className="w-3.5 h-3.5 text-[#C26D43] shrink-0" />
                <span>Instant Local Save &amp; Keyboard Flow</span>
              </div>
              <p className="text-[11px] sm:text-xs text-[#6E675F] dark:text-[#A8A199]">
                Press{' '}
                <kbd className="px-1.5 py-0.5 text-[10px] font-bold bg-[#F4EFE6] dark:bg-[#2D2823] border border-[#DDD4C6] dark:border-[#443E38] rounded text-[#2F2B28] dark:text-[#EDE8E1]">
                  Ctrl + Enter
                </kbd>{' '}
                (or{' '}
                <kbd className="px-1.5 py-0.5 text-[10px] font-bold bg-[#F4EFE6] dark:bg-[#2D2823] border border-[#DDD4C6] dark:border-[#443E38] rounded text-[#2F2B28] dark:text-[#EDE8E1]">
                  ⌘ + Enter
                </kbd>
                ) anytime to commit your active task or note and confirm local
                sync.
              </p>
            </div>

            <button
              type="button"
              data-testid="modal-test-save-shortcut-btn"
              onClick={() => {
                onTriggerSave();
              }}
              className="bg-[#C26D43] hover:bg-[#AD5D35] text-white text-xs font-bold px-3.5 py-2 rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 shadow-xs"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Save Now (Ctrl+Enter)</span>
            </button>
          </div>

          {/* Smart Quick-Add Syntax Guide */}
          <div className="space-y-2">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#8C7A6B] dark:text-[#B5ADA3] px-1 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-[#C26D43]" />
              <span>Smart Quick-Add Syntax</span>
            </h3>
            <div className="bg-white dark:bg-[#231F1C] border border-[#E8E2D8] dark:border-[#38332E] rounded-xl divide-y divide-[#F2ECE3] dark:divide-[#332D28]">
              <div className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#2F2B28] dark:text-[#EDE8E1]">
                    Priority Shortcuts
                  </div>
                  <div className="text-[11px] text-[#7A7269] dark:text-[#9A9187] leading-snug">
                    Set task urgency automatically on creation
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <kbd className="px-1.5 py-0.5 text-[10px] font-bold bg-[#FAF6F0] dark:bg-[#2D2823] border border-[#DCD3C6] dark:border-[#443E38] rounded text-[#9B3338] dark:text-[#FF8A8A]">
                    !high / !urgent / !p1
                  </kbd>
                  <kbd className="px-1.5 py-0.5 text-[10px] font-bold bg-[#FAF6F0] dark:bg-[#2D2823] border border-[#DCD3C6] dark:border-[#443E38] rounded text-[#8C5A14] dark:text-[#F3B755]">
                    !med / !p2
                  </kbd>
                  <kbd className="px-1.5 py-0.5 text-[10px] font-bold bg-[#FAF6F0] dark:bg-[#2D2823] border border-[#DCD3C6] dark:border-[#443E38] rounded text-[#236940] dark:text-[#74D69B]">
                    !low / !p3
                  </kbd>
                </div>
              </div>

              <div className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#2F2B28] dark:text-[#EDE8E1]">
                    Category Hashtags
                  </div>
                  <div className="text-[11px] text-[#7A7269] dark:text-[#9A9187] leading-snug">
                    Assign color-coded categories inline
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <kbd className="px-1.5 py-0.5 text-[10px] font-bold bg-[#FAF6F0] dark:bg-[#2D2823] border border-[#DCD3C6] dark:border-[#443E38] rounded text-[#9A4E28] dark:text-[#E28E64]">
                    #work
                  </kbd>
                  <kbd className="px-1.5 py-0.5 text-[10px] font-bold bg-[#FAF6F0] dark:bg-[#2D2823] border border-[#DCD3C6] dark:border-[#443E38] rounded text-[#564385] dark:text-[#C5B7E8]">
                    #personal
                  </kbd>
                  <kbd className="px-1.5 py-0.5 text-[10px] font-bold bg-[#FAF6F0] dark:bg-[#2D2823] border border-[#DCD3C6] dark:border-[#443E38] rounded text-[#2D6A46] dark:text-[#74C997]">
                    #health
                  </kbd>
                  <kbd className="px-1.5 py-0.5 text-[10px] font-bold bg-[#FAF6F0] dark:bg-[#2D2823] border border-[#DCD3C6] dark:border-[#443E38] rounded text-[#876015] dark:text-[#E8BA55]">
                    #finance
                  </kbd>
                </div>
              </div>

              <div className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#2F2B28] dark:text-[#EDE8E1]">
                    Recurrence Cadence
                  </div>
                  <div className="text-[11px] text-[#7A7269] dark:text-[#9A9187] leading-snug">
                    Auto-regenerate tasks when marked completed
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <kbd className="px-1.5 py-0.5 text-[10px] font-bold bg-[#FAF6F0] dark:bg-[#2D2823] border border-[#DCD3C6] dark:border-[#443E38] rounded text-[#2F2B28] dark:text-[#EDE8E1]">
                    @daily
                  </kbd>
                  <kbd className="px-1.5 py-0.5 text-[10px] font-bold bg-[#FAF6F0] dark:bg-[#2D2823] border border-[#DCD3C6] dark:border-[#443E38] rounded text-[#2F2B28] dark:text-[#EDE8E1]">
                    @weekly
                  </kbd>
                  <kbd className="px-1.5 py-0.5 text-[10px] font-bold bg-[#FAF6F0] dark:bg-[#2D2823] border border-[#DCD3C6] dark:border-[#443E38] rounded text-[#2F2B28] dark:text-[#EDE8E1]">
                    #monthly
                  </kbd>
                </div>
              </div>
            </div>
          </div>

          {/* Categories Grid */}
          <div className="space-y-4">
            {SHORTCUT_CATEGORIES.map((category) => {
              const items = KEYBOARD_SHORTCUTS.filter(
                (item) => item.category === category
              );
              return (
                <div key={category} className="space-y-2">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#8C7A6B] dark:text-[#B5ADA3] px-1">
                    {category}
                  </h3>
                  <div className="bg-white dark:bg-[#231F1C] border border-[#E8E2D8] dark:border-[#38332E] rounded-xl divide-y divide-[#F2ECE3] dark:divide-[#332D28]">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        data-testid={`shortcut-row-${item.id}`}
                        className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#2F2B28] dark:text-[#EDE8E1]">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-[#7A7269] dark:text-[#9A9187] leading-snug">
                            {item.description}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                          <span className="inline-flex items-center gap-1">
                            {item.keys.map((k, idx) => (
                              <React.Fragment key={k}>
                                {idx > 0 && (
                                  <span className="text-[10px] font-bold text-[#9C948B] dark:text-[#7A7269]">
                                    +
                                  </span>
                                )}
                                <kbd className="px-2 py-0.5 text-[10px] sm:text-[11px] font-bold bg-[#FAF6F0] dark:bg-[#2D2823] border border-[#DCD3C6] dark:border-[#443E38] border-b-2 rounded-md text-[#2F2B28] dark:text-[#EDE8E1] shadow-2xs tabular-nums">
                                  {k}
                                </kbd>
                              </React.Fragment>
                            ))}
                          </span>

                          {item.macKeys && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-[#8A8279] dark:text-[#9A9187]">
                              <span>or</span>
                              {item.macKeys.map((mk, idx) => (
                                <React.Fragment key={mk}>
                                  {idx > 0 && (
                                    <span className="text-[10px] font-bold text-[#9C948B] dark:text-[#7A7269]">
                                      +
                                    </span>
                                  )}
                                  <kbd className="px-1.5 py-0.5 text-[10px] font-bold bg-[#F4EFE6] dark:bg-[#2D2823] border border-[#DDD4C6] dark:border-[#443E38] rounded text-[#4A433C] dark:text-[#D5CFC7]">
                                    {mk}
                                  </kbd>
                                </React.Fragment>
                              ))}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-[#F4EFE6] dark:bg-[#25211D] px-4 sm:px-5 py-2.5 border-t border-[#E2D9CC] dark:border-[#38332E] flex items-center justify-between gap-2 shrink-0">
          <span className="text-[11px] font-semibold text-[#7A7269] dark:text-[#A8A199]">
            Tip: Press{' '}
            <kbd className="px-1.5 py-0.5 text-[10px] font-bold bg-white dark:bg-[#2D2823] border border-[#D8CFC2] dark:border-[#443E38] rounded text-[#2F2B28] dark:text-[#EDE8E1]">
              ?
            </kbd>{' '}
            anytime when not typing to toggle this guide.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-full text-xs font-bold bg-[#2F2B28] dark:bg-[#FAF7F2] hover:bg-[#433E3A] dark:hover:bg-[#EAE4DC] text-white dark:text-[#1E1B18] transition-colors cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
