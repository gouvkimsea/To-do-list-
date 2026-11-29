import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  RotateCcw,
  Check,
  CheckCheck,
  Copy,
  EyeOff,
  Search,
  X,
  GripVertical,
  ChevronDown,
  ChevronUp,
  Trash2,
  FileText,
  Archive,
  Plus,
  Repeat,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  useDroppable,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
  defaultDropAnimationSideEffects,
  DropAnimation,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
  defaultAnimateLayoutChanges,
  AnimateLayoutChanges,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import {
  CATEGORY_BADGE_STYLES,
  DailyTask,
  DayColumn,
  DetailedTask,
  Priority,
  RECURRING_CONFIG,
  RECURRING_INTERVALS,
  RecurringInterval,
  TASK_CATEGORIES,
  TaskCategory,
  TaskStatus,
  ThemeId,
  THEMES,
  ViewMode,
  calculateDayProgress,
  countCarryOverCandidates,
  countMatchingTasks,
  countTasksByCategory,
  countTasksByPriority,
  countWeekTasksByCompletion,
  cycleCategory,
  cyclePriority,
  cycleRecurringInterval,
  filterDayColumnsByCategory,
  filterDayColumnsByCompletion,
  filterDayColumnsByPriority,
  filterDayColumnsByKeyword,
  filterDetailedTasksByKeyword,
  filterTasksByCategory,
  filterTasksByCompletion,
  filterTasksByPriority,
  formatMonthYearFromDate,
  getTaskMatchDetail,
  isDayAllDone,
  sanitizeTaskText,
} from '../utils/todoLogic';
import { VoiceMicButton } from './VoiceMicButton';
import { PomodoroTimer } from './PomodoroTimer';

interface InteractiveDashboardProps {
  columns: DayColumn[];
  monthlyGoals: DetailedTask[];
  yearlyGoals: DetailedTask[];
  activeTheme: ThemeId;
  activeView: ViewMode;
  selectedDate: string;
  weekRangeLabel: string;
  searchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
  onSelectTheme: (theme: ThemeId) => void;
  onSelectView: (view: ViewMode) => void;
  onDateChange: (date: string) => void;
  onToggleDailyTask: (
    dayId: string,
    taskId: string,
    origin?: { x: number; y: number }
  ) => void;
  onCycleDailyPriority: (dayId: string, taskId: string) => void;
  onCycleDailyCategory?: (dayId: string, taskId: string) => void;
  onCycleDailyRecurring?: (dayId: string, taskId: string) => void;
  onSetDailyRecurring?: (
    dayId: string,
    taskId: string,
    interval: RecurringInterval
  ) => void;
  onUpdateDailyTaskText: (dayId: string, taskId: string, text: string) => void;
  onQuickAddDailyTask?: (
    dayId: string,
    text: string,
    category?: TaskCategory,
    recurring?: RecurringInterval,
    priority?: Priority
  ) => void;
  onUpdateDailyTaskNotes?: (dayId: string, taskId: string, notes: string) => void;
  enableTaskNotes?: boolean;
  onReorderOrMoveDailyTask?: (activeTaskId: string, overId: string) => void;
  enableDragAndDrop?: boolean;
  onResetWeek: () => void;
  showBulkActions?: boolean;
  onClearCompletedTasks?: () => void;
  onClearPendingTasks?: () => void;
  onCarryOverUnfinishedTasks?: () => void;
  onSortWeekByPriority?: () => void;
  onToggleGoalTask?: (view: 'month' | 'year', taskId: string) => void;
  onCycleGoalPriority?: (view: 'month' | 'year', taskId: string) => void;
  onCycleGoalStatus?: (view: 'month' | 'year', taskId: string) => void;
  onCycleGoalCategory?: (view: 'month' | 'year', taskId: string) => void;
  onUpdateGoalText?: (view: 'month' | 'year', taskId: string, text: string) => void;
  onAddGoalTask?: (
    view: 'month' | 'year',
    rawText: string,
    options?: { category?: TaskCategory; priority?: Priority }
  ) => void;
  onDeleteGoalTask?: (view: 'month' | 'year', taskId: string) => void;
  visibleColumnSlice?: [number, number];
  compact?: boolean;
  instancePrefix?: string;
  onQuickSave?: () => void;
  onOpenShortcutsModal?: () => void;
  archivedCount?: number;
  onArchiveCompletedTasks?: () => void;
  onArchiveSingleDailyTask?: (dayId: string, taskId: string) => void;
  onDeleteDailyTask?: (dayId: string, taskId: string) => void;
  onDuplicateDailyTask?: (dayId: string, taskId: string) => void;
  onToggleDayCompletion?: (dayId: string) => void;
  onOpenArchiveModal?: () => void;
}

export const PRIORITY_DOT_COLORS: Record<Priority, string> = {
  High: '#E68A82',
  Med: '#EFC776',
  Low: '#86C79F',
};

export const PRIORITY_PILL_STYLES: Record<
  Priority,
  { bg: string; text: string }
> = {
  High: { bg: '#F8D5D5', text: '#9B3338' },
  Med: { bg: '#FDE4B5', text: '#8C5A14' },
  Low: { bg: '#CFEDD9', text: '#236940' },
};

export const STATUS_PILL_STYLES: Record<
  TaskStatus,
  { bg: string; text: string }
> = {
  'To Do': { bg: '#DDE2E8', text: '#505B68' },
  'In Progress': { bg: '#A6C8EE', text: '#1E5083' },
  Done: { bg: '#60BA78', text: '#FFFFFF' },
};

const dropAnimationConfig: DropAnimation = {
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: '0.35',
      },
    },
  }),
  duration: 220,
  easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)',
};

const customAnimateLayoutChanges: AnimateLayoutChanges = () => false;

interface SortableDailyTaskRowProps {
  task: DailyTask;
  idx: number;
  dayId: string;
  dayName: string;
  compact: boolean;
  instancePrefix: string;
  checkboxBg: string;
  dndEnabled: boolean;
  enableTaskNotes?: boolean;
  onToggleDailyTask: (
    dayId: string,
    taskId: string,
    origin?: { x: number; y: number }
  ) => void;
  onCycleDailyPriority: (dayId: string, taskId: string) => void;
  onCycleDailyCategory?: (dayId: string, taskId: string) => void;
  onCycleDailyRecurring?: (dayId: string, taskId: string) => void;
  onSetDailyRecurring?: (
    dayId: string,
    taskId: string,
    interval: RecurringInterval
  ) => void;
  onUpdateDailyTaskText: (dayId: string, taskId: string, text: string) => void;
  onUpdateDailyTaskNotes?: (dayId: string, taskId: string, notes: string) => void;
  onArchiveSingleDailyTask?: (dayId: string, taskId: string) => void;
  onDeleteDailyTask?: (dayId: string, taskId: string) => void;
  onDuplicateDailyTask?: (dayId: string, taskId: string) => void;
  onQuickSave?: () => void;
  searchQuery?: string;
}

