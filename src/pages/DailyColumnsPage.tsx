import React, { useState } from 'react';
import { SectionHeader } from '../components/SectionHeader';
import { BrowserFrame } from '../components/BrowserFrame';
import { InteractiveDashboard } from '../components/InteractiveDashboard';
import { SharedDashboardPageProps } from './types';

export const DailyColumnsPage: React.FC<SharedDashboardPageProps> = ({
  columns,
  monthlyGoals,
  yearlyGoals,
  activeTheme,
  selectedDate,
  weekRangeLabel,
  searchQuery,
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
  onReorderOrMoveDailyTask,
  onResetWeek,
  onClearCompletedTasks,
  onClearPendingTasks,
  onCarryOverUnfinishedTasks,
  onSortWeekByPriority,
  archivedCount,
  onArchiveCompletedTasks,
  onArchiveSingleDailyTask,
  onDeleteDailyTask,
  onDuplicateDailyTask,
  onToggleDayCompletion,
  onOpenArchiveModal,
  onQuickSave,
  onOpenShortcutsModal,
}) => {
  const [showAllDays, setShowAllDays] = useState<boolean>(false);

  return (
    <section
      id="daily-columns"
      className="radial-stage-bg full-screen-hero w-full flex-1 min-h-[calc(100dvh-var(--navbar-height,57px))] flex flex-col px-1.5 sm:px-3 py-1.5 sm:py-2 box-border"
    >
      <div className="w-full flex-1 flex flex-col min-h-0">
        <BrowserFrame
          urlText="plenty of room to type · drag to reorder · expand tasks for notes"
          className="w-full"
          defaultFullscreen
          chromeRightSlot={
            <button
              type="button"
              onClick={() => setShowAllDays((prev) => !prev)}
              className="text-[10px] sm:text-[11px] font-bold text-[#7A624D] dark:text-[#D5CEC4] hover:text-[#2F2B28] dark:hover:text-[#EDE8E1] bg-[#FAF7F2] dark:bg-[#28231E] hover:bg-white dark:hover:bg-[#332C25] border border-[#E2D9CC] dark:border-[#38332E] rounded-full px-2.5 py-0.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              {showAllDays ? '4-Day Close-Up' : 'All 7 Days'}
            </button>
          }
        >
          <div className="pt-2.5 sm:pt-3 px-3 sm:px-4">
            <SectionHeader
              eyebrow="REALLY READABLE DAILY COLUMNS"
              italicSubtitle="each day is"
              title="SPACIOUS & CLEAR"
            />
          </div>

          <InteractiveDashboard
            columns={columns}
            monthlyGoals={monthlyGoals}
            yearlyGoals={yearlyGoals}
            activeTheme={activeTheme}
            activeView="week"
            selectedDate={selectedDate}
            weekRangeLabel={weekRangeLabel}
            searchQuery={searchQuery}
            onSearchQueryChange={onSearchQueryChange}
            onSelectTheme={onSelectTheme}
            onSelectView={onSelectView}
            onDateChange={onDateChange}
            onToggleDailyTask={onToggleDailyTask}
            onCycleDailyPriority={onCycleDailyPriority}
            onCycleDailyCategory={onCycleDailyCategory}
            onCycleDailyRecurring={onCycleDailyRecurring}
            onSetDailyRecurring={onSetDailyRecurring}
            onUpdateDailyTaskText={onUpdateDailyTaskText}
            onQuickAddDailyTask={onQuickAddDailyTask}
            onUpdateDailyTaskNotes={onUpdateDailyTaskNotes}
            enableTaskNotes
            onReorderOrMoveDailyTask={onReorderOrMoveDailyTask}
            enableDragAndDrop
            onResetWeek={onResetWeek}
            showBulkActions
            onClearCompletedTasks={onClearCompletedTasks}
            onClearPendingTasks={onClearPendingTasks}
            onCarryOverUnfinishedTasks={onCarryOverUnfinishedTasks}
            onSortWeekByPriority={onSortWeekByPriority}
            archivedCount={archivedCount}
            onArchiveCompletedTasks={onArchiveCompletedTasks}
            onArchiveSingleDailyTask={onArchiveSingleDailyTask}
            onDeleteDailyTask={onDeleteDailyTask}
            onDuplicateDailyTask={onDuplicateDailyTask}
            onToggleDayCompletion={onToggleDayCompletion}
            onOpenArchiveModal={onOpenArchiveModal}
            visibleColumnSlice={showAllDays ? undefined : [3, 7]}
            instancePrefix="spacious"
            onQuickSave={onQuickSave}
            onOpenShortcutsModal={onOpenShortcutsModal}
          />

          <div className="px-3 sm:px-4 pb-3 pt-2 border-t border-[#ECE7DF] dark:border-[#38332E] text-center space-y-1.5">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              <span className="bg-[#F5DFD0] dark:bg-[#3D2C24] text-[#B05C37] dark:text-[#E2A88C] font-bold text-xs px-4 py-1 rounded-full whitespace-nowrap">
                Easy to read
              </span>
              <span className="bg-[#DFECE0] dark:bg-[#243628] text-[#3F6F4A] dark:text-[#7FD48C] font-bold text-xs px-4 py-1 rounded-full whitespace-nowrap">
                Quick to click
              </span>
              <span className="bg-[#E6E2F3] dark:bg-[#2F283D] text-[#5D508C] dark:text-[#B7A4E8] font-bold text-xs px-4 py-1 rounded-full whitespace-nowrap">
                Fits your flow
              </span>
            </div>
            <p className="text-xs font-semibold text-[#8A8279] dark:text-[#9E968D]">
              No cramped cells or tiny text — drag tasks within a day or across
              days of the week
            </p>
          </div>
        </BrowserFrame>
      </div>
    </section>
  );
};
