import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';

interface ProjectGuideProps {
  onDownloadZip: () => void;
}

const COMPILE_COMMAND =
  'mkdir -p out && javac -d out src/com/todoapp/model/*.java src/com/todoapp/service/*.java src/com/todoapp/*.java';
const RUN_CONSOLE_COMMAND = 'java -cp out com.todoapp.TodoConsoleApp';
const RUN_SWING_COMMAND = 'java -cp out com.todoapp.TodoSwingApp';

const CLASS_MAPPING = [
  {
    feature: 'Add Tasks',
    javaClass: 'TaskManager.java',
    method: 'addTask(String title, String description, Priority priority, LocalDate dueDate)',
    behavior: 'Validates non-empty title, assigns sequential integer ID, stores Task in ArrayList.',
  },
  {
    feature: 'View Pending Tasks',
    javaClass: 'TaskManager.java',
    method: 'getPendingTasks()',
    behavior: 'Filters tasks where isCompleted() is false and returns a List<Task>.',
  },
  {
    feature: 'Mark Task as Completed',
    javaClass: 'TaskManager.java & Task.java',
    method: 'markTaskCompleted(int id) -> task.markCompleted()',
    behavior: 'Finds task by ID via Optional<Task> and flips completed flag to true.',
  },
  {
    feature: 'Delete Task',
    javaClass: 'TaskManager.java',
    method: 'deleteTask(int id)',
    behavior: 'Iterates safely with Iterator<Task> and removes the matching task by ID.',
  },
];

export const ProjectGuide: React.FC<ProjectGuideProps> = ({ onDownloadZip }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-6">
      {/* Compile & Run Commands */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Compile and Run Locally (JDK 8 or Newer)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Zero external dependencies. Uses only standard Java packages (`java.util`, `java.time`, `javax.swing`).
            </p>
          </div>
          <button
            type="button"
            onClick={onDownloadZip}
            className="inline-flex items-center gap-2 h-9 px-4 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download Project (.zip)</span>
          </button>
        </div>

        <div className="space-y-4">
          {[
            {
              key: 'compile',
              step: '01. Compile all Java classes inside java-project/',
              cmd: COMPILE_COMMAND,
            },
            {
              key: 'cli',
              step: '02. Run the Interactive Console (CLI) Application',
              cmd: RUN_CONSOLE_COMMAND,
            },
            {
              key: 'swing',
              step: '03. Optional: Run the Java Swing Desktop GUI',
              cmd: RUN_SWING_COMMAND,
            },
          ].map((item) => (
            <div key={item.key} className="space-y-1.5">
              <div className="text-xs font-medium text-slate-700">{item.step}</div>
              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-slate-950 text-slate-100 rounded-lg font-mono text-xs overflow-x-auto">
                <code className="whitespace-nowrap">{item.cmd}</code>
                <button
                  type="button"
                  onClick={() => copyText(item.key, item.cmd)}
                  aria-label={`Copy command: ${item.step}`}
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedKey === item.key ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* OOP Design Mapping */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Object-Oriented Architecture &amp; Requirement Mapping
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Clean separation between domain model (`com.todoapp.model`), service logic (`com.todoapp.service`), and user interfaces (`TodoConsoleApp` / `TodoSwingApp`).
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="px-6 py-3">Core Feature</th>
                <th className="px-6 py-3">Java Class</th>
                <th className="px-6 py-3">Method Signature</th>
                <th className="px-6 py-3">Implementation Behavior</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {CLASS_MAPPING.map((row) => (
                <tr key={row.feature} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                    {row.feature}
                  </td>
                  <td className="px-6 py-3.5 font-mono text-indigo-700 whitespace-nowrap">
                    {row.javaClass}
                  </td>
                  <td className="px-6 py-3.5 font-mono text-slate-700">
                    {row.method}
                  </td>
                  <td className="px-6 py-3.5 text-slate-600">{row.behavior}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
