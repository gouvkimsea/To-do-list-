import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const cssPath = path.resolve(process.cwd(), 'src/index.css');
const cssContent = fs.readFileSync(cssPath, 'utf8');

test('index.css defines dark mode CSS variables for charts and rings', () => {
  assert.ok(cssContent.includes('html.dark {'), 'html.dark root block must exist');
  assert.ok(cssContent.includes('--chart-grid-stroke: #2C2722;'), 'dark grid stroke must be defined');
  assert.ok(cssContent.includes('--chart-axis-stroke: #3A342E;'), 'dark axis stroke must be defined');
  assert.ok(cssContent.includes('--chart-tick-primary: #D8CFC4;'), 'dark tick primary must be defined');
  assert.ok(cssContent.includes('--chart-tooltip-bg: #1E1B18;'), 'dark tooltip bg must be defined');
  assert.ok(cssContent.includes('--donut-track-stroke: #2E2924;'), 'dark donut track stroke must be defined');
  assert.ok(cssContent.includes('--donut-progress-stroke: #E28E64;'), 'dark donut progress stroke must be defined');
});

test('index.css adapts surfaces for dark mode without bright light-mode white', () => {
  assert.ok(cssContent.includes('html.dark .bg-white'), 'bg-white dark override must exist');
  assert.ok(cssContent.includes('html.dark .bg-white\\/70'), 'bg-white/70 dark override must exist');
  assert.ok(cssContent.includes('html.dark .bg-\\[\\#FAF8F5\\]'), 'bg-[#FAF8F5] dark override must exist');
  assert.ok(cssContent.includes('html.dark .bg-\\[\\#FAF7F2\\]'), 'bg-[#FAF7F2] dark override must exist');
  assert.ok(cssContent.includes('html.dark .bg-\\[\\#FAF6F0\\]'), 'bg-[#FAF6F0] dark override must exist');
  assert.ok(cssContent.includes('html.dark .bg-\\[\\#EFEBE4\\]'), 'bg-[#EFEBE4] dark override must exist');
  assert.ok(cssContent.includes('html.dark .bg-\\[\\#EFECE6\\]'), 'bg-[#EFECE6] dark override must exist');
});

test('index.css inverts solid primary dark buttons in light mode to warm ivory in dark mode', () => {
  assert.ok(cssContent.includes('html.dark .bg-\\[\\#2F2B28\\]'), 'solid dark button override must exist');
  assert.ok(cssContent.includes('background-color: #FAF6F0 !important;'), 'dark button must invert to warm ivory');
  assert.ok(cssContent.includes('color: #141210 !important;'), 'inverted button text must be dark obsidian');
});

test('index.css styles unchecked checkboxes and blank priority dots appropriately for dark mode', () => {
  assert.ok(
    cssContent.includes('html.dark [role="checkbox"][aria-checked="false"]'),
    'unchecked checkbox dark styling must be defined'
  );
  assert.ok(
    cssContent.includes('html.dark [data-demo-checkbox="false"]'),
    'demo unchecked checkbox dark styling must be defined'
  );
  assert.ok(
    cssContent.includes('html.dark [data-blank-task="true"]'),
    'blank priority dot dark styling must be defined'
  );
});

test('index.css styles all 6 task categories in dark mode with cohesive tones', () => {
  const categories = ['Work', 'Personal', 'Health', 'Finance', 'Home', 'Growth'];
  for (const cat of categories) {
    assert.ok(
      cssContent.includes(`html.dark [data-category-badge="${cat}"]`),
      `Category badge ${cat} must have dark mode rules`
    );
  }
});

test('index.css styles all priority and status pills in dark mode', () => {
  const priorities = ['High', 'Med', 'Low'];
  for (const p of priorities) {
    assert.ok(
      cssContent.includes(`html.dark [data-priority-pill="${p}"]`),
      `Priority pill ${p} must have dark mode rules`
    );
  }

  const statuses = ['To Do', 'In Progress', 'Done'];
  for (const s of statuses) {
    assert.ok(
      cssContent.includes(`html.dark [data-status-pill="${s}"]`),
      `Status pill "${s}" must have dark mode rules`
    );
  }
});

test('index.css styles recurring interval badges and buttons for dark mode', () => {
  const intervals = ['daily', 'weekly', 'monthly', 'none'];
  for (const interval of intervals) {
    assert.ok(
      cssContent.includes(`[data-recurring-badge="${interval}"]`),
      `Recurring badge ${interval} must have dark mode rules`
    );
    assert.ok(
      cssContent.includes(`[data-recurring-interval="${interval}"]`),
      `Recurring interval button ${interval} must have dark mode rules`
    );
  }
});

