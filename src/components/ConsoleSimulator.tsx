import React, { useEffect, useRef, useState } from 'react';
import { CornerDownLeft, RotateCcw, Terminal } from 'lucide-react';
import { PRIORITY_LABELS, Priority, Task } from '../types/todo';

interface ConsoleSimulatorProps {
  tasks: Task[];
  pendingTasks: Task[];
  onAddTask: (
    title: string,
    description: string,
    priority: Priority,
    dueDate: string | null
  ) => Task;
  onMarkCompleted: (id: number) => boolean;
  onDeleteTask: (id: number) => Task | null;
}

type PromptStep =
  | 'MENU'
  | 'ADD_TITLE'
  | 'ADD_DESC'
  | 'ADD_PRIORITY'
  | 'ADD_DUE'
  | 'MARK_COMPLETE_ID'
  | 'DELETE_ID'
  | 'EXITED';

interface ConsoleLine {
  id: number;
  kind: 'stdout' | 'stdin' | 'accent';
  text: string;
}

const MENU_LINES = [
  '1. Add Task',
  '2. View Pending Tasks',
  '3. View All Tasks',
  '4. Mark Task as Completed',
  '5. Delete Task',
  '6. Exit',
  'Select an option (1-6):',
];

function formatJavaTask(task: Task): string {
  const status = task.completed ? 'Completed' : 'Pending';
  const due = task.dueDate ?? 'No due date';
  return `[#${task.id}] ${status.padEnd(9)} | ${PRIORITY_LABELS[task.priority].padEnd(6)} | ${task.title} (Due: ${due}, Created: ${task.createdAt})`;
}

