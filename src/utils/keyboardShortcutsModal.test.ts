import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { KEYBOARD_SHORTCUTS } from './todoLogic';

const modalComponentPath = path.resolve(
  process.cwd(),
  'src/components/KeyboardShortcutsModal.tsx'
);
const modalContent = fs.readFileSync(modalComponentPath, 'utf8');

test('KeyboardShortcutsModal implements full dialog accessibility attributes', () => {
  assert.ok(
    modalContent.includes('role="dialog"'),
    'Modal must declare role="dialog" for screen readers'
  );
  assert.ok(
    modalContent.includes('aria-modal="true"'),
    'Modal must set aria-modal="true" to trap assistive focus context'
  );
  assert.ok(
    modalContent.includes('aria-labelledby="keyboard-shortcuts-modal-title"'),
    'Modal must link header title via aria-labelledby'
  );
  assert.ok(
    modalContent.includes('data-testid="keyboard-shortcuts-modal"'),
    'Modal must contain test id attribute for automation'
  );
});

test('KeyboardShortcutsModal contains Smart Quick-Add Syntax guide for tags, priorities, and cadences', () => {
  assert.ok(
    modalContent.includes('Smart Quick-Add Syntax'),
    'Modal must contain a Smart Quick-Add Syntax section'
  );
  assert.ok(
    modalContent.includes('!high / !urgent / !p1'),
    'Modal must document high priority inline shortcuts'
  );
  assert.ok(
    modalContent.includes('!med / !p2'),
    'Modal must document medium priority inline shortcuts'
  );
  assert.ok(
    modalContent.includes('!low / !p3'),
    'Modal must document low priority inline shortcuts'
  );
  assert.ok(
    modalContent.includes('#work') && modalContent.includes('#personal'),
    'Modal must document category hashtag shortcuts'
  );
  assert.ok(
    modalContent.includes('@daily') && modalContent.includes('@weekly'),
    'Modal must document recurrence cadence shortcuts'
  );
});

test('KeyboardShortcutsModal supports cohesive Dark Mode styling across all surfaces', () => {
  assert.ok(
    modalContent.includes('dark:bg-[#1E1B18]'),
    'Modal card must use dark espresso background in dark mode'
  );
  assert.ok(
    modalContent.includes('dark:border-[#38332E]'),
    'Modal card and sections must use subtle borders in dark mode'
  );
  assert.ok(
    modalContent.includes('dark:text-[#EDE8E1]'),
    'Modal text headings and active labels must use soft ivory in dark mode'
  );
  assert.ok(
    modalContent.includes('dark:divide-[#332D28]'),
    'Modal category row dividers must use dark divider color in dark mode'
  );
  assert.ok(
    modalContent.includes('dark:bg-[#231F1C]'),
    'Modal inner cards must use elevated dark surface'
  );
  assert.ok(
    modalContent.includes('dark:bg-[#FAF7F2]'),
    'Got it button must invert to warm ivory in dark mode'
  );
});

test('KEYBOARD_SHORTCUTS catalog has unique IDs, valid actions, and all expected categories', () => {
  assert.ok(KEYBOARD_SHORTCUTS.length >= 10, 'Must have at least 10 keyboard shortcuts');

  const ids = new Set<string>();
  const actions = new Set<string>();

  for (const shortcut of KEYBOARD_SHORTCUTS) {
    assert.ok(shortcut.id, 'Every shortcut must have a non-empty id');
    assert.ok(!ids.has(shortcut.id), `Duplicate shortcut id: ${shortcut.id}`);
    ids.add(shortcut.id);

    assert.ok(shortcut.action, 'Every shortcut must have an action');
    actions.add(shortcut.action);

    assert.ok(shortcut.label, `Shortcut ${shortcut.id} must have a label`);
    assert.ok(shortcut.description, `Shortcut ${shortcut.id} must have a description`);
    assert.ok(shortcut.keys.length > 0, `Shortcut ${shortcut.id} must have at least one key`);
  }

  // Ensure crucial productivity shortcuts are mapped
  assert.ok(actions.has('SAVE_DASHBOARD'), 'Must have save action');
  assert.ok(actions.has('UNDO'), 'Must have undo action');
  assert.ok(actions.has('REDO'), 'Must have redo action');
  assert.ok(actions.has('FOCUS_SEARCH'), 'Must have focus search action');
  assert.ok(actions.has('CYCLE_THEME'), 'Must have cycle theme action');
  assert.ok(actions.has('TOGGLE_DARK_MODE'), 'Must have toggle dark mode action');
  assert.ok(actions.has('TOGGLE_FULLSCREEN'), 'Must have fullscreen presentation action');
  assert.ok(actions.has('OPEN_ARCHIVE_MODAL'), 'Must have open archive modal action');
  assert.ok(actions.has('OPEN_SHORTCUTS_MODAL'), 'Must have open shortcuts modal action');
});