test('index.css styles task notes collapsible drawer and textareas for dark mode', () => {
  assert.ok(
    cssContent.includes('html.dark [data-notes-drawer="true"]'),
    'Task notes drawer must have dedicated dark mode surface styling'
  );
  assert.ok(
    cssContent.includes('html.dark [data-notes-drawer="true"] textarea'),
    'Task notes textarea must have dedicated dark mode styling'
  );
});

test('index.css styles kbd, code, and spreadsheet pills for dark mode', () => {
  assert.ok(cssContent.includes('html.dark kbd'), 'kbd elements must have dark mode styling');
  assert.ok(cssContent.includes('html.dark code'), 'code elements must have dark mode styling');
  assert.ok(
    cssContent.includes('html.dark [data-spreadsheet-pill="done"]'),
    'spreadsheet done pill must have dark mode styling'
  );
  assert.ok(
    cssContent.includes('html.dark [data-spreadsheet-pill="progress"]'),
    'spreadsheet progress pill must have dark mode styling'
  );
  assert.ok(
    cssContent.includes('html.dark [data-spreadsheet-pill="high"]'),
    'spreadsheet high priority pill must have dark mode styling'
  );
});

test('index.css softens elevated card and window drop-shadows in dark mode', () => {
  assert.ok(
    cssContent.includes('html.dark .shadow-2xl'),
    'dark mode must soften deep drop shadows'
  );
  assert.ok(
    cssContent.includes('box-shadow: 0 16px 36px -8px rgba(0, 0, 0, 0.45) !important;'),
    'dark mode drop shadow must use subtle dark shadow'
  );
});

test('index.css defines centralized semantic color tokens for both Light Mode (:root) and Dark Mode (html.dark)', () => {
  const semanticTokens = [
    '--color-bg-canvas',
    '--color-bg-surface-primary',
    '--color-bg-surface-secondary',
    '--color-bg-surface-tertiary',
    '--color-bg-surface-elevated',
    '--color-text-primary',
    '--color-text-secondary',
    '--color-text-muted',
    '--color-border-subtle',
    '--color-border-default',
    '--color-btn-primary-bg',
    '--color-btn-primary-text',
    '--color-accent-terracotta',
    '--color-status-success-bg',
    '--color-status-warning-bg',
    '--color-status-error-bg',
    '--color-status-info-bg',
    '--color-scrollbar-track',
    '--color-scrollbar-thumb',
    '--shadow-card',
  ];

  for (const token of semanticTokens) {
    assert.ok(
      cssContent.includes(`${token}:`),
      `Semantic token ${token} must be defined in theme variables`
    );
  }
});

test('index.css defines custom scrollbars and text selection for light and dark themes', () => {
  assert.ok(cssContent.includes('scrollbar-width: thin;'), 'thin scrollbar width must be set');
  assert.ok(cssContent.includes('*::-webkit-scrollbar'), 'webkit scrollbar must be styled');
  assert.ok(cssContent.includes('::selection'), 'light mode text selection must be defined');
  assert.ok(cssContent.includes('html.dark ::selection'), 'dark mode text selection must be defined');
});

test('index.css styles calendar date picker indicator and secondary buttons for dark mode', () => {
  assert.ok(
    cssContent.includes('html.dark input[type="date"]::-webkit-calendar-picker-indicator'),
    'date picker indicator must be inverted/styled for dark mode readability'
  );
  assert.ok(
    cssContent.includes('html.dark .bg-\\[\\#4A433C\\]'),
    'dark mode secondary button override must exist'
  );
  assert.ok(
    cssContent.includes('html.dark .bg-\\[\\#4A8B63\\]'),
    'dark mode sheets badge override must exist'
  );
});

test('ArchiveModal and DownloadModal implement cohesive dark mode styling across surfaces and lists', () => {
  const archivePath = path.resolve(process.cwd(), 'src/components/ArchiveModal.tsx');
  const archiveContent = fs.readFileSync(archivePath, 'utf8');
  assert.ok(archiveContent.includes('dark:bg-[#1E1B18]'), 'ArchiveModal must style dialog body in dark mode');
  assert.ok(archiveContent.includes('dark:bg-[#231F1C]'), 'ArchiveModal must style card items in dark mode');
  assert.ok(archiveContent.includes('dark:border-[#38332E]'), 'ArchiveModal must style borders in dark mode');
  assert.ok(archiveContent.includes('dark:text-[#EDE8E1]'), 'ArchiveModal must style text in dark mode');

  const downloadPath = path.resolve(process.cwd(), 'src/components/DownloadModal.tsx');
  const downloadContent = fs.readFileSync(downloadPath, 'utf8');
  assert.ok(downloadContent.includes('dark:bg-[#1E1B18]'), 'DownloadModal must style dialog body in dark mode');
  assert.ok(downloadContent.includes('dark:bg-[#231F1C]'), 'DownloadModal must style action cards in dark mode');
  assert.ok(downloadContent.includes('dark:text-[#EDE8E1]'), 'DownloadModal must style typography in dark mode');
});