export const ConsoleSimulator: React.FC<ConsoleSimulatorProps> = ({
  tasks,
  pendingTasks,
  onAddTask,
  onMarkCompleted,
  onDeleteTask,
}) => {
  const [step, setStep] = useState<PromptStep>('MENU');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDesc, setDraftDesc] = useState('');
  const [draftPriority, setDraftPriority] = useState<Priority>(Priority.MEDIUM);
  const [inputValue, setInputValue] = useState('');

  const lineCounter = useRef(1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const createInitialBanner = (): ConsoleLine[] => [
    { id: lineCounter.current++, kind: 'accent', text: '========================================' },
    { id: lineCounter.current++, kind: 'accent', text: '       JAVA TO-DO LIST APPLICATION      ' },
    { id: lineCounter.current++, kind: 'accent', text: '========================================' },
    ...MENU_LINES.map((text) => ({
      id: lineCounter.current++,
      kind: 'stdout' as const,
      text,
    })),
  ];

  const [lines, setLines] = useState<ConsoleLine[]>(createInitialBanner);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const appendLines = (newEntries: Array<{ kind: ConsoleLine['kind']; text: string }>) => {
    setLines((prev) => [
      ...prev,
      ...newEntries.map((entry) => ({
        id: lineCounter.current++,
        kind: entry.kind,
        text: entry.text,
      })),
    ]);
  };

  const appendMenu = (prefix: Array<{ kind: ConsoleLine['kind']; text: string }>) => {
    appendLines([
      ...prefix,
      { kind: 'stdout', text: '' },
      ...MENU_LINES.map((text) => ({ kind: 'stdout' as const, text })),
    ]);
  };

  const parsePriorityInput = (raw: string): Priority => {
    const normalized = raw.trim().toUpperCase();
    if (normalized === '1' || normalized === 'H' || normalized === 'HIGH') return Priority.HIGH;
    if (normalized === '3' || normalized === 'L' || normalized === 'LOW') return Priority.LOW;
    return Priority.MEDIUM;
  };

  const processInput = (rawValue: string) => {
    const trimmed = rawValue.trim();

    if (step === 'EXITED') {
      appendLines([
        { kind: 'stdin', text: `> ${rawValue}` },
        { kind: 'stdout', text: 'Program has exited. Click Restart Session to run TodoConsoleApp.main() again.' },
      ]);
      return;
    }

    if (step === 'MENU') {
      switch (trimmed) {
        case '1':
          appendLines([
            { kind: 'stdin', text: `> ${trimmed}` },
            { kind: 'stdout', text: 'Enter task title:' },
          ]);
          setStep('ADD_TITLE');
          return;
        case '2': {
          const out: Array<{ kind: ConsoleLine['kind']; text: string }> = [
            { kind: 'stdin', text: `> ${trimmed}` },
            { kind: 'accent', text: `--- Pending Tasks (${pendingTasks.length}) ---` },
          ];
          if (pendingTasks.length === 0) {
            out.push({ kind: 'stdout', text: 'No pending tasks. You are all caught up.' });
          } else {
            pendingTasks.forEach((t) => out.push({ kind: 'stdout', text: formatJavaTask(t) }));
          }
          appendMenu(out);
          return;
        }
        case '3': {
          const out: Array<{ kind: ConsoleLine['kind']; text: string }> = [
            { kind: 'stdin', text: `> ${trimmed}` },
            { kind: 'accent', text: `--- All Tasks (${tasks.length}) ---` },
          ];
          if (tasks.length === 0) {
            out.push({ kind: 'stdout', text: 'No tasks found.' });
          } else {
            tasks.forEach((t) => out.push({ kind: 'stdout', text: formatJavaTask(t) }));
          }
          appendMenu(out);
          return;
        }
        case '4': {
          const out: Array<{ kind: ConsoleLine['kind']; text: string }> = [
            { kind: 'stdin', text: `> ${trimmed}` },
            { kind: 'accent', text: `--- Pending Tasks (${pendingTasks.length}) ---` },
          ];
          if (pendingTasks.length === 0) {
            out.push({ kind: 'stdout', text: 'No pending tasks. You are all caught up.' });
            appendMenu(out);
            return;
          }
          pendingTasks.forEach((t) => out.push({ kind: 'stdout', text: formatJavaTask(t) }));
          out.push({ kind: 'stdout', text: 'Enter Task ID to mark as completed:' });
          appendLines(out);
          setStep('MARK_COMPLETE_ID');
          return;
        }
        case '5': {
          const out: Array<{ kind: ConsoleLine['kind']; text: string }> = [
            { kind: 'stdin', text: `> ${trimmed}` },
            { kind: 'accent', text: `--- All Tasks (${tasks.length}) ---` },
          ];
          if (tasks.length === 0) {
            out.push({ kind: 'stdout', text: 'No tasks found.' });
            appendMenu(out);
            return;
          }
          tasks.forEach((t) => out.push({ kind: 'stdout', text: formatJavaTask(t) }));
          out.push({ kind: 'stdout', text: 'Enter Task ID to delete:' });
          appendLines(out);
          setStep('DELETE_ID');
          return;
        }
        case '6':
          appendLines([
            { kind: 'stdin', text: `> ${trimmed}` },
            { kind: 'accent', text: 'Exiting To-Do List Application. Goodbye!' },
          ]);
          setStep('EXITED');
          return;
        default:
          appendMenu([
            { kind: 'stdin', text: `> ${rawValue}` },
            { kind: 'stdout', text: 'Invalid option. Please enter a number between 1 and 6.' },
          ]);
          return;
      }
    }

    if (step === 'ADD_TITLE') {
      if (!trimmed) {
        appendMenu([
          { kind: 'stdin', text: '> (blank)' },
          { kind: 'stdout', text: 'Error: Task title cannot be empty.' },
        ]);
        setStep('MENU');
        return;
      }
      setDraftTitle(trimmed);
      appendLines([
        { kind: 'stdin', text: `> ${trimmed}` },
        { kind: 'stdout', text: 'Enter description (optional, press Enter to skip):' },
      ]);
      setStep('ADD_DESC');
      return;
    }

    if (step === 'ADD_DESC') {
      setDraftDesc(trimmed);
      appendLines([
        { kind: 'stdin', text: trimmed ? `> ${trimmed}` : '> (none)' },
        { kind: 'stdout', text: 'Priority [1=High, 2=Medium, 3=Low] (default Medium):' },
      ]);
      setStep('ADD_PRIORITY');
      return;
    }

    if (step === 'ADD_PRIORITY') {
      const parsed = parsePriorityInput(trimmed);
      setDraftPriority(parsed);
      appendLines([
        { kind: 'stdin', text: trimmed ? `> ${trimmed}` : '> 2 (Medium)' },
        { kind: 'stdout', text: 'Due date (YYYY-MM-DD, leave blank for none):' },
      ]);
      setStep('ADD_DUE');
      return;
    }

    if (step === 'ADD_DUE') {
      let validDate: string | null = null;
      const out: Array<{ kind: ConsoleLine['kind']; text: string }> = [
        { kind: 'stdin', text: trimmed ? `> ${trimmed}` : '> (none)' },
      ];
      if (trimmed) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed) && !Number.isNaN(Date.parse(trimmed))) {
          validDate = trimmed;
        } else {
          out.push({
            kind: 'stdout',
            text: 'Invalid date format. Saving task without due date.',
          });
        }
      }
      const created = onAddTask(draftTitle, draftDesc, draftPriority, validDate);
      out.push({ kind: 'accent', text: `Added task: ${formatJavaTask(created)}` });
      appendMenu(out);
      setDraftTitle('');
      setDraftDesc('');
      setDraftPriority(Priority.MEDIUM);
      setStep('MENU');
      return;
    }

    if (step === 'MARK_COMPLETE_ID') {
      const id = Number.parseInt(trimmed, 10);
      if (Number.isNaN(id) || String(id) !== trimmed) {
        appendMenu([
          { kind: 'stdin', text: `> ${rawValue}` },
          { kind: 'stdout', text: 'Invalid Task ID. Please enter a numeric ID.' },
        ]);
        setStep('MENU');
        return;
      }
      const updated = onMarkCompleted(id);
      appendMenu([
        { kind: 'stdin', text: `> ${id}` },
        {
          kind: updated ? 'accent' : 'stdout',
          text: updated ? `Task #${id} marked as completed.` : `Task #${id} was not found.`,
        },
      ]);
      setStep('MENU');
      return;
    }

    if (step === 'DELETE_ID') {
      const id = Number.parseInt(trimmed, 10);
      if (Number.isNaN(id) || String(id) !== trimmed) {
        appendMenu([
          { kind: 'stdin', text: `> ${rawValue}` },
          { kind: 'stdout', text: 'Invalid Task ID. Please enter a numeric ID.' },
        ]);
        setStep('MENU');
        return;
      }
      const deleted = onDeleteTask(id);
      appendMenu([
        { kind: 'stdin', text: `> ${id}` },
        {
          kind: deleted ? 'accent' : 'stdout',
          text: deleted ? `Task #${id} deleted.` : `Task #${id} was not found.`,
        },
      ]);
      setStep('MENU');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const current = inputValue;
    setInputValue('');
    processInput(current);
  };

  const handleRestart = () => {
    setStep('MENU');
    setDraftTitle('');
    setDraftDesc('');
    setDraftPriority(Priority.MEDIUM);
    setInputValue('');
    setLines(createInitialBanner());
    inputRef.current?.focus();
  };

  const quickCommands =
    step === 'MENU'
      ? [
          { label: '1. Add Task', value: '1' },
          { label: '2. View Pending', value: '2' },
          { label: '3. View All', value: '3' },
          { label: '4. Mark Completed', value: '4' },
          { label: '5. Delete Task', value: '5' },
          { label: '6. Exit', value: '6' },
        ]
      : [];

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-indigo-600" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900">
              Interactive Java Console Runner
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Simulates <span className="font-mono text-slate-700">TodoConsoleApp.java</span> using the live shared task list. Changes here sync with the Task Workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Restart Session</span>
        </button>
      </div>

      {/* Terminal Viewport */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
          <span>java -cp out com.todoapp.TodoConsoleApp</span>
          <span>stdin / stdout</span>
        </div>

        <div
          ref={scrollRef}
          onClick={() => inputRef.current?.focus()}
          className="p-4 h-96 overflow-y-auto font-mono text-xs leading-6 space-y-0.5 cursor-text"
        >
          {lines.map((line) => (
            <div
              key={line.id}
              className={
                line.kind === 'stdin'
                  ? 'text-indigo-300 font-medium'
                  : line.kind === 'accent'
                    ? 'text-emerald-400'
                    : 'text-slate-200'
              }
            >
              {line.text || '\u00A0'}
            </div>
          ))}
        </div>

        {/* Quick menu buttons when at MENU */}
        {quickCommands.length > 0 && (
          <div className="px-4 py-2.5 bg-slate-900/80 border-t border-slate-800 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 mr-1">Quick select:</span>
            {quickCommands.map((cmd) => (
              <button
                key={cmd.value}
                type="button"
                onClick={() => {
                  processInput(cmd.value);
                  inputRef.current?.focus();
                }}
                className="px-2.5 py-1 text-xs font-mono text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {cmd.label}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="px-4 py-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2"
        >
          <span className="font-mono text-xs text-indigo-400 shrink-0">&gt;</span>
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={step === 'EXITED'}
            placeholder={
              step === 'EXITED'
                ? 'Session exited — click Restart Session'
                : 'Type option or input and press Enter...'
            }
            aria-label="Java console input"
            className="flex-1 bg-transparent font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={step === 'EXITED'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Send</span>
            <CornerDownLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
};
