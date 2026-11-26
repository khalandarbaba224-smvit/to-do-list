import React, { useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  Code2,
  Download,
  Menu,
  Terminal,
  X,
} from 'lucide-react';
import { ConsoleSimulator } from './components/ConsoleSimulator';
import { ProjectGuide } from './components/ProjectGuide';
import { SourceExplorer } from './components/SourceExplorer';
import { TaskWorkspace } from './components/TaskWorkspace';
import { JAVA_PROJECT_FILES } from './data/javaFiles';
import { useTaskManager } from './hooks/useTaskManager';
import { WorkspaceView } from './types/todo';
import { createZipBlob } from './utils/zipBuilder';

interface NavItem {
  id: WorkspaceView;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'tasks',
    label: 'Task Workspace',
    description: 'Add, filter pending, complete & delete',
    icon: CheckSquare,
  },
  {
    id: 'console',
    label: 'Java Console',
    description: 'Run TodoConsoleApp CLI menu',
    icon: Terminal,
  },
  {
    id: 'source',
    label: 'Java Source',
    description: 'Inspect & copy .java files',
    icon: Code2,
  },
  {
    id: 'guide',
    label: 'Setup Guide',
    description: 'javac / java build instructions',
    icon: BookOpen,
  },
];

const VIEW_TITLES: Record<WorkspaceView, string> = {
  tasks: 'Task Workspace',
  console: 'Java Console Runner',
  source: 'Java Source Code',
  guide: 'Compile & Architecture Guide',
};

export default function App() {
  const [activeView, setActiveView] = useState<WorkspaceView>('tasks');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const {
    tasks,
    pendingTasks,
    completedTasks,
    addTask,
    markTaskCompleted,
    toggleTaskStatus,
    deleteTask,
    restoreTask,
    deleteCompletedTasks,
    resetSampleTasks,
  } = useTaskManager();

  const handleDownloadProjectZip = () => {
    const zipBlob = createZipBlob(
      JAVA_PROJECT_FILES.map((file) => ({
        path: file.relativePath,
        content: file.content,
      }))
    );
    const url = URL.createObjectURL(zipBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'java-todo-list-project.zip';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSelectView = (view: WorkspaceView) => {
    setActiveView(view);
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-slate-200">
        <div className="h-16 px-5 flex items-center border-b border-slate-200">
          <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Java To-Do List
          </span>
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectView(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg flex items-start gap-3 transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-50 text-indigo-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    active ? 'text-indigo-600' : 'text-slate-400'
                  }`}
                  aria-hidden={true}
                />
                <div className="min-w-0">
                  <div className="text-sm font-medium whitespace-nowrap truncate">
                    {item.label}
                  </div>
                  <div className="text-xs text-slate-500 truncate">
                    {item.description}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-2 text-xs text-slate-500">
          <div className="flex items-center justify-between">
            <span>Pending Tasks</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {pendingTasks.length}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Completed Tasks</span>
            <span className="font-mono font-semibold text-emerald-700 tabular-nums">
              {completedTasks.length}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Java Classes</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              5
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-full bg-white border-r border-slate-200 flex flex-col">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
              <span className="text-base font-bold tracking-tight text-slate-900">
                Java To-Do List
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Mobile workspace navigation" className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectView(item.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg flex items-start gap-3 transition-colors cursor-pointer ${
                      active
                        ? 'bg-indigo-50 text-indigo-900'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        active ? 'text-indigo-600' : 'text-slate-400'
                      }`}
                      aria-hidden={true}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium">{item.label}</div>
                      <div className="text-xs text-slate-500">{item.description}</div>
                    </div>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (Contextual Breadcrumb + Single Primary CTA) */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-500 whitespace-nowrap shrink-0">
                Java Mini Project
              </span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="hidden md:inline text-slate-500 whitespace-nowrap shrink-0">
                To-Do List Application
              </span>
              <span className="hidden md:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">
                {VIEW_TITLES[activeView]}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadProjectZip}
              className="inline-flex items-center gap-2 h-9 px-4 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download Java Project</span>
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <div className="mb-6">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              {VIEW_TITLES[activeView]}
            </h1>
            <p className="mt-1 text-sm text-slate-600 max-w-2xl">
              {activeView === 'tasks' &&
                'Add tasks with priorities and due dates, filter pending tasks, mark tasks as completed, or delete tasks.'}
              {activeView === 'console' &&
                'Test the Java Scanner command-line menu interactively against your live task list.'}
              {activeView === 'source' &&
                'Explore the complete object-oriented Java source files included in java-project/src/com/todoapp/.'}
              {activeView === 'guide' &&
                'Compile and run the Console CLI or Swing Desktop GUI locally using standard JDK commands.'}
            </p>
          </div>

          {activeView === 'tasks' && (
            <TaskWorkspace
              tasks={tasks}
              pendingCount={pendingTasks.length}
              completedCount={completedTasks.length}
              onAddTask={addTask}
              onToggleTask={toggleTaskStatus}
              onDeleteTask={deleteTask}
              onRestoreTask={restoreTask}
              onDeleteCompleted={deleteCompletedTasks}
              onResetSamples={resetSampleTasks}
            />
          )}

          {activeView === 'console' && (
            <ConsoleSimulator
              tasks={tasks}
              pendingTasks={pendingTasks}
              onAddTask={addTask}
              onMarkCompleted={markTaskCompleted}
              onDeleteTask={deleteTask}
            />
          )}

          {activeView === 'source' && <SourceExplorer />}

          {activeView === 'guide' && (
            <ProjectGuide onDownloadZip={handleDownloadProjectZip} />
          )}
        </main>
      </div>
    </div>
  );
}