test('PomodoroTimer implements cohesive dark mode styling across progress ring, buttons, and badges', () => {
  const pomodoroPath = path.resolve(process.cwd(), 'src/components/PomodoroTimer.tsx');
  const pomodoroContent = fs.readFileSync(pomodoroPath, 'utf8');
  assert.ok(pomodoroContent.includes('dark:bg-[#1E1B18]'), 'PomodoroTimer container must style dark surface');
  assert.ok(pomodoroContent.includes('dark:border-[#38332E]'), 'PomodoroTimer border must use dark theme token');
  assert.ok(pomodoroContent.includes('dark:text-[#EDE8E1]'), 'PomodoroTimer time display must be soft ivory');
  assert.ok(pomodoroContent.includes('dark:bg-[#28231E]'), 'PomodoroTimer mode switch pill must use dark neutral');
});

test('Application section pages implement cohesive dark mode classes across cards and footers', () => {
  const pages = [
    'src/pages/DailyColumnsPage.tsx',
    'src/pages/HowItWorksPage.tsx',
    'src/pages/MonthlyYearlyPage.tsx',
    'src/pages/SpreadsheetPage.tsx',
    'src/pages/ColorThemesPage.tsx',
  ];

  for (const pageRelPath of pages) {
    const pageContent = fs.readFileSync(path.resolve(process.cwd(), pageRelPath), 'utf8');
    assert.ok(
      pageContent.includes('dark:border-[#38332E]') || pageContent.includes('dark:text-[#9E968D]'),
      `${pageRelPath} must include dark mode token classes`
    );
  }
});

test('DownloadModal includes Markdown checklist export option with dark mode theme support', () => {
  const downloadModalPath = path.resolve(process.cwd(), 'src/components/DownloadModal.tsx');
  const downloadModalContent = fs.readFileSync(downloadModalPath, 'utf8');

  assert.ok(
    downloadModalContent.includes('4. Markdown Daily Agenda (.md)'),
    'DownloadModal must include Markdown export card title'
  );
  assert.ok(
    downloadModalContent.includes('generateMarkdownExport'),
    'DownloadModal must use generateMarkdownExport utility'
  );
  assert.ok(
    downloadModalContent.includes('Download Markdown'),
    'DownloadModal must have Download Markdown action button'
  );
  assert.ok(
    downloadModalContent.includes('weekly-tasks.md'),
    'DownloadModal must default export file name to weekly-tasks.md'
  );
});

test('WeeklyProgressTrendsChart provides accessible screen-reader summary and zero-task state', () => {
  const chartPath = path.resolve(process.cwd(), 'src/components/WeeklyProgressTrendsChart.tsx');
  const chartContent = fs.readFileSync(chartPath, 'utf8');

  assert.ok(
    chartContent.includes('role="region"'),
    'WeeklyProgressTrendsChart must declare region role for screen readers'
  );
  assert.ok(
    chartContent.includes('aria-label="4-week task completion trends chart"'),
    'WeeklyProgressTrendsChart must provide descriptive aria-label'
  );
  assert.ok(
    chartContent.includes('trendsAccessibleSummary'),
    'WeeklyProgressTrendsChart must calculate accessible text summary'
  );
  assert.ok(
    chartContent.includes('This Week: No tasks scheduled yet (0%)'),
    'WeeklyProgressTrendsChart must handle zero-task empty state cleanly'
  );
});

test('DownloadModal supports Copy Markdown to clipboard and InteractiveDashboard supports Carry Over Unfinished Tasks', () => {
  const downloadModalContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/DownloadModal.tsx'),
    'utf8'
  );
  assert.ok(
    downloadModalContent.includes('handleCopyMarkdown'),
    'DownloadModal must implement handleCopyMarkdown'
  );
  assert.ok(
    downloadModalContent.includes('Copy Markdown checklist to clipboard'),
    'DownloadModal must include accessible aria-label for Copy Markdown button'
  );

  const dashboardContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/InteractiveDashboard.tsx'),
    'utf8'
  );
  assert.ok(
    dashboardContent.includes('carry-over-btn'),
    'InteractiveDashboard bulk actions menu must include carry-over button'
  );
  assert.ok(
    dashboardContent.includes('Carry over unfinished to'),
    'InteractiveDashboard must display dynamic Carry over unfinished label'
  );
});

test('index.css defines print stylesheet and DownloadModal/InteractiveDashboard expose Print PDF and Priority Sort', () => {
  assert.ok(
    cssContent.includes('@media print'),
    'index.css must include @media print stylesheet rules'
  );
  assert.ok(
    cssContent.includes('html.dark,'),
    'index.css print rules must reset dark mode background for crisp printing'
  );

  const downloadModalContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/DownloadModal.tsx'),
    'utf8'
  );
  assert.ok(
    downloadModalContent.includes('Print / Save PDF'),
    'DownloadModal must include Print / Save PDF action'
  );

  const dashboardContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/InteractiveDashboard.tsx'),
    'utf8'
  );
  assert.ok(
    dashboardContent.includes('sort-priority-btn'),
    'InteractiveDashboard bulk actions menu must include sort-priority-btn'
  );
});