const SortableDailyTaskRow: React.FC<SortableDailyTaskRowProps> = React.memo(({
  task,
  idx,
  dayId,
  dayName,
  compact,
  instancePrefix,
  checkboxBg,
  dndEnabled,
  enableTaskNotes = true,
  onToggleDailyTask,
  onCycleDailyPriority,
  onCycleDailyCategory,
  onCycleDailyRecurring,
  onSetDailyRecurring,
  onUpdateDailyTaskText,
  onUpdateDailyTaskNotes,
  onArchiveSingleDailyTask,
  onDeleteDailyTask,
  onDuplicateDailyTask,
  onQuickSave,
  searchQuery,
}) => {
  const [isNotesExpanded, setIsNotesExpanded] = useState<boolean>(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useSortable({
    id: task.id,
    disabled: !dndEnabled,
    animateLayoutChanges: customAnimateLayoutChanges,
  });

  const style: React.CSSProperties = {
    transform: isDragging ? CSS.Translate.toString(transform) : undefined,
    opacity: isDragging ? 0.35 : 1,
    zIndex: isDragging ? 25 : 1,
  };

  const isBlank = task.text.trim().length === 0;
  const hasNotes = Boolean(task.notes && task.notes.trim().length > 0);
  const matchDetail = searchQuery?.trim() ? getTaskMatchDetail(task, searchQuery) : null;

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout={dndEnabled ? 'position' : false}
      layoutId={`${instancePrefix}-task-${task.id}`}
      transition={{
        type: 'spring',
        stiffness: 350,
        damping: 25,
        mass: 0.7,
      }}
      data-testid={`${instancePrefix}-task-row-${task.id}`}
      className={`rounded-md transition-colors duration-150 ${
        compact ? 'py-0.5' : 'py-0.5'
      } ${
        isDragging
          ? 'bg-[#FAF3EB] ring-1 ring-dashed ring-[#C87D55]/60 shadow-xs'
          : 'hover:bg-[#FAF7F2]/70'
      }`}
    >
      <div
        className={`flex items-center group ${
          compact ? 'gap-1' : 'gap-1'
        }`}
      >
        {/* Drag Handle */}
        {dndEnabled && (
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Drag ${dayName} task ${idx + 1}: ${
              task.text || 'Empty slot'
            } (${instancePrefix})`}
            data-testid={`drag-handle-${instancePrefix}-${task.id}`}
            title="Drag to reorder or move to another day"
            className={`${
              compact ? 'w-3 h-3.5' : 'w-3 h-4'
            } flex items-center justify-center shrink-0 text-[#C6BEB4] hover:text-[#7D7368] cursor-grab active:cursor-grabbing rounded transition-colors touch-none`}
          >
            <GripVertical
              className={`${compact ? 'w-2.5 h-2.5' : 'w-3 h-3'}`}
            />
          </button>
        )}

        {/* Checkbox */}
        <button
          type="button"
          role="checkbox"
          aria-checked={task.completed}
          aria-label={`${dayName} task ${idx + 1}: ${
            task.text || 'Empty slot'
          } (${instancePrefix})`}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const origin =
              typeof window !== 'undefined' &&
              window.innerWidth > 0 &&
              window.innerHeight > 0
                ? {
                    x: (rect.left + rect.width / 2) / window.innerWidth,
                    y: (rect.top + rect.height / 2) / window.innerHeight,
                  }
                : undefined;
            onToggleDailyTask(dayId, task.id, origin);
          }}
          className={`${
            compact ? 'w-3 h-3 rounded-[3px]' : 'w-4 h-4 rounded-[4px]'
          } flex items-center justify-center shrink-0 transition-colors cursor-pointer touch-manipulation relative after:absolute after:-inset-1.5 after:content-['']`}
          style={{
            backgroundColor: task.completed ? checkboxBg : '#FAF8F5',
            border: task.completed ? 'none' : '1.5px solid #D7D0C6',
          }}
        >
          {task.completed && (
            <Check
              className={`${
                compact ? 'w-2 h-2' : 'w-3 h-3'
              } text-white stroke-[3]`}
            />
          )}
        </button>

        {/* Priority Dot */}
        <button
          type="button"
          onClick={() => onCycleDailyPriority(dayId, task.id)}
          aria-label={`Cycle priority for ${
            task.text || `${dayName} slot ${idx + 1}`
          } (currently ${task.priority}) (${instancePrefix})`}
          title={`Priority: ${task.priority} (click to cycle)`}
          data-blank-task={isBlank ? 'true' : 'false'}
          data-priority-dot={task.priority}
          className={`${
            compact ? 'w-1.5 h-1.5' : 'w-2 h-2'
          } rounded-full shrink-0 transition-transform hover:scale-125 cursor-pointer touch-manipulation relative after:absolute after:-inset-2 after:content-['']`}
          style={{
            backgroundColor: isBlank
              ? '#E8D5B7'
              : PRIORITY_DOT_COLORS[task.priority],
          }}
        />

        {/* Task Input (Clicking task name opens collapsible notes drawer) */}
        <input
          type="text"
          value={task.text}
          placeholder="Type a task..."
          autoCapitalize="sentences"
          autoCorrect="on"
          enterKeyHint="done"
          data-task-input={`${instancePrefix}-${dayId}-${idx}`}
          data-testid={`${instancePrefix}-task-name-${task.id}`}
          aria-label={`${dayName} task ${idx + 1} description (${instancePrefix})`}
          title={
            hasNotes
              ? `Notes: ${task.notes?.slice(0, 80)}${(task.notes?.length ?? 0) > 80 ? '…' : ''} (click to open notes drawer)`
              : 'Click task name to open notes drawer'
          }
          onClick={() => {
            if (enableTaskNotes && !isNotesExpanded) {
              setIsNotesExpanded(true);
            }
          }}
          onChange={(e) => onUpdateDailyTaskText(dayId, task.id, e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              e.preventDefault();
              onQuickSave?.();
              e.currentTarget.blur();
            } else if (
              e.key === 'Enter' &&
              !e.shiftKey &&
              !e.altKey &&
              !e.ctrlKey &&
              !e.metaKey
            ) {
              e.preventDefault();
              const nextInput = document.querySelector<HTMLInputElement>(
                `[data-task-input="${instancePrefix}-${dayId}-${idx + 1}"]`
              );
              if (nextInput) {
                nextInput.focus();
              } else {
                const quickAddInput = document.querySelector<HTMLInputElement>(
                  `[data-quick-add-input="${instancePrefix}-${dayId}"]`
                );
                if (quickAddInput) {
                  quickAddInput.focus();
                } else {
                  e.currentTarget.blur();
                }
              }
            } else if (e.key === 'Escape') {
              e.preventDefault();
              if (isNotesExpanded) {
                setIsNotesExpanded(false);
              }
              e.currentTarget.blur();
            }
          }}
          className={`w-full min-w-0 bg-transparent focus:outline-none focus:bg-[#FAF6F0] rounded font-medium placeholder:text-[#C4BDB3] ${
            compact ? 'text-[9px] px-0.5' : 'text-[11px] sm:text-xs px-1'
          } ${
            task.completed
              ? 'line-through text-[#A7A097]'
              : 'text-[#3B3632]'
          }`}
        />

        {/* Small Colored Category Badge */}
        {!isBlank && (
          <button
            type="button"
            onClick={() => onCycleDailyCategory?.(dayId, task.id)}
            aria-label={`Category ${task.category} for ${task.text} (${instancePrefix}). Click to cycle.`}
            data-testid={`${instancePrefix}-category-badge-${task.id}`}
            data-category-badge={task.category}
            title={`Category: ${task.category} (click to cycle)`}
            className={`rounded font-bold tracking-tight shrink-0 leading-none border transition-transform active:scale-95 cursor-pointer touch-manipulation ${
              compact
                ? 'px-1 py-0.5 text-[7px]'
                : 'px-1.5 py-0.5 text-[8.5px]'
            } ${
              matchDetail?.matches && matchDetail.field === 'category'
                ? 'ring-2 ring-[#B86B43] shadow-xs'
                : ''
            }`}
            style={{
              backgroundColor:
                CATEGORY_BADGE_STYLES[task.category]?.bg ?? '#FCEADE',
              color: CATEGORY_BADGE_STYLES[task.category]?.text ?? '#9A4E28',
              borderColor:
                CATEGORY_BADGE_STYLES[task.category]?.border ?? '#F0CFB8',
            }}
          >
            {task.category}
          </button>
        )}

        {/* Recurrence Cadence Badge / Toggle */}
        {!isBlank && (
          <button
            type="button"
            onClick={() => onCycleDailyRecurring?.(dayId, task.id)}
            aria-label={`Recurrence cadence for ${task.text || `${dayName} task ${idx + 1}`}: ${
              task.recurring && task.recurring !== 'none'
                ? task.recurring
                : 'None (click to cycle)'
            } (${instancePrefix})`}
            data-testid={`${instancePrefix}-recurring-badge-${task.id}`}
            data-recurring-badge={task.recurring ?? 'none'}
            title={`Repeat: ${
              task.recurring && task.recurring !== 'none'
                ? RECURRING_CONFIG[task.recurring].label
                : 'No repeat (click to cycle)'
            }`}
            className={`rounded font-bold tracking-tight shrink-0 inline-flex items-center gap-0.5 border transition-all active:scale-95 cursor-pointer leading-none touch-manipulation ${
              compact
                ? 'px-1 py-0.5 text-[7px]'
                : 'px-1.5 py-0.5 text-[8.5px]'
            } ${
              task.recurring && task.recurring !== 'none'
                ? ''
                : 'opacity-40 hover:opacity-100 hover:border-[#D5C9BD] hover:bg-[#FAF8F5]'
            }`}
            style={{
              backgroundColor:
                task.recurring && task.recurring !== 'none'
                  ? RECURRING_CONFIG[task.recurring].bg
                  : '#FAF7F2',
              color:
                task.recurring && task.recurring !== 'none'
                  ? RECURRING_CONFIG[task.recurring].text
                  : '#948B81',
              borderColor:
                task.recurring && task.recurring !== 'none'
                  ? RECURRING_CONFIG[task.recurring].border
                  : '#E6DFD5',
            }}
          >
            <Repeat
              className={`${
                compact ? 'w-2 h-2' : 'w-2.5 h-2.5'
              } shrink-0 stroke-[2.2]`}
            />
            {task.recurring && task.recurring !== 'none' && (
              <span>{RECURRING_CONFIG[task.recurring].badgeLabel}</span>
            )}
          </button>
        )}

        {/* Voice-to-Text Microphone Button (full interactive boards) */}
        {!compact && (
          <VoiceMicButton
            currentText={task.text}
            onUpdateText={(newText) =>
              onUpdateDailyTaskText(dayId, task.id, newText)
            }
            ariaLabel={`Dictate ${dayName} task ${idx + 1} (${instancePrefix})`}
            accentColor={checkboxBg}
          />
        )}

        {/* Expandable Notes Button */}
        {enableTaskNotes && !compact && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsNotesExpanded((prev) => !prev);
            }}
            aria-expanded={isNotesExpanded}
            aria-label={`${
              isNotesExpanded ? 'Collapse' : 'Expand'
            } notes for ${dayName} task ${idx + 1} (${instancePrefix})`}
            data-testid={`${instancePrefix}-notes-toggle-${task.id}`}
            title={
              hasNotes
                ? `Notes: ${task.notes} (click to ${
                    isNotesExpanded ? 'collapse' : 'expand'
                  })`
                : 'Expand to add task notes or context'
            }
            className={`relative w-5 h-5 rounded flex items-center justify-center shrink-0 transition-colors cursor-pointer touch-manipulation ${
              isNotesExpanded || hasNotes
                ? 'text-[#B86B43] bg-[#F6ECE3] hover:bg-[#EFE0D3]'
                : 'text-[#C2B9AF] hover:text-[#6E655F] hover:bg-[#F4EFE8]'
            }`}
          >
            <FileText className="w-3 h-3" />
            {hasNotes && !isNotesExpanded && (
              <span
                data-testid={`${instancePrefix}-notes-indicator-${task.id}`}
                className="w-1.5 h-1.5 rounded-full bg-[#C87D55] absolute -top-0.5 -right-0.5 ring-1 ring-white"
              />
            )}
          </button>
        )}

        {/* Individual Archive Button for Completed Daily Tasks */}
        {!isBlank && task.completed && !compact && onArchiveSingleDailyTask && (
          <button
            type="button"
            onClick={() => onArchiveSingleDailyTask(dayId, task.id)}
            aria-label={`Archive completed ${dayName} task "${task.text}" (${instancePrefix})`}
            data-testid={`${instancePrefix}-archive-task-${task.id}`}
            title="Move completed task to Archive"
            className="w-5 h-5 rounded flex items-center justify-center shrink-0 text-[#B8AFA6] hover:text-[#B05C37] hover:bg-[#F4EFE8] transition-colors cursor-pointer touch-manipulation"
          >
            <Archive className="w-3 h-3" />
          </button>
        )}

        {/* Individual Duplicate Button for Non-Blank Daily Tasks */}
        {!isBlank && !compact && onDuplicateDailyTask && (
          <button
            type="button"
            onClick={() => onDuplicateDailyTask(dayId, task.id)}
            aria-label={`Duplicate ${dayName} task "${task.text}" (${instancePrefix})`}
            data-testid={`${instancePrefix}-duplicate-task-${task.id}`}
            title="Duplicate task"
            className="w-5 h-5 rounded flex items-center justify-center shrink-0 text-[#C2B9AF] dark:text-[#787067] hover:text-[#355C85] dark:hover:text-[#93B4F5] hover:bg-[#E3EDF7] dark:hover:bg-[#1D263B] transition-colors cursor-pointer touch-manipulation"
          >
            <Copy className="w-3 h-3" />
          </button>
        )}

        {/* Individual Delete Button for Non-Blank Daily Tasks */}
        {!isBlank && !compact && onDeleteDailyTask && (
          <button
            type="button"
            onClick={() => onDeleteDailyTask(dayId, task.id)}
            aria-label={`Delete ${dayName} task "${task.text}" (${instancePrefix})`}
            data-testid={`${instancePrefix}-delete-task-${task.id}`}
            title="Delete task"
            className="w-5 h-5 rounded flex items-center justify-center shrink-0 text-[#C2B9AF] dark:text-[#787067] hover:text-[#9E3F38] dark:hover:text-[#FF8A8A] hover:bg-[#FDECEB] dark:hover:bg-[#381E1C] transition-colors cursor-pointer touch-manipulation"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Matched Note Snippet Preview (Shown when search keyword matches in note content) */}
      {!compact && matchDetail?.matches && matchDetail.field === 'notes' && matchDetail.snippet && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsNotesExpanded(true);
          }}
          data-testid={`${instancePrefix}-matched-note-${task.id}`}
          title="Search matched inside note. Click to view full note."
          className="mt-1 mx-1 px-2 py-0.5 rounded text-[10px] bg-[#FAF0E6] border border-[#ECD9C5] text-[#9A5128] flex items-center gap-1.5 cursor-pointer hover:bg-[#F5E5D5] text-left transition-colors group"
        >
          <FileText className="w-2.5 h-2.5 shrink-0 text-[#B86B43]" />
          <span className="font-bold text-[9px] uppercase tracking-wider text-[#A85B33] shrink-0">
            Note:
          </span>
          <span className="truncate italic font-medium group-hover:text-[#6D2E14]">
            {matchDetail.snippet}
          </span>
        </button>
      )}

      {/* Collapsible 'Notes' Drawer (opens on task name click or button toggle) */}
      <AnimatePresence initial={false}>
        {enableTaskNotes && !compact && isNotesExpanded && (
          <motion.div
            key={`notes-drawer-${task.id}`}
            id={`${instancePrefix}-notes-drawer-${task.id}`}
            data-testid={`${instancePrefix}-notes-drawer-${task.id}`}
            role="region"
            aria-label={`Notes for ${task.text || 'task'}`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div
              data-notes-drawer="true"
              data-testid={`${instancePrefix}-notes-panel-${task.id}`}
              className="mt-1.5 p-2.5 rounded-lg bg-[#FAF7F2] border border-[#E6DFD3] shadow-xs space-y-2"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between gap-2 border-b border-[#ECE5DA] pb-1.5">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#7A6B5D]">
                  <FileText className="w-3 h-3 text-[#B86B43]" />
                  <span>Task Notes</span>
                  {hasNotes && (
                    <span className="text-[9px] font-semibold text-[#9C9288] normal-case tracking-normal">
                      · {task.notes?.trim().split(/\s+/).filter(Boolean).length || 0} words
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {hasNotes && (
                    <button
                      type="button"
                      onClick={() => onUpdateDailyTaskNotes?.(dayId, task.id, '')}
                      data-testid={`${instancePrefix}-notes-clear-${task.id}`}
                      className="text-[9px] font-semibold text-[#9C9288] hover:text-[#9E3F38] px-1.5 py-0.5 rounded hover:bg-[#F3ECE1] cursor-pointer whitespace-nowrap transition-colors"
                      title="Clear notes"
                    >
                      Clear
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsNotesExpanded(false)}
                    data-testid={`${instancePrefix}-notes-close-${task.id}`}
                    aria-label={`Collapse notes for ${task.text || 'task'}`}
                    className="inline-flex items-center gap-0.5 text-[9px] font-bold text-[#6E655F] hover:text-[#2F2B28] px-1.5 py-0.5 rounded bg-white hover:bg-[#F3EFE9] border border-[#DDD6CC] cursor-pointer whitespace-nowrap transition-colors"
                    title="Collapse notes drawer (Esc)"
                  >
                    <ChevronUp className="w-3 h-3" />
                    <span>Collapse</span>
                  </button>
                </div>
              </div>

              {/* Long-form Textarea */}
              <textarea
                id={`${instancePrefix}-notes-input-${task.id}`}
                data-testid={`${instancePrefix}-notes-input-${task.id}`}
                rows={4}
                value={task.notes ?? ''}
                placeholder="Add long-form notes, context, subtasks, or links... (Auto-saved · Ctrl+Enter to save, Esc to close)"
                onChange={(e) =>
                  onUpdateDailyTaskNotes?.(dayId, task.id, e.target.value)
                }
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    onQuickSave?.();
                    setIsNotesExpanded(false);
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsNotesExpanded(false);
                  }
                }}
                className="w-full bg-white border border-[#E2DBD0] focus:border-[#C87D55] focus:ring-1 focus:ring-[#C87D55]/30 focus:outline-none rounded-md p-2 text-xs leading-relaxed text-[#3B3632] placeholder:text-[#B5ADA3] resize-y min-h-[80px]"
              />

              {/* Drawer Footer: Persistence status & Recurrence selection */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[9px] text-[#8C7A6B]">
                <div className="flex items-center gap-1.5">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#84CA9E]" />
                  <span className="font-medium text-[#7D7368]">
                    {hasNotes ? 'Auto-saved to storage' : 'Ready for notes'}
                  </span>
                  <span className="text-[#B5ADA3]">
                    · {(task.notes ?? '').length} chars
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="font-bold uppercase tracking-wider text-[#8C7A6B] flex items-center gap-1">
                    <Repeat className="w-2.5 h-2.5" />
                    <span>Repeat</span>
                  </span>
                  <div
                    role="radiogroup"
                    aria-label={`Recurrence interval for ${task.text || 'task'}`}
                    className="inline-flex items-center gap-1"
                  >
                    {RECURRING_INTERVALS.map((interval) => {
                      const isSelected = (task.recurring ?? 'none') === interval;
                      const conf = RECURRING_CONFIG[interval];
                      return (
                        <button
                          key={interval}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          data-recurring-interval={interval}
                          data-selected={isSelected ? 'true' : 'false'}
                          data-testid={`${instancePrefix}-notes-recurring-${interval}-${task.id}`}
                          onClick={() =>
                            onSetDailyRecurring
                              ? onSetDailyRecurring(dayId, task.id, interval)
                              : onCycleDailyRecurring?.(dayId, task.id)
                          }
                          className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border transition-all cursor-pointer leading-none ${
                            isSelected
                              ? 'font-bold shadow-2xs'
                              : 'opacity-70 hover:opacity-100 hover:bg-white'
                          }`}
                          style={{
                            backgroundColor: isSelected ? conf.bg : '#FAF7F2',
                            color: isSelected ? conf.text : '#736B63',
                            borderColor: isSelected ? conf.border : '#E2DBD0',
                          }}
                        >
                          {conf.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});
SortableDailyTaskRow.displayName = 'SortableDailyTaskRow';

interface DroppableDayTasksContainerProps {
  dayId: string;
  dayName: string;
  isOverAny: boolean;
  compact: boolean;
  children: React.ReactNode;
}

const DroppableDayTasksContainer: React.FC<DroppableDayTasksContainerProps> = ({
  dayId,
  dayName,
  isOverAny,
  compact,
  children,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: `day-col-${dayId}`,
  });

  return (
    <div
      ref={setNodeRef}
      data-testid={`droppable-day-${dayId}`}
      className={`flex-1 divide-y divide-[#F5F2EC] transition-all duration-200 relative min-h-[175px] ${
        compact ? 'p-1.5 space-y-0.5' : 'p-1.5 space-y-0.5'
      } ${
        isOver
          ? 'bg-[#FAF4EC] ring-2 ring-inset ring-[#C87D55]/40 shadow-inner'
          : isOverAny
          ? 'bg-[#FCFBF9]'
          : 'bg-white'
      }`}
    >
      {children}
      {isOver && (
        <div
          data-testid={`drop-indicator-${dayId}`}
          className="pointer-events-none mt-1.5 py-1 px-2 rounded-md bg-[#FAF0E3] border border-dashed border-[#C87D55]/70 text-center text-[10px] font-bold text-[#A85B33] flex items-center justify-center gap-1.5 animate-pulse"
        >
          <span>Drop into {dayName}</span>
        </div>
      )}
    </div>
  );
};

export interface DayCircularProgressProps {
  percentage: number;
  total: number;
  completed: number;
  compact?: boolean;
  accentColor?: string;
  dayName: string;
  testId?: string;
}

export const DayCircularProgress: React.FC<DayCircularProgressProps> = ({
  percentage,
  total,
  completed,
  compact = false,
  accentColor = '#2F2B28',
  dayName,
  testId,
}) => {
  const size = compact ? 18 : 22;
  const strokeWidth = compact ? 2 : 2.4;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedPercentage = Math.min(100, Math.max(0, Math.round(percentage)));
  const strokeDashoffset =
    circumference - (clampedPercentage / 100) * circumference;
  const isAllDone = total > 0 && completed === total;

  // Ring stroke color matches the currently selected theme
  const strokeColor = clampedPercentage > 0 ? accentColor : '#C4BCB1';

  return (
    <div
      role="progressbar"
      aria-valuenow={clampedPercentage}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${dayName} progress: ${clampedPercentage}% (${completed} of ${total} tasks completed)`}
      title={`${dayName}: ${clampedPercentage}% completed (${completed}/${total})`}
      data-testid={testId}
      data-percentage={clampedPercentage}
      data-theme-color={accentColor}
      className={`relative inline-flex items-center justify-center shrink-0 transition-transform hover:scale-105 select-none ${
        compact ? 'w-[18px] h-[18px]' : 'w-[22px] h-[22px]'
      }`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="transform -rotate-90 block"
      >
        {/* Background track circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill={isAllDone ? `${accentColor}20` : 'rgba(255, 255, 255, 0.55)'}
          stroke="rgba(0, 0, 0, 0.08)"
          strokeWidth={strokeWidth}
        />
        {/* Dynamic progress stroke matching selected theme */}
        {total > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-300 ease-out"
          />
        )}
      </svg>
      {/* Center label: checkmark if complete, percentage if in progress (styled with theme color) */}
      <span
        className={`absolute inset-0 flex items-center justify-center font-black leading-none tabular-nums ${
          compact ? 'text-[7px]' : 'text-[7.5px]'
        }`}
        style={{
          color: clampedPercentage > 0 ? accentColor : '#8A8279',
        }}
      >
        {isAllDone ? (
          <Check
            className={`${
              compact ? 'w-2 h-2' : 'w-2.5 h-2.5'
            } stroke-[3.5]`}
            style={{ color: accentColor }}
          />
        ) : (
          `${clampedPercentage}%`
        )}
      </span>
    </div>
  );
};

export const InteractiveDashboard: React.FC<InteractiveDashboardProps> = ({
  columns,
  monthlyGoals,
  yearlyGoals,
  activeTheme,
  activeView,
  selectedDate,
  weekRangeLabel,
  searchQuery = '',
  onSearchQueryChange,
  onSelectTheme,
  onSelectView,
  onDateChange,
  onToggleDailyTask,
  onCycleDailyPriority,
  onCycleDailyCategory,
  onCycleDailyRecurring,
  onSetDailyRecurring,
  onUpdateDailyTaskText,
  onQuickAddDailyTask,
  onUpdateDailyTaskNotes,
  enableTaskNotes = true,
  onReorderOrMoveDailyTask,
  enableDragAndDrop = false,
  onResetWeek,
  showBulkActions = false,
  onClearCompletedTasks,
  onClearPendingTasks,
  onCarryOverUnfinishedTasks,
  onSortWeekByPriority,
  onToggleGoalTask,
  onCycleGoalPriority,
  onCycleGoalStatus,
  onCycleGoalCategory,
  onUpdateGoalText,
  onAddGoalTask,
  onDeleteGoalTask,
  visibleColumnSlice,
  compact = false,
  instancePrefix = 'main',
  onQuickSave,
  archivedCount = 0,
  onArchiveCompletedTasks,
  onArchiveSingleDailyTask,
  onDeleteDailyTask,
  onDuplicateDailyTask,
  onToggleDayCompletion,
  onOpenArchiveModal,
}) => {
  const theme = THEMES[activeTheme];
  const isSearching = searchQuery.trim().length > 0;
  const [activeTagFilter, setActiveTagFilter] = useState<'All' | TaskCategory>(
    'All'
  );
  const [activePriorityFilter, setActivePriorityFilter] = useState<
    'All' | Priority
  >('All');
  const [hideCompleted, setHideCompleted] = useState<boolean>(false);
  const [mobileDayFilter, setMobileDayFilter] = useState<string | 'all'>('all');
  const [quickAddValues, setQuickAddValues] = useState<Record<string, string>>(
    {}
  );
  const [goalQuickAddValues, setGoalQuickAddValues] = useState<
    Record<'month' | 'year', string>
  >({ month: '', year: '' });
  const [quickAddCategories, setQuickAddCategories] = useState<
    Record<string, TaskCategory>
  >({});
  const [quickAddRecurring, setQuickAddRecurring] = useState<
    Record<string, RecurringInterval>
  >({});
  const [quickAddPriorities, setQuickAddPriorities] = useState<
    Record<string, Priority>
  >({});
  const [bulkMenuOpen, setBulkMenuOpen] = useState<boolean>(false);
  const bulkMenuRef = useRef<HTMLDivElement>(null);
  const carryOverInfo = useMemo(() => countCarryOverCandidates(columns), [columns]);

  const isFiltering =
    isSearching ||
    activeTagFilter !== 'All' ||
    activePriorityFilter !== 'All' ||
    hideCompleted;
  const dndActive =
    enableDragAndDrop && Boolean(onReorderOrMoveDailyTask) && !isFiltering;

  const handleCycleQuickAddCategory = (dayId: string) => {
    setQuickAddCategories((prev) => {
      const current = prev[dayId] ?? 'Work';
      return {
        ...prev,
        [dayId]: cycleCategory(current),
      };
    });
  };

  const handleCycleQuickAddPriority = (dayId: string) => {
    setQuickAddPriorities((prev) => {
      const current = prev[dayId] ?? 'Med';
      return {
        ...prev,
        [dayId]: cyclePriority(current),
      };
    });
  };

  const handleCycleQuickAddRecurring = (dayId: string) => {
    setQuickAddRecurring((prev) => {
      const current = prev[dayId] ?? 'none';
      return {
        ...prev,
        [dayId]: cycleRecurringInterval(current),
      };
    });
  };

  const handleQuickAddSubmit = (dayId: string) => {
    const rawDraft = quickAddValues[dayId] ?? '';
    const cleanText = sanitizeTaskText(rawDraft).trim();
    if (!cleanText || cleanText === '—') return;
    const selectedCategory = quickAddCategories[dayId] ?? 'Work';
    const selectedRecurring = quickAddRecurring[dayId] ?? 'none';
    const selectedPriority = quickAddPriorities[dayId] ?? 'Med';

    if (onQuickAddDailyTask) {
      onQuickAddDailyTask(
        dayId,
        cleanText,
        selectedCategory,
        selectedRecurring,
        selectedPriority
      );
    } else {
      const targetColumn = columns.find((c) => c.id === dayId);
      const firstBlank = targetColumn?.tasks.find(
        (t) => t.text.trim().length === 0 || t.text.trim() === '—'
      );
      if (firstBlank) {
        onUpdateDailyTaskText(dayId, firstBlank.id, cleanText);
      }
    }

    setQuickAddValues((prev) => ({
      ...prev,
      [dayId]: '',
    }));
  };

  useEffect(() => {
    if (!bulkMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        bulkMenuRef.current &&
        !bulkMenuRef.current.contains(e.target as Node)
      ) {
        setBulkMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setBulkMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [bulkMenuOpen]);

  const completionCounts = countWeekTasksByCompletion(columns);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 4,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const [activeDragTaskId, setActiveDragTaskId] = useState<string | null>(null);
  const [overDayId, setOverDayId] = useState<string | null>(null);

  const activeDragTask = activeDragTaskId
    ? columns
        .flatMap((c) => c.tasks)
        .find((t) => t.id === activeDragTaskId) || null
    : null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragTaskId(String(event.active.id));
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { over } = event;
    if (!over) {
      setOverDayId(null);
      return;
    }
    const overId = String(over.id);
    if (overId.startsWith('day-col-')) {
      setOverDayId(overId.replace('day-col-', ''));
    } else {
      const col = columns.find((c) => c.tasks.some((t) => t.id === overId));
      setOverDayId(col ? col.id : null);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragTaskId(null);
    setOverDayId(null);
    if (!over || !onReorderOrMoveDailyTask) return;
    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId !== overId) {
      onReorderOrMoveDailyTask(activeId, overId);
    }
  };

  const handleDragCancel = () => {
    setActiveDragTaskId(null);
    setOverDayId(null);
  };

  const matchCounts = countMatchingTasks(
    columns,
    monthlyGoals,
    yearlyGoals,
    searchQuery
  );

  const keywordFilteredColumns = isSearching
    ? filterDayColumnsByKeyword(columns, searchQuery)
    : columns;

  const categoryFilteredColumns =
    activeTagFilter !== 'All'
      ? filterDayColumnsByCategory(keywordFilteredColumns, activeTagFilter)
      : keywordFilteredColumns;

  const priorityFilteredColumns =
    activePriorityFilter !== 'All'
      ? filterDayColumnsByPriority(categoryFilteredColumns, activePriorityFilter)
      : categoryFilteredColumns;

  const filteredColumns = hideCompleted
    ? filterDayColumnsByCompletion(priorityFilteredColumns, true)
    : priorityFilteredColumns;

  const displayedColumns =
    visibleColumnSlice &&
    !isSearching &&
    activeTagFilter === 'All' &&
    activePriorityFilter === 'All' &&
    !hideCompleted
      ? filteredColumns.slice(visibleColumnSlice[0], visibleColumnSlice[1])
      : filteredColumns;

  const activeTasksForTagCounts =
    activeView === 'month'
      ? monthlyGoals
      : activeView === 'year'
      ? yearlyGoals
      : columns.flatMap((c) => c.tasks);

  const categoryCounts = countTasksByCategory(activeTasksForTagCounts);
  const priorityCounts = countTasksByPriority(activeTasksForTagCounts);
  const totalActiveTaggedTasks = Object.values(categoryCounts).reduce(
    (sum, c) => sum + c,
    0
  );

  const hasAnyActiveTasks = columns.some((col) =>
    col.tasks.some((t) => t.text.trim().length > 0)
  );

  const renderGoalView = (mode: 'month' | 'year', goals: DetailedTask[]) => {
    const { monthLabel, yearLabel } = formatMonthYearFromDate(selectedDate);
    const keywordGoals = isSearching
      ? filterDetailedTasksByKeyword(goals, searchQuery)
      : goals;
    const categoryGoals =
      activeTagFilter !== 'All'
        ? filterTasksByCategory(keywordGoals, activeTagFilter)
        : keywordGoals;
    const priorityGoals =
      activePriorityFilter !== 'All'
        ? filterTasksByPriority(categoryGoals, activePriorityFilter)
        : categoryGoals;
    const filteredGoals = hideCompleted
      ? filterTasksByCompletion(priorityGoals, true)
      : priorityGoals;

    const completedCount = goals.filter(
      (g) => g.completed && g.text.trim().length > 0
    ).length;
    const totalCount = goals.filter((g) => g.text.trim().length > 0).length;
    const pct =
      totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

    const midPoint = Math.ceil(filteredGoals.length / 2);
    const leftGoals = filteredGoals.slice(0, midPoint);
    const rightGoals = filteredGoals.slice(midPoint);

    return (
      <div className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 px-1">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#9C948B] dark:text-[#80776D] block">
              {mode === 'month' ? 'MONTHLY GOALS & TASKS' : 'YEARLY GOALS'}
            </span>
            <h4 className="text-base font-bold text-[#2F2B28] dark:text-[#EDE8E1]">
              {mode === 'month' ? monthLabel : yearLabel}
            </h4>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-20 sm:w-28 h-2 bg-[#EFECE6] dark:bg-[#2B2622] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{
                  width: `${pct}%`,
                  backgroundColor: theme.progressFill,
                }}
              />
            </div>
            <span className="text-xs font-bold text-[#5A534C] dark:text-[#B5ADA3] tabular-nums">
              {pct}% · {completedCount} of {totalCount}
            </span>
            {completedCount > 0 && onClearCompletedTasks && (
              <button
                type="button"
                onClick={onClearCompletedTasks}
                data-testid={`${instancePrefix}-${mode}-clear-done-btn`}
                className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#DFECE0] dark:bg-[#1B3023] text-[#2D6E48] dark:text-[#88D9A4] hover:opacity-85 transition-opacity cursor-pointer whitespace-nowrap"
              >
                Clear Done ({completedCount})
              </button>
            )}
          </div>
        </div>

        {filteredGoals.length === 0 ? (
          <div className="bg-white dark:bg-[#1E1B18] rounded-xl border border-[#ECE7DF] dark:border-[#38332E] p-8 text-center">
            <p className="text-xs font-semibold text-[#7A7269] dark:text-[#9E968D] mb-2">
              No {mode === 'month' ? 'monthly' : 'yearly'} tasks match{' '}
              {activeTagFilter !== 'All'
                ? `tag "${activeTagFilter}"`
                : `“${searchQuery}”`}
            </p>
            <div className="flex items-center justify-center gap-3">
              {activeTagFilter !== 'All' && (
                <button
                  type="button"
                  onClick={() => setActiveTagFilter('All')}
                  className="text-xs font-bold text-[#B86B43] hover:underline cursor-pointer"
                >
                  Show all tags
                </button>
              )}
              {isSearching && onSearchQueryChange && (
                <button
                  type="button"
                  onClick={() => onSearchQueryChange('')}
                  className="text-xs font-bold text-[#B86B43] hover:underline cursor-pointer"
                >
                  Clear search filter
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-white dark:bg-[#1E1B18] rounded-xl border border-[#ECE7DF] dark:border-[#38332E] p-2.5 sm:p-3.5">
            {[leftGoals, rightGoals].map((group, groupIdx) => (
              <div key={groupIdx} className="space-y-2">
                {group.map((goal) => (
                  <div
                    key={goal.id}
                    className="flex items-center gap-1.5 sm:gap-2 py-1.5 px-1.5 sm:px-2 rounded-lg hover:bg-[#FAF7F2] dark:hover:bg-[#28231E] transition-colors border-b border-[#F3EFE8] dark:border-[#28231E] last:border-b-0"
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={goal.completed}
                      aria-label={`Mark "${goal.text || 'goal'}" as ${
                        goal.completed ? 'incomplete' : 'complete'
                      }`}
                      onClick={() => onToggleGoalTask?.(mode, goal.id)}
                      className={`w-4 h-4 rounded-[4px] flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        goal.completed
                          ? ''
                          : 'bg-[#FAF8F5] dark:bg-[#28231E] border border-[#D5CEC4] dark:border-[#4A423A]'
                      }`}
                      style={{
                        backgroundColor: goal.completed
                          ? theme.checkboxBg
                          : undefined,
                        border: goal.completed
                          ? 'none'
                          : undefined,
                      }}
                    >
                      {goal.completed && (
                        <Check className="w-3 h-3 text-white stroke-[3]" />
                      )}
                    </button>

                    <input
                      type="text"
                      value={goal.text}
                      aria-label={`${mode} goal text`}
                      placeholder="Add a goal..."
                      onChange={(e) =>
                        onUpdateGoalText?.(mode, goal.id, e.target.value)
                      }
                      onKeyDown={(e) => {
                        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                          e.preventDefault();
                          onQuickSave?.();
                          e.currentTarget.blur();
                        } else if (e.key === 'Escape' || e.key === 'Enter') {
                          e.preventDefault();
                          e.currentTarget.blur();
                        }
                      }}
                      className={`flex-1 min-w-0 bg-transparent text-xs font-medium focus:outline-none ${
                        goal.completed
                          ? 'line-through text-[#A59E95] dark:text-[#7A7269]'
                          : 'text-[#3B3632] dark:text-[#EDE8E1]'
                      }`}
                    />

                    {/* Small Colored Category Badge Next to Goal Name */}
                    {goal.text.trim().length > 0 && (
                      <button
                        type="button"
                        onClick={() => onCycleGoalCategory?.(mode, goal.id)}
                        aria-label={`Category ${goal.category} for ${goal.text}. Click to cycle.`}
                        data-testid={`${instancePrefix}-goal-category-badge-${goal.id}`}
                        data-category-badge={goal.category}
                        title={`Category: ${goal.category} (click to cycle)`}
                        className="px-2 py-0.5 rounded text-[9px] font-bold shrink-0 border cursor-pointer transition-transform active:scale-95 leading-none"
                        style={{
                          backgroundColor:
                            CATEGORY_BADGE_STYLES[goal.category]?.bg ?? '#FCEADE',
                          color:
                            CATEGORY_BADGE_STYLES[goal.category]?.text ??
                            '#9A4E28',
                          borderColor:
                            CATEGORY_BADGE_STYLES[goal.category]?.border ??
                            '#F0CFB8',
                        }}
                      >
                        {goal.category}
                      </button>
                    )}

                    <VoiceMicButton
                      currentText={goal.text}
                      onUpdateText={(newText) =>
                        onUpdateGoalText?.(mode, goal.id, newText)
                      }
                      ariaLabel={`Dictate ${mode} goal ${goal.id} (${instancePrefix})`}
                      compact={compact}
                      accentColor={theme.checkboxBg}
                    />

                    <button
                      type="button"
                      onClick={() => onCycleGoalPriority?.(mode, goal.id)}
                      aria-label={`Priority ${goal.priority} for ${goal.text}. Click to cycle.`}
                      data-priority-pill={goal.priority}
                      className="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 cursor-pointer transition-transform active:scale-95"
                      style={{
                        backgroundColor: PRIORITY_PILL_STYLES[goal.priority].bg,
                        color: PRIORITY_PILL_STYLES[goal.priority].text,
                      }}
                    >
                      {goal.priority}
                    </button>

                    <button
                      type="button"
                      onClick={() => onCycleGoalStatus?.(mode, goal.id)}
                      aria-label={`Status ${goal.status} for ${goal.text}. Click to cycle.`}
                      data-status-pill={goal.status}
                      className="px-2 sm:px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 cursor-pointer transition-transform active:scale-95"
                      style={{
                        backgroundColor: STATUS_PILL_STYLES[goal.status].bg,
                        color: STATUS_PILL_STYLES[goal.status].text,
                      }}
                    >
                      {goal.status}
                    </button>

                    {onDeleteGoalTask && (
                      <button
                        type="button"
                        onClick={() => onDeleteGoalTask(mode, goal.id)}
                        data-testid={`${instancePrefix}-delete-goal-${goal.id}`}
                        aria-label={`Delete goal "${goal.text}"`}
                        title="Delete goal"
                        className="p-1 rounded-md text-[#B5ADA3] dark:text-[#787067] hover:text-[#9E3F38] dark:hover:text-[#FF8A8A] hover:bg-[#FDECEB] dark:hover:bg-[#381E1C] transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {onAddGoalTask && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const raw = (goalQuickAddValues[mode] || '').trim();
              if (!raw) return;
              onAddGoalTask(mode, raw, {
                category: activeTagFilter !== 'All' ? activeTagFilter : 'Personal',
              });
              setGoalQuickAddValues((prev) => ({ ...prev, [mode]: '' }));
            }}
            className="mt-3 flex items-center gap-2 bg-[#FAF8F5] dark:bg-[#231F1C] border border-[#E6DFD5] dark:border-[#38332E] rounded-xl px-3 py-2"
          >
            <input
              type="text"
              data-testid={`${instancePrefix}-${mode}-goal-quick-add-input`}
              value={goalQuickAddValues[mode] || ''}
              onChange={(e) =>
                setGoalQuickAddValues((prev) => ({
                  ...prev,
                  [mode]: e.target.value,
                }))
              }
              placeholder={`Add ${mode === 'month' ? 'monthly' : 'yearly'} goal... (supports #tag, !high)`}
              aria-label={`Add ${mode === 'month' ? 'monthly' : 'yearly'} goal`}
              className="flex-1 bg-transparent text-xs text-[#2F2B28] dark:text-[#EDE8E1] placeholder:text-[#A59E95] dark:placeholder:text-[#787067] focus:outline-none min-w-0"
            />
            <button
              type="submit"
              data-testid={`${instancePrefix}-${mode}-goal-quick-add-btn`}
              disabled={!(goalQuickAddValues[mode] || '').trim()}
              className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-[#2F2B28] dark:bg-[#FAF6F0] text-white dark:text-[#141210] disabled:opacity-40 transition-opacity cursor-pointer shrink-0"
            >
              + Add Goal
            </button>
          </form>
        )}
      </div>
    );
  };

  return (
    <div
      className={`${
        compact ? 'p-2.5 md:p-3.5' : 'p-3 sm:p-3.5 md:p-4'
      } select-none`}
    >
      {/* Top Row: Title + Built-in 25m Focus Timer + View Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 mb-2">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <h3
            className={`font-bold tracking-tight text-[#2F2B28] dark:text-[#EDE8E1] ${
              compact ? 'text-base md:text-lg' : 'text-lg sm:text-xl md:text-[22px]'
            }`}
          >
            Weekly To-Do List
          </h3>

          {!compact && (
            <PomodoroTimer instanceId={instancePrefix || 'weekly'} />
          )}
        </div>

        {/* Segmented Control: This Week | This Month | This Year */}
        <div
          className="inline-flex items-center bg-[#EFECE6] p-0.5 sm:p-1 rounded-full border border-[#E4DDD3] max-w-full overflow-x-auto"
          role="tablist"
          aria-label={`${instancePrefix} view mode`}
        >
          {(
            [
              {
                id: 'week',
                label: isSearching
                  ? `This Week (${matchCounts.weeklyMatches})`
                  : 'This Week',
              },
              {
                id: 'month',
                label: isSearching
                  ? `This Month (${matchCounts.monthlyMatches})`
                  : 'This Month',
              },
              {
                id: 'year',
                label: isSearching
                  ? `This Year (${matchCounts.yearlyMatches})`
                  : 'This Year',
              },
            ] as const
          ).map((tab) => {
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectView(tab.id)}
                className={`${
                  compact
                    ? 'px-2 sm:px-2.5 py-1 text-[10px]'
                    : 'px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs'
                } font-bold rounded-full transition-all cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  isActive
                    ? 'bg-white text-[#2F2B28] shadow-xs'
                    : 'text-[#7A7269] hover:text-[#2F2B28]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Second Row: Week range + Date input + Real-Time Search Bar + Theme selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
          <span
            className={`${
              compact ? 'text-[10px]' : 'text-xs'
            } font-semibold text-[#8A8279]`}
          >
            {weekRangeLabel}
          </span>
          <label className="relative inline-flex items-center">
            <span className="sr-only">Select week date</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              aria-label={`${instancePrefix} week date`}
              className={`bg-white border border-[#DED8CE] rounded-lg font-semibold text-[#3B3632] focus:outline-none focus:ring-2 focus:ring-[#C87D55]/40 cursor-pointer ${
                compact ? 'px-2 py-0.5 text-[10px]' : 'px-2 py-0.5 text-xs'
              }`}
            />
          </label>

          {/* Real-Time Task Search Bar */}
          {onSearchQueryChange && !compact && (
            <div className="relative flex items-center w-full sm:w-auto" role="search">
              <Search
                className="w-3.5 h-3.5 text-[#8A8279] absolute left-2.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                data-shortcut-search={instancePrefix}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    if (searchQuery.trim().length > 0) {
                      onSearchQueryChange('');
                    } else {
                      e.currentTarget.blur();
                    }
                  } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    onQuickSave?.();
                    e.currentTarget.blur();
                  }
                }}
                placeholder="Search tasks, tags, notes... (/)"
                aria-label={`Search tasks (${instancePrefix})`}
                className="bg-white border border-[#DED8CE] focus:border-[#C87D55] focus:ring-2 focus:ring-[#C87D55]/25 rounded-lg pl-7 pr-16 py-0.5 text-xs font-medium text-[#2F2B28] placeholder:text-[#9C948B] w-full sm:w-68 transition-all focus:outline-none"
              />
              {isSearching ? (
                <div className="absolute right-1.5 flex items-center gap-1">
                  <span
                    data-testid={`${instancePrefix}-search-count-pill`}
                    className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-[#FAF0E6] text-[#A85B33] tabular-nums"
                  >
                    {matchCounts.totalMatches}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSearchQueryChange('')}
                    aria-label={`Clear task search (${instancePrefix})`}
                    data-testid={`${instancePrefix}-clear-search-btn`}
                    className="text-[#8A8279] hover:text-[#2F2B28] p-0.5 rounded-full cursor-pointer hover:bg-[#F3EFE9]"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <span className="absolute right-2 text-[9px] font-semibold text-[#A89F93] border border-[#E0D8CD] px-1 py-0.2 rounded bg-[#F8F5EE] select-none pointer-events-none">
                  /
                </span>
              )}
            </div>
          )}
        </div>

        {/* 4 Color Theme Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="text-[10px] font-bold tracking-wider uppercase text-[#9A9288] mr-0.5">
            THEME
          </span>
          {(Object.keys(THEMES) as ThemeId[]).map((themeKey) => {
            const t = THEMES[themeKey];
            const isSelected = activeTheme === themeKey;
            return (
              <button
                key={themeKey}
                type="button"
                onClick={() => onSelectTheme(themeKey)}
                aria-label={`Select ${t.name} color theme (${instancePrefix})`}
                title={t.name}
                className={`grid grid-cols-2 gap-0.5 p-1 rounded-lg bg-[#EFECE6] transition-all cursor-pointer ${
                  compact ? 'w-6 h-5' : 'w-7 h-5.5'
                } ${
                  isSelected
                    ? 'ring-2 ring-[#7C736A] bg-white shadow-xs scale-105'
                    : 'opacity-80 hover:opacity-100'
                }`}
              >
                <span
                  className="rounded-tl-[3px] w-full h-full block"
                  style={{ backgroundColor: t.quadrantColors[0] }}
                />
                <span
                  className="rounded-tr-[3px] w-full h-full block"
                  style={{ backgroundColor: t.quadrantColors[1] }}
                />
                <span
                  className="rounded-bl-[3px] w-full h-full block"
                  style={{ backgroundColor: t.quadrantColors[2] }}
                />
                <span
                  className="rounded-br-[3px] w-full h-full block"
                  style={{ backgroundColor: t.quadrantColors[3] }}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Third Row: Micro instructions / Active search status + Reset button */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        {isSearching ? (
          <p
            data-testid={`${instancePrefix}-search-summary`}
            className={`${
              compact ? 'text-[9px]' : 'text-[11px]'
            } font-semibold text-[#8C623E]`}
          >
            Showing {matchCounts.weeklyMatches} daily ·{' '}
            {matchCounts.monthlyMatches} monthly · {matchCounts.yearlyMatches}{' '}
            yearly matches for &ldquo;{searchQuery.trim()}&rdquo;
          </p>
        ) : (
          <p className={`${compact ? 'text-[9px]' : 'text-[11px]'} text-[#9C948B]`}>
            {dndActive && enableTaskNotes
              ? 'Drag grip to reorder/move · tap box to complete · dot sets priority · note icon adds context'
              : dndActive
              ? 'Drag grip to reorder or move across days · tap box to complete · dot sets priority · mic dictates'
              : compact
              ? 'Tap the box to complete · the dot sets priority · the pill sets status'
              : 'Tap the box to complete · the dot sets priority · the pill sets status · mic dictates'}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {!compact && onArchiveCompletedTasks && completionCounts.completedCount > 0 && (
            <button
              type="button"
              onClick={onArchiveCompletedTasks}
              data-testid={`${instancePrefix}-archive-completed-btn`}
              title="Move all completed tasks to Archive to declutter the daily view"
              className="inline-flex items-center gap-1.5 bg-[#F5DFD0] hover:bg-[#EED2BF] border border-[#E5C5AF] rounded-full px-3 py-1 text-[11px] font-bold text-[#9A4E28] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Archive className="w-3 h-3" />
              <span>Archive Completed ({completionCounts.completedCount})</span>
            </button>
          )}

          {!compact && onOpenArchiveModal && (
            <button
              type="button"
              onClick={onOpenArchiveModal}
              data-testid={`${instancePrefix}-open-archive-btn`}
              title="Open Completed Task Archive (Press A)"
              className="inline-flex items-center gap-1.5 bg-white hover:bg-[#F3EFE9] border border-[#E0D9CE] rounded-full px-3 py-1 text-[11px] font-semibold text-[#5A534C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Archive className="w-3 h-3 text-[#B86741]" />
              <span>Archive ({archivedCount})</span>
            </button>
          )}

          {showBulkActions && (onClearCompletedTasks || onClearPendingTasks || onArchiveCompletedTasks || onCarryOverUnfinishedTasks || onSortWeekByPriority) && (
            <div ref={bulkMenuRef} className="relative">
              <button
                type="button"
                data-testid={`${instancePrefix}-bulk-actions-btn`}
                aria-haspopup="menu"
                aria-expanded={bulkMenuOpen}
                onClick={() => setBulkMenuOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 bg-white hover:bg-[#F3EFE9] border border-[#E0D9CE] rounded-full font-semibold text-[#5A534C] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  compact ? 'px-2.5 py-0.5 text-[9px]' : 'px-3 py-1 text-[11px]'
                }`}
              >
                <Trash2 className="w-3 h-3 text-[#B86741]" />
                <span>Bulk Actions</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${
                    bulkMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {bulkMenuOpen && (
                <div
                  role="menu"
                  aria-label={`Bulk Actions (${instancePrefix})`}
                  data-testid={`${instancePrefix}-bulk-actions-menu`}
                  className="absolute right-0 mt-1.5 w-64 max-w-[calc(100vw-2rem)] bg-[#FDFBF7] border border-[#E5DEC9] rounded-xl shadow-[0_14px_32px_-8px_rgba(47,43,40,0.18)] py-1.5 z-40"
                >
                  {onCarryOverUnfinishedTasks && (
                    <button
                      type="button"
                      role="menuitem"
                      data-testid={`${instancePrefix}-carry-over-btn`}
                      disabled={carryOverInfo.count === 0}
                      onClick={() => {
                        onCarryOverUnfinishedTasks();
                        setBulkMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-semibold text-[#3B3530] hover:bg-[#F4EFE6] disabled:opacity-45 disabled:pointer-events-none flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <span>
                        {carryOverInfo.targetDayName
                          ? `Carry over unfinished to ${carryOverInfo.targetDayName}`
                          : 'Carry over unfinished to Today'}
                      </span>
                      <span className="text-[10px] font-bold bg-[#E3EDF7] text-[#355C85] px-2 py-0.5 rounded-full tabular-nums">
                        {carryOverInfo.count}
                      </span>
                    </button>
                  )}

                  {onSortWeekByPriority && (
                    <button
                      type="button"
                      role="menuitem"
                      data-testid={`${instancePrefix}-sort-priority-btn`}
                      disabled={completionCounts.completedCount + completionCounts.pendingCount === 0}
                      onClick={() => {
                        onSortWeekByPriority();
                        setBulkMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-semibold text-[#3B3530] hover:bg-[#F4EFE6] disabled:opacity-45 disabled:pointer-events-none flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <span>Sort all days by priority</span>
                      <span className="text-[10px] font-bold bg-[#EAE4F7] text-[#564385] px-2 py-0.5 rounded-full">
                        High → Low
                      </span>
                    </button>
                  )}

                  {onArchiveCompletedTasks && (
                    <button
                      type="button"
                      role="menuitem"
                      data-testid={`${instancePrefix}-menu-archive-completed-btn`}
                      disabled={completionCounts.completedCount === 0}
                      onClick={() => {
                        onArchiveCompletedTasks();
                        setBulkMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-semibold text-[#3B3530] hover:bg-[#F4EFE6] disabled:opacity-45 disabled:pointer-events-none flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <span>Archive Completed tasks</span>
                      <span className="text-[10px] font-bold bg-[#F5DFD0] text-[#B05C37] px-2 py-0.5 rounded-full tabular-nums">
                        {completionCounts.completedCount}
                      </span>
                    </button>
                  )}

                  {onClearCompletedTasks && (
                    <button
                      type="button"
                      role="menuitem"
                      data-testid={`${instancePrefix}-clear-completed-btn`}
                      disabled={completionCounts.completedCount === 0}
                      onClick={() => {
                        onClearCompletedTasks();
                        setBulkMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-semibold text-[#3B3530] hover:bg-[#F4EFE6] disabled:opacity-45 disabled:pointer-events-none flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <span>Clear all Completed tasks</span>
                      <span className="text-[10px] font-bold bg-[#DFECE0] text-[#2D6E48] px-2 py-0.5 rounded-full tabular-nums">
                        {completionCounts.completedCount}
                      </span>
                    </button>
                  )}

                  {onClearPendingTasks && (
                    <button
                      type="button"
                      role="menuitem"
                      data-testid={`${instancePrefix}-clear-pending-btn`}
                      disabled={completionCounts.pendingCount === 0}
                      onClick={() => {
                        onClearPendingTasks();
                        setBulkMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-semibold text-[#3B3530] hover:bg-[#F4EFE6] disabled:opacity-45 disabled:pointer-events-none flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <span>Clear all Pending tasks</span>
                      <span className="text-[10px] font-bold bg-[#F5DFD0] text-[#B05C37] px-2 py-0.5 rounded-full tabular-nums">
                        {completionCounts.pendingCount}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onResetWeek}
            className={`inline-flex items-center gap-1.5 bg-white hover:bg-[#F3EFE9] border border-[#E0D9CE] rounded-full font-semibold text-[#5A534C] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              compact ? 'px-2.5 py-0.5 text-[9px]' : 'px-3 py-1 text-[11px]'
            }`}
          >
            <RotateCcw className="w-3 h-3" />
            <span>
              {hasAnyActiveTasks ? 'Reset this week' : 'Restore sample tasks'}
            </span>
          </button>
        </div>
      </div>

      {/* Interactive Color-Coded Tag Filter Bar */}
      {!compact && (
        <div
          data-testid={`${instancePrefix}-tag-filter-bar`}
          role="group"
          aria-label={`Filter tasks by tag (${instancePrefix})`}
          className="flex items-center gap-1.5 mb-2.5 overflow-x-auto no-scrollbar touch-scroll-x flex-nowrap py-0.5 sm:flex-wrap"
        >
          <span className="text-[10px] font-bold tracking-wider uppercase text-[#8A8279] mr-0.5 shrink-0">
            TAGS
          </span>
          <button
            type="button"
            onClick={() => setActiveTagFilter('All')}
            aria-pressed={activeTagFilter === 'All'}
            data-testid={`${instancePrefix}-tag-filter-All`}
            className={`px-2 py-1 rounded text-[10px] font-bold border transition-all cursor-pointer whitespace-nowrap shrink-0 leading-none tabular-nums touch-manipulation ${
              activeTagFilter === 'All'
                ? 'bg-[#2F2B28] text-white border-[#2F2B28] shadow-2xs'
                : 'bg-white text-[#5A534C] border-[#DED8CE] hover:bg-[#F3EFE9]'
            }`}
          >
            All ({totalActiveTaggedTasks})
          </button>
          {TASK_CATEGORIES.map((cat) => {
            const isSelected = activeTagFilter === cat;
            const count = categoryCounts[cat] ?? 0;
            const style = CATEGORY_BADGE_STYLES[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() =>
                  setActiveTagFilter((prev) => (prev === cat ? 'All' : cat))
                }
                aria-pressed={isSelected}
                data-testid={`${instancePrefix}-tag-filter-${cat}`}
                data-category-badge={cat}
                title={`Filter by ${cat} tag (${count} task${
                  count === 1 ? '' : 's'
                })`}
                className={`px-2 py-1 rounded text-[10px] font-bold border transition-all cursor-pointer whitespace-nowrap shrink-0 leading-none tabular-nums touch-manipulation ${
                  isSelected
                    ? 'ring-2 ring-[#2F2B28]/45 scale-105 shadow-2xs'
                    : 'opacity-85 hover:opacity-100'
                }`}
                style={{
                  backgroundColor: style.bg,
                  color: style.text,
                  borderColor: style.border,
                }}
              >
                {cat} ({count})
              </button>
            );
          })}
          <span className="text-[10px] font-bold tracking-wider uppercase text-[#8A8279] ml-1.5 mr-0.5 shrink-0 border-l border-[#DED8CE] dark:border-[#38332E] pl-2">
            PRIORITY
          </span>
          {(['High', 'Med', 'Low'] as const).map((prio) => {
            const isSelected = activePriorityFilter === prio;
            const count = priorityCounts[prio] ?? 0;
            const pStyle = PRIORITY_PILL_STYLES[prio];
            return (
              <button
                key={prio}
                type="button"
                onClick={() =>
                  setActivePriorityFilter((prev) => (prev === prio ? 'All' : prio))
                }
                aria-pressed={isSelected}
                data-testid={`${instancePrefix}-priority-filter-${prio}`}
                data-priority-pill={prio}
                title={`Filter by ${prio} priority (${count} task${
                  count === 1 ? '' : 's'
                })`}
                className={`px-2 py-1 rounded text-[10px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 leading-none tabular-nums touch-manipulation ${
                  isSelected
                    ? 'ring-2 ring-[#2F2B28]/45 scale-105 shadow-2xs'
                    : 'opacity-85 hover:opacity-100'
                }`}
                style={{
                  backgroundColor: pStyle.bg,
                  color: pStyle.text,
                }}
              >
                {prio} ({count})
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setHideCompleted((prev) => !prev)}
            aria-pressed={hideCompleted}
            data-testid={`${instancePrefix}-hide-done-toggle`}
            title="Hide completed tasks to focus on remaining work"
            className={`ml-1 px-2 py-1 rounded text-[10px] font-bold border transition-all cursor-pointer whitespace-nowrap shrink-0 leading-none inline-flex items-center gap-1 touch-manipulation ${
              hideCompleted
                ? 'bg-[#2F2B28] dark:bg-[#FAF6F0] text-white dark:text-[#141210] border-[#2F2B28] dark:border-[#FAF6F0] shadow-2xs'
                : 'bg-white dark:bg-[#231F1C] text-[#5A534C] dark:text-[#A8A199] border-[#DED8CE] dark:border-[#38332E] hover:bg-[#F3EFE9] dark:hover:bg-[#2D2823]'
            }`}
          >
            <EyeOff className="w-2.5 h-2.5 shrink-0" />
            <span>{hideCompleted ? 'Hiding Done' : 'Hide Done'}</span>
          </button>

          {(activeTagFilter !== 'All' ||
            activePriorityFilter !== 'All' ||
            hideCompleted) && (
            <button
              type="button"
              onClick={() => {
                setActiveTagFilter('All');
                setActivePriorityFilter('All');
                setHideCompleted(false);
              }}
              data-testid={`${instancePrefix}-tag-filter-reset`}
              className="text-[10px] font-semibold text-[#8A8279] hover:text-[#2F2B28] underline ml-1 cursor-pointer whitespace-nowrap shrink-0 touch-manipulation"
            >
              Show all
            </button>
          )}
        </div>
      )}

      {/* Active View Body */}
      {activeView === 'week' && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <LayoutGroup id={`${instancePrefix}-week-board`}>
            {/* Search Match Summary Banner */}
            {isSearching && !compact && (
              <div
                data-testid={`${instancePrefix}-search-results-bar`}
                className="mb-2 px-3 py-2 rounded-lg bg-[#FAF5EE] dark:bg-[#2A2420] border border-[#EADBCC] dark:border-[#443B33] flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#C87D55]" />
                  <span className="font-bold text-[#3B342F] dark:text-[#EDE8E1]">
                    Found {matchCounts.totalMatches} match{matchCounts.totalMatches === 1 ? '' : 'es'} for “{searchQuery}”
                  </span>
                  <span className="text-[11px] text-[#7A7167] dark:text-[#A7A097]">
                    (This Week: {matchCounts.weeklyMatches} · Month: {matchCounts.monthlyMatches} · Year: {matchCounts.yearlyMatches})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {matchCounts.byField && matchCounts.byField.notes > 0 && (
                    <span
                      data-testid={`${instancePrefix}-search-note-count`}
                      className="text-[10px] font-semibold bg-[#F5ECE2] dark:bg-[#3D2C24] text-[#9A5128] dark:text-[#E2A88C] px-2 py-0.5 rounded"
                    >
                      {matchCounts.byField.notes} matched in notes
                    </span>
                  )}
                  {onSearchQueryChange && (
                    <button
                      type="button"
                      onClick={() => onSearchQueryChange('')}
                      data-testid={`${instancePrefix}-search-clear-bar`}
                      className="text-xs font-bold text-[#A85B33] dark:text-[#E2A88C] hover:underline cursor-pointer"
                    >
                      Clear search
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Mobile Day Selector Ribbon (<sm viewports) */}
            {!compact && (
              <div
                className="sm:hidden mb-2.5 bg-white dark:bg-[#1E1B18] p-1.5 rounded-xl border border-[#EAE4DC] dark:border-[#38332E] shadow-2xs"
                data-testid={`${instancePrefix}-mobile-day-selector`}
              >
                <div className="flex items-center justify-between mb-1.5 px-1">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#C87D55]" />
                    <span className="text-[11px] font-bold text-[#2F2B28] dark:text-[#EDE8E1]">
                      {mobileDayFilter === 'all'
                        ? 'All 7 Days'
                        : displayedColumns.find((c) => c.id === mobileDayFilter)?.dayName ?? 'Day View'}
                    </span>
                    {mobileDayFilter !== 'all' && (
                      <span className="text-[10px] text-[#8A8279] dark:text-[#9E968D]">
                        ({displayedColumns.find((c) => c.id === mobileDayFilter)?.dateLabel})
                      </span>
                    )}
                  </div>

                  {/* Previous / Next Day Steppers */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (displayedColumns.length === 0) return;
                        if (mobileDayFilter === 'all') {
                          setMobileDayFilter(displayedColumns[0].id);
                        } else {
                          const curIdx = displayedColumns.findIndex((c) => c.id === mobileDayFilter);
                          const prevIdx = curIdx > 0 ? curIdx - 1 : displayedColumns.length - 1;
                          setMobileDayFilter(displayedColumns[prevIdx].id);
                        }
                      }}
                      aria-label="Previous day"
                      className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#FAF7F2] dark:bg-[#2B2622] text-[#5A534C] dark:text-[#D5CFC7] border border-[#E0D9CE] dark:border-[#423C35] hover:bg-[#F0EAE1] cursor-pointer touch-manipulation active:scale-95"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (displayedColumns.length === 0) return;
                        if (mobileDayFilter === 'all') {
                          setMobileDayFilter(displayedColumns[0].id);
                        } else {
                          const curIdx = displayedColumns.findIndex((c) => c.id === mobileDayFilter);
                          const nextIdx = curIdx < displayedColumns.length - 1 ? curIdx + 1 : 0;
                          setMobileDayFilter(displayedColumns[nextIdx].id);
                        }
                      }}
                      aria-label="Next day"
                      className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#FAF7F2] dark:bg-[#2B2622] text-[#5A534C] dark:text-[#D5CFC7] border border-[#E0D9CE] dark:border-[#423C35] hover:bg-[#F0EAE1] cursor-pointer touch-manipulation active:scale-95"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Day Pills Ribbon */}
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar touch-scroll-x py-0.5">
                  <button
                    type="button"
                    onClick={() => setMobileDayFilter('all')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer shrink-0 touch-manipulation ${
                      mobileDayFilter === 'all'
                        ? 'bg-[#2F2B28] text-white border-[#2F2B28] dark:bg-[#C87D55] dark:border-[#C87D55]'
                        : 'bg-[#FAF8F5] dark:bg-[#27221E] text-[#5A534C] dark:text-[#C5BFB6] border-[#E5DFD5] dark:border-[#38332E]'
                    }`}
                  >
                    All
                  </button>
                  {displayedColumns.map((col) => {
                    const isSelected = mobileDayFilter === col.id;
                    const progress = calculateDayProgress(col.tasks);
                    const isDone = progress.total > 0 && progress.completed === progress.total;
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => setMobileDayFilter(col.id)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1 touch-manipulation ${
                          isSelected
                            ? 'bg-[#2F2B28] text-white border-[#2F2B28] dark:bg-[#C87D55] dark:border-[#C87D55]'
                            : 'bg-[#FAF8F5] dark:bg-[#27221E] text-[#5A534C] dark:text-[#C5BFB6] border-[#E5DFD5] dark:border-[#38332E]'
                        }`}
                      >
                        <span>{col.dayName.slice(0, 3)}</span>
                        <span
                          className={`text-[9px] px-1 py-0.2 rounded-full font-semibold ${
                            isSelected
                              ? 'bg-white/20 text-white'
                              : isDone
                              ? 'bg-[#E3EFE3] text-[#2F6B38] dark:bg-[#203624] dark:text-[#7FD48C]'
                              : 'bg-[#EFECE6] dark:bg-[#38332E] text-[#7A7269] dark:text-[#A7A097]'
                          }`}
                        >
                          {progress.completed}/{progress.total}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div
              className={`grid ${compact ? 'gap-1.5' : 'gap-2.5'} ${
              displayedColumns.length === 4
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7'
            }`}
          >
            {/* Global Search Empty State Banner when 0 weekly matches */}
            {isSearching && matchCounts.weeklyMatches === 0 && (
              <div
                data-testid={`${instancePrefix}-search-empty-state`}
                className="col-span-full bg-white dark:bg-[#1E1B18] rounded-xl border border-[#ECE7DF] dark:border-[#38332E] p-6 text-center my-2 shadow-xs"
              >
                <div className="w-10 h-10 rounded-full bg-[#FAF3EB] dark:bg-[#3D2C24] text-[#C87D55] dark:text-[#E2A88C] flex items-center justify-center mx-auto mb-2.5">
                  <Search className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-[#2F2B28] dark:text-[#EDE8E1] mb-1">
                  No weekly tasks match "{searchQuery}"
                </h4>
                <p className="text-xs text-[#7A7269] dark:text-[#A7A097] max-w-md mx-auto mb-3">
                  {matchCounts.monthlyMatches > 0 || matchCounts.yearlyMatches > 0
                    ? `Found ${matchCounts.monthlyMatches} match in monthly goals and ${matchCounts.yearlyMatches} in yearly goals.`
                    : 'Try searching by task name, category (Work, Personal, Health, Finance, Home, Growth), or note content.'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {matchCounts.monthlyMatches > 0 && (
                    <button
                      type="button"
                      onClick={() => onSelectView('month')}
                      data-testid={`${instancePrefix}-search-switch-month`}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#FAF4EC] dark:bg-[#28231E] hover:bg-[#F3E8DB] dark:hover:bg-[#38332E] text-[#A85B33] dark:text-[#E2A88C] border border-[#ECD9C5] dark:border-[#4A423A] cursor-pointer transition-colors"
                    >
                      View Monthly Matches ({matchCounts.monthlyMatches})
                    </button>
                  )}
                  {matchCounts.yearlyMatches > 0 && (
                    <button
                      type="button"
                      onClick={() => onSelectView('year')}
                      data-testid={`${instancePrefix}-search-switch-year`}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#FAF4EC] dark:bg-[#28231E] hover:bg-[#F3E8DB] dark:hover:bg-[#38332E] text-[#A85B33] dark:text-[#E2A88C] border border-[#ECD9C5] dark:border-[#4A423A] cursor-pointer transition-colors"
                    >
                      View Yearly Matches ({matchCounts.yearlyMatches})
                    </button>
                  )}
                  {onSearchQueryChange && (
                    <button
                      type="button"
                      onClick={() => onSearchQueryChange('')}
                      data-testid={`${instancePrefix}-search-clear-empty`}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#2F2B28] dark:bg-[#FAF6F0] text-white dark:text-[#141210] hover:bg-[#433D38] dark:hover:bg-[#EAE2D6] cursor-pointer transition-colors"
                    >
                      Clear Search
                    </button>
                  )}
                </div>
              </div>
            )}

            {displayedColumns.map((col) => {
              const originalIndex = columns.findIndex((c) => c.id === col.id);
              const originalColumn =
                originalIndex >= 0 ? columns[originalIndex] : col;
              const headerColor =
                theme.dayHeaders[originalIndex >= 0 ? originalIndex : 0];
              const progress = calculateDayProgress(originalColumn.tasks);
              const dayAllDone = isDayAllDone(originalColumn.tasks);
              const isTargetColumn =
                overDayId === col.id && activeDragTask !== null;
              const isHiddenOnMobile =
                !compact &&
                mobileDayFilter !== 'all' &&
                mobileDayFilter !== col.id;

              return (
                <div
                  key={col.id}
                  className={`bg-white rounded-xl border flex flex-col overflow-visible transition-all duration-200 shadow-[0_2px_6px_rgba(0,0,0,0.02)] ${
                    isHiddenOnMobile ? 'hidden sm:flex' : 'flex'
                  } ${
                    isTargetColumn
                      ? 'border-[#C87D55] ring-2 ring-[#C87D55]/30 shadow-md scale-[1.01]'
                      : 'border-[#EAE4DC]'
                  }`}
                >
                  {/* Day Header */}
                  <div
                    data-day-header="true"
                    className={`${
                      compact ? 'px-2 py-1.5' : 'px-2.5 py-1.5'
                    } rounded-t-xl flex items-center justify-between gap-1.5 transition-colors duration-200`}
                    style={{ backgroundColor: headerColor }}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <DayCircularProgress
                        percentage={progress.percentage}
                        total={progress.total}
                        completed={progress.completed}
                        compact={compact}
                        accentColor={theme.progressFill}
                        dayName={col.dayName}
                        testId={`${instancePrefix}-day-progress-ring-${col.id}`}
                      />
                      <div className="min-w-0">
                        <div
                          className={`font-bold text-[#332C27] leading-tight truncate ${
                            compact ? 'text-[10px]' : 'text-xs sm:text-[13px]'
                          }`}
                        >
                          {col.dayName}
                        </div>
                        <div
                          className={`text-[#594E45] font-medium truncate ${
                            compact ? 'text-[8px]' : 'text-[10px]'
                          }`}
                        >
                          {col.dateLabel}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {isTargetColumn ? (
                        <span className="bg-[#B86B43] text-white font-bold rounded-full text-[8px] sm:text-[9px] px-2 py-0.5 tracking-wider uppercase shrink-0 animate-pulse">
                          MOVE HERE
                        </span>
                      ) : col.isToday ? (
                        <span
                          className={`bg-[#647F5E] text-white font-bold rounded-full tracking-wider uppercase shrink-0 ${
                            compact
                              ? 'text-[7px] px-1.5 py-0.5'
                              : 'text-[9px] px-2 py-0.5'
                          }`}
                        >
                          TODAY
                        </span>
                      ) : null}

                      {!compact && onToggleDayCompletion && progress.total > 0 && (
                        <button
                          type="button"
                          onClick={() => onToggleDayCompletion(col.id)}
                          data-testid={`${instancePrefix}-toggle-day-${col.id}`}
                          aria-label={
                            progress.completed === progress.total
                              ? `Reopen all ${col.dayName} tasks`
                              : `Mark all ${col.dayName} tasks done`
                          }
                          title={
                            progress.completed === progress.total
                              ? 'Reopen day tasks'
                              : 'Mark all day tasks done'
                          }
                          className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                            progress.completed === progress.total
                              ? 'bg-[#2D6E48] text-white hover:bg-[#235739]'
                              : 'bg-white/60 hover:bg-white text-[#3B3530]'
                          }`}
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Task Rows */}
                  <SortableContext
                    id={`sortable-${col.id}`}
                    items={col.tasks.map((t) => t.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <DroppableDayTasksContainer
                      dayId={col.id}
                      dayName={col.dayName}
                      isOverAny={Boolean(activeDragTaskId)}
                      compact={compact}
                    >
                      {col.tasks.length === 0 ? (
                        <div className="py-5 text-center text-[10px] text-[#B0A89E] italic">
                          No matching tasks
                        </div>
                      ) : (
                        col.tasks.map((task, idx) => (
                          <SortableDailyTaskRow
                            key={task.id}
                            task={task}
                            idx={idx}
                            dayId={col.id}
                            dayName={col.dayName}
                            compact={compact}
                            instancePrefix={instancePrefix}
                            checkboxBg={theme.checkboxBg}
                            dndEnabled={dndActive}
                            enableTaskNotes={enableTaskNotes}
                            onToggleDailyTask={onToggleDailyTask}
                            onCycleDailyPriority={onCycleDailyPriority}
                            onCycleDailyCategory={onCycleDailyCategory}
                            onCycleDailyRecurring={onCycleDailyRecurring}
                            onSetDailyRecurring={onSetDailyRecurring}
                            onUpdateDailyTaskText={onUpdateDailyTaskText}
                            onUpdateDailyTaskNotes={onUpdateDailyTaskNotes}
                            onArchiveSingleDailyTask={onArchiveSingleDailyTask}
                            onDeleteDailyTask={onDeleteDailyTask}
                            onDuplicateDailyTask={onDuplicateDailyTask}
                            onQuickSave={onQuickSave}
                            searchQuery={searchQuery}
                          />
                        ))
                      )}
                    </DroppableDayTasksContainer>
                  </SortableContext>

                  {/* Column Progress Bar */}
                  <div
                    className={`${
                      compact ? 'px-1.5 py-1 gap-1.5' : 'px-2.5 py-1.5 gap-2'
                    } bg-[#FCFBF9] dark:bg-[#1E1B18] border-t border-[#F2EFE9] dark:border-[#332E2A] flex items-center`}
                  >
                    <div className="flex-1 h-1.5 bg-[#EFECE6] dark:bg-[#2B2622] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-200"
                        style={{
                          width: `${progress.percentage}%`,
                          backgroundColor: theme.progressFill,
                        }}
                      />
                    </div>
                    {dayAllDone && (
                      <span
                        data-testid={`${instancePrefix}-${col.id}-all-done`}
                        className={`${
                          compact
                            ? 'text-[8px] px-1 py-0.2'
                            : 'text-[9px] px-1.5 py-0.5'
                        } font-bold text-[#2D6E48] dark:text-[#7FD48C] bg-[#CBEAD6] dark:bg-[#203624] rounded-full shrink-0`}
                      >
                        Done
                      </span>
                    )}
                    <span
                      className={`${
                        compact ? 'text-[9px]' : 'text-[10px]'
                      } font-bold text-[#8A8279] dark:text-[#A7A097] tabular-nums shrink-0`}
                    >
                      {progress.fractionLabel}
                    </span>
                  </div>

                  {/* Bottom Quick-Add Task Input Field */}
                  <div
                    data-testid={`${instancePrefix}-quick-add-row-${col.id}`}
                    className={`${
                      compact ? 'px-1.5 py-1' : 'px-2 py-1.5'
                    } rounded-b-xl bg-[#FAF7F2] dark:bg-[#1A1715] border-t border-[#ECE7DF] dark:border-[#332E2A] flex items-center gap-1`}
                  >
                    <button
                      type="button"
                      onClick={() => handleQuickAddSubmit(col.id)}
                      aria-label={`Submit quick add task to ${col.dayName}`}
                      className="p-1 -m-1 text-[#9C948B] hover:text-[#C87D55] transition-colors cursor-pointer touch-manipulation flex items-center justify-center shrink-0"
                    >
                      <Plus
                        aria-hidden="true"
                        className={`${
                          compact ? 'w-2.5 h-2.5' : 'w-3 h-3'
                        } shrink-0`}
                      />
                    </button>
                    <input
                      type="text"
                      value={quickAddValues[col.id] ?? ''}
                      placeholder={
                        compact ? 'Add task…' : 'Add task… (Enter)'
                      }
                      title="Press Enter to add. Shortcuts: !high, !med, !low, !urgent, !p1, #work, @daily"
                      autoCapitalize="sentences"
                      autoCorrect="on"
                      enterKeyHint="done"
                      aria-label={`Quick add task to ${col.dayName} (${instancePrefix})`}
                      data-testid={`${instancePrefix}-quick-add-input-${col.id}`}
                      data-quick-add-input={`${instancePrefix}-${col.id}`}
                      data-day-quick-add={col.id}
                      onChange={(e) => {
                        const val = sanitizeTaskText(e.target.value);
                        setQuickAddValues((prev) => ({
                          ...prev,
                          [col.id]: val,
                        }));
                      }}
                      onKeyDown={(e) => {
                        if (e.nativeEvent.isComposing) return;
                        if (
                          e.key === 'Enter' &&
                          !e.shiftKey &&
                          !e.altKey &&
                          !e.ctrlKey &&
                          !e.metaKey
                        ) {
                          e.preventDefault();
                          e.stopPropagation();
                          handleQuickAddSubmit(col.id);
                        } else if (
                          (e.ctrlKey || e.metaKey) &&
                          e.key === 'Enter'
                        ) {
                          e.preventDefault();
                          e.stopPropagation();
                          handleQuickAddSubmit(col.id);
                          onQuickSave?.();
                        } else if (e.key === 'Escape') {
                          e.preventDefault();
                          e.stopPropagation();
                          if ((quickAddValues[col.id] ?? '').length > 0) {
                            setQuickAddValues((prev) => ({
                              ...prev,
                              [col.id]: '',
                            }));
                          } else {
                            e.currentTarget.blur();
                          }
                        }
                      }}
                      className={`w-full min-w-0 bg-white dark:bg-[#231F1C] border border-[#E2DBD0] dark:border-[#3D3630] focus:border-[#C87D55] dark:focus:border-[#E2A88C] focus:outline-none rounded-md font-medium text-[#3B3632] dark:text-[#EDE8E1] placeholder:text-[#9C948B] dark:placeholder:text-[#7A7269] transition-colors ${
                        compact
                          ? 'text-[9px] px-1 py-0.5'
                          : 'text-[11px] sm:text-xs px-1.5 py-0.5'
                      }`}
                    />
                    {(() => {
                      const quickCat = quickAddCategories[col.id] ?? 'Work';
                      const catStyle = CATEGORY_BADGE_STYLES[quickCat];
                      return (
                        <button
                          type="button"
                          onClick={() => handleCycleQuickAddCategory(col.id)}
                          aria-label={`New ${col.dayName} task tag: ${quickCat} (${instancePrefix}). Click to cycle.`}
                          data-testid={`${instancePrefix}-quick-add-category-${col.id}`}
                          data-category-badge={quickCat}
                          title={`Tag for new task: ${quickCat} (click to cycle)`}
                          className={`rounded font-bold tracking-tight shrink-0 leading-none border transition-transform active:scale-95 cursor-pointer whitespace-nowrap ${
                            compact
                              ? 'px-1 py-0.5 text-[7px]'
                              : 'px-1.5 py-0.5 text-[8.5px]'
                          }`}
                          style={{
                            backgroundColor: catStyle.bg,
                            color: catStyle.text,
                            borderColor: catStyle.border,
                          }}
                        >
                          {quickCat}
                        </button>
                      );
                    })()}
                    {(() => {
                      const quickPri = quickAddPriorities[col.id] ?? 'Med';
                      const priStyle = PRIORITY_PILL_STYLES[quickPri];
                      return (
                        <button
                          type="button"
                          onClick={() => handleCycleQuickAddPriority(col.id)}
                          aria-label={`New ${col.dayName} priority: ${quickPri} (${instancePrefix}). Click to cycle.`}
                          data-testid={`${instancePrefix}-quick-add-priority-${col.id}`}
                          data-priority-badge={quickPri}
                          data-priority-pill={quickPri}
                          title={`Priority: ${quickPri} (click to cycle, or type !high, !med, !low)`}
                          className={`rounded font-bold tracking-tight shrink-0 leading-none border transition-transform active:scale-95 cursor-pointer whitespace-nowrap ${
                            compact
                              ? 'px-1 py-0.5 text-[7px]'
                              : 'px-1.5 py-0.5 text-[8.5px]'
                          }`}
                          style={{
                            backgroundColor: priStyle.bg,
                            color: priStyle.text,
                            borderColor:
                              quickPri === 'High'
                                ? '#ECA8A8'
                                : quickPri === 'Med'
                                ? '#F7D69B'
                                : '#A9DCBA',
                          }}
                        >
                          {quickPri}
                        </button>
                      );
                    })()}
                    {(() => {
                      const quickRec = quickAddRecurring[col.id] ?? 'none';
                      const recConf = RECURRING_CONFIG[quickRec];
                      const isRecActive = quickRec !== 'none';
                      return (
                        <button
                          type="button"
                          onClick={() => handleCycleQuickAddRecurring(col.id)}
                          aria-label={`New ${col.dayName} repeat cadence: ${recConf.label} (${instancePrefix}). Click to cycle.`}
                          data-testid={`${instancePrefix}-quick-add-recurring-${col.id}`}
                          data-recurring-badge={quickRec}
                          title={`Repeat cadence for new task: ${recConf.label} (click to cycle)`}
                          className={`rounded font-bold tracking-tight shrink-0 leading-none border transition-transform active:scale-95 cursor-pointer whitespace-nowrap inline-flex items-center gap-0.5 ${
                            compact
                              ? 'px-1 py-0.5 text-[7px]'
                              : 'px-1.5 py-0.5 text-[8.5px]'
                          } ${
                            isRecActive
                              ? ''
                              : 'opacity-50 hover:opacity-100 hover:border-[#D5C9BD] hover:bg-white'
                          }`}
                          style={{
                            backgroundColor: isRecActive ? recConf.bg : '#FAF7F2',
                            color: isRecActive ? recConf.text : '#736B63',
                            borderColor: isRecActive ? recConf.border : '#E2DBD0',
                          }}
                        >
                          <Repeat className="w-2.5 h-2.5 shrink-0 stroke-[2.2]" />
                          <span>{recConf.shortLabel}</span>
                        </button>
                      );
                    })()}
                    {(quickAddValues[col.id] ?? '').trim().length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleQuickAddSubmit(col.id)}
                        aria-label={`Submit new ${col.dayName} task (${instancePrefix})`}
                        data-testid={`${instancePrefix}-quick-add-submit-${col.id}`}
                        title="Press Enter or click to add task"
                        className={`${
                          compact
                            ? 'px-1 py-0.5 text-[8px]'
                            : 'px-1.5 py-0.5 text-[9.5px]'
                        } font-bold text-white rounded transition-transform active:scale-95 cursor-pointer shrink-0 leading-none`}
                        style={{ backgroundColor: theme.checkboxBg }}
                      >
                        ↵
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </LayoutGroup>

        <DragOverlay dropAnimation={dropAnimationConfig}>
            {activeDragTask ? (
              <motion.div
                initial={{ scale: 1, rotate: 0 }}
                animate={{ scale: 1.04, rotate: 1.2 }}
                exit={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                className="bg-white border-2 border-[#C87D55] rounded-xl px-3 py-2 shadow-[0_16px_36px_-6px_rgba(47,43,40,0.22)] flex items-center gap-2.5 text-xs font-semibold text-[#2F2B28] cursor-grabbing pointer-events-none"
              >
                <GripVertical className="w-3.5 h-3.5 text-[#C87D55] shrink-0" />
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{
                    backgroundColor:
                      PRIORITY_DOT_COLORS[activeDragTask.priority],
                  }}
                />
                <span className="truncate max-w-[200px] text-[#2F2B28]">
                  {activeDragTask.text || 'Empty task slot'}
                </span>
                {activeDragTask.text.trim().length > 0 && (
                  <span
                    data-category-badge={activeDragTask.category}
                    className="px-1.5 py-0.5 rounded text-[9px] font-bold border leading-none shrink-0"
                    style={{
                      backgroundColor:
                        CATEGORY_BADGE_STYLES[activeDragTask.category]?.bg ??
                        '#FCEADE',
                      color:
                        CATEGORY_BADGE_STYLES[activeDragTask.category]?.text ??
                        '#9A4E28',
                      borderColor:
                        CATEGORY_BADGE_STYLES[activeDragTask.category]
                          ?.border ?? '#F0CFB8',
                    }}
                  >
                    {activeDragTask.category}
                  </span>
                )}
              </motion.div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      {activeView === 'month' && renderGoalView('month', monthlyGoals)}
      {activeView === 'year' && renderGoalView('year', yearlyGoals)}
    </div>
  );
};