test('InteractiveDashboard supports dynamic Month/Year headings and Goal Quick-Add bar', () => {
  const dashboardContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/InteractiveDashboard.tsx'),
    'utf8'
  );
  assert.ok(
    dashboardContent.includes('formatMonthYearFromDate(selectedDate)'),
    'InteractiveDashboard must derive Month/Year headings dynamically from selectedDate'
  );
  assert.ok(
    dashboardContent.includes('goal-quick-add-input'),
    'InteractiveDashboard must render Quick-Add goal input in Month and Year views'
  );
});

test('ArchiveModal exposes Export .md button for archived tasks', () => {
  const archiveModalContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/ArchiveModal.tsx'),
    'utf8'
  );
  assert.ok(
    archiveModalContent.includes('generateArchivedMarkdownExport'),
    'ArchiveModal must use generateArchivedMarkdownExport utility'
  );
  assert.ok(
    archiveModalContent.includes('archive-export-markdown-btn'),
    'ArchiveModal must expose Export .md button'
  );
});

test('PomodoroTimer updates browser tab title and InteractiveDashboard supports deleting goals', () => {
  const pomodoroContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/PomodoroTimer.tsx'),
    'utf8'
  );
  assert.ok(
    pomodoroContent.includes('formatPomodoroDocumentTitle'),
    'PomodoroTimer must use formatPomodoroDocumentTitle for live tab countdown'
  );

  const dashboardContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/InteractiveDashboard.tsx'),
    'utf8'
  );
  assert.ok(
    dashboardContent.includes('-delete-goal-'),
    'InteractiveDashboard must render delete goal action buttons in Month/Year views'
  );
  assert.ok(
    dashboardContent.includes('-delete-task-'),
    'InteractiveDashboard must render individual daily task delete buttons'
  );
  assert.ok(
    dashboardContent.includes('-toggle-day-'),
    'InteractiveDashboard must render Mark Day Done / Reopen Day button on day headers'
  );
});

test('WeeklyProgressTrendsChart renders category breakdown pill strip with theme-aware badges', () => {
  const chartContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/WeeklyProgressTrendsChart.tsx'),
    'utf8'
  );
  assert.ok(
    chartContent.includes('buildCategoryBreakdown'),
    'WeeklyProgressTrendsChart must compute category breakdown'
  );
  assert.ok(
    chartContent.includes('trends-category-breakdown'),
    'WeeklyProgressTrendsChart must render trends-category-breakdown strip'
  );
  assert.ok(
    chartContent.includes('data-category-badge={item.category}'),
    'Category breakdown pills must use data-category-badge for dark mode CSS support'
  );
});

test('ArchiveModal exposes category filter pills and InteractiveDashboard supports duplicating daily tasks', () => {
  const archiveContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/ArchiveModal.tsx'),
    'utf8'
  );
  assert.ok(
    archiveContent.includes('archive-category-filter'),
    'ArchiveModal must render archive-category-filter pill bar'
  );

  const dashboardContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/InteractiveDashboard.tsx'),
    'utf8'
  );
  assert.ok(
    dashboardContent.includes('-duplicate-task-'),
    'InteractiveDashboard must render duplicate task button on daily task rows'
  );
  assert.ok(
    dashboardContent.includes('-priority-filter-'),
    'InteractiveDashboard must render High/Med/Low priority filter pills'
  );
  assert.ok(
    dashboardContent.includes('-hide-done-toggle'),
    'InteractiveDashboard must render Hide Done toggle pill'
  );

  const downloadContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/DownloadModal.tsx'),
    'utf8'
  );
  assert.ok(
    downloadContent.includes('copy-standup-btn'),
    'DownloadModal must expose Copy Standup Summary button'
  );

  const chartContent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/WeeklyProgressTrendsChart.tsx'),
    'utf8'
  );
  assert.ok(
    chartContent.includes('trends-priority-breakdown'),
    'WeeklyProgressTrendsChart must render trends-priority-breakdown strip'
  );
  assert.ok(
    chartContent.includes('trends-top-day-badge'),
    'WeeklyProgressTrendsChart must display Top Day productive day badge'
  );
  assert.ok(
    dashboardContent.includes('-clear-done-btn'),
    'InteractiveDashboard must expose Clear Done button in Month/Year goal views'
  );
  assert.ok(
    downloadContent.includes('download-ics-btn'),
    'DownloadModal must expose Calendar Sync (.ics) export button'
  );
});



