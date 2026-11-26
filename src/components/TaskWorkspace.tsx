import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Undo2,
} from 'lucide-react';
import { PRIORITY_LABELS, Priority, Task, TaskFilter } from '../types/todo';

interface TaskWorkspaceProps {
  tasks: Task[];
  pendingCount: number;
  completedCount: number;
  onAddTask: (
    title: string,
    description: string,
    priority: Priority,
    dueDate: string | null
  ) => Task;
  onToggleTask: (id: number) => void;
  onDeleteTask: (id: number) => Task | null;
  onRestoreTask: (task: Task) => void;
  onDeleteCompleted: () => void;
  onResetSamples: () => void;
}

const PRIORITY_STYLE: Record<Priority, string> = {
  [Priority.HIGH]: 'text-red-700',
  [Priority.MEDIUM]: 'text-amber-700',
  [Priority.LOW]: 'text-slate-600',
};

export const TaskWorkspace: React.FC<TaskWorkspaceProps> = ({
  tasks,
  pendingCount,
  completedCount,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onRestoreTask,
  onDeleteCompleted,
  onResetSamples,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);
  const [dueDate, setDueDate] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [filter, setFilter] = useState<TaskFilter>('pending');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | Priority>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [lastDeleted, setLastDeleted] = useState<Task | null>(null);

  const titleInputRef = useRef<HTMLInputElement>(null);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (filter === 'pending' && task.completed) return false;
      if (filter === 'completed' && !task.completed) return false;
      if (priorityFilter !== 'ALL' && task.priority !== priorityFilter) return false;
      if (query) {
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesDesc = task.description.toLowerCase().includes(query);
        const matchesId = `#${task.id}` === query || String(task.id) === query;
        if (!matchesTitle && !matchesDesc && !matchesId) return false;
      }
      return true;
    });
  }, [tasks, filter, priorityFilter, searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Please enter a task title before adding.');
      titleInputRef.current?.focus();
      return;
    }
    onAddTask(title, description, priority, dueDate || null);
    setTitle('');
    setDescription('');
    setPriority(Priority.MEDIUM);
    setDueDate('');
    setFormError(null);
    titleInputRef.current?.focus();
  };

  const handleDelete = (id: number) => {
    const deleted = onDeleteTask(id);
    if (deleted) {
      setLastDeleted(deleted);
    }
  };

  const handleUndoDelete = () => {
    if (lastDeleted) {
      onRestoreTask(lastDeleted);
      setLastDeleted(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Strip */}
      <section
        aria-label="Task summary"
        className="grid grid-cols-1 sm:grid-cols-3 bg-white border border-slate-200 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200"
      >
        <div className="px-5 py-4">
          <div className="text-xs font-medium text-slate-500">Pending Tasks</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 tabular-nums">
              {pendingCount}
            </span>
            <span className="text-xs text-slate-500">awaiting completion</span>
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-xs font-medium text-slate-500">Completed Tasks</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-emerald-700 tabular-nums">
              {completedCount}
            </span>
            <span className="text-xs text-slate-500">marked finished</span>
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="text-xs font-medium text-slate-500">Total Tasks</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 tabular-nums">
              {tasks.length}
            </span>
            <span className="text-xs text-slate-500 font-mono">TaskManager.getAllTasks()</span>
          </div>
        </div>
      </section>

      {/* Add Task Form */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Add a New Task</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Maps directly to <span className="font-mono text-slate-700">TaskManager.addTask(title, description, priority, dueDate)</span>
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-6">
              <label htmlFor="task-title" className="block text-xs font-medium text-slate-700 mb-1.5">
                Task Title <span className="text-red-600">*</span>
              </label>
              <input
                ref={titleInputRef}
                id="task-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="e.g., Implement deleteTask(int id) unit test"
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15"
              />
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="task-priority" className="block text-xs font-medium text-slate-700 mb-1.5">
                Priority
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15"
              >
                <option value={Priority.HIGH}>High Priority</option>
                <option value={Priority.MEDIUM}>Medium Priority</option>
                <option value={Priority.LOW}>Low Priority</option>
              </select>
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="task-due-date" className="block text-xs font-medium text-slate-700 mb-1.5">
                Due Date (Optional)
              </label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="flex-1">
              <label htmlFor="task-description" className="block text-xs font-medium text-slate-700 mb-1.5">
                Description (Optional)
              </label>
              <input
                id="task-description"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Notes or acceptance criteria for this task"
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 h-10 px-5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Task</span>
            </button>
          </div>

          {formError && (
            <div role="alert" className="flex items-center gap-2 text-xs font-medium text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}
        </form>
      </section>

      {/* Undo Banner */}
      {lastDeleted && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-900 text-slate-100 rounded-xl text-sm"
        >
          <span>
            Deleted task <span className="font-mono text-slate-300">#{lastDeleted.id}</span>:{' '}
            <span className="font-medium">{lastDeleted.title}</span>
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleUndoDelete}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-slate-900 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Undo Delete</span>
            </button>
            <button
              type="button"
              onClick={() => setLastDeleted(null)}
              className="text-xs text-slate-400 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Task List & Controls */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Filter tasks by status"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'pending'}
                onClick={() => setFilter('pending')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === 'pending'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Pending ({pendingCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'all'}
                onClick={() => setFilter('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Tasks ({tasks.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'completed'}
                onClick={() => setFilter('completed')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === 'completed'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Completed ({completedCount})
              </button>
            </div>

            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as 'ALL' | Priority)}
              className="h-9 px-3 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-indigo-600"
            >
              <option value="ALL">All Priorities</option>
              <option value={Priority.HIGH}>High Priority</option>
              <option value={Priority.MEDIUM}>Medium Priority</option>
              <option value={Priority.LOW}>Low Priority</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search tasks"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or #ID"
                className="w-full h-9 pl-8 pr-3 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600"
              />
            </div>

            {completedCount > 0 && (
              <button
                type="button"
                onClick={onDeleteCompleted}
                className="h-9 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Clear Completed
              </button>
            )}

            <button
              type="button"
              onClick={onResetSamples}
              title="Restore default sample tasks"
              className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Samples</span>
            </button>
          </div>
        </div>

        {/* Table Header (Desktop) */}
        {filteredTasks.length > 0 && (
          <div className="hidden md:grid md:grid-cols-12 gap-4 px-5 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
            <div className="col-span-1">ID</div>
            <div className="col-span-6">Task Details</div>
            <div className="col-span-2">Priority & Due</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-1 text-right">Action</div>
          </div>
        )}

        {/* Task Rows */}
        {filteredTasks.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-900">
              {tasks.length === 0
                ? 'Your To-Do list is empty'
                : filter === 'pending' && !searchQuery && priorityFilter === 'ALL'
                  ? 'No pending tasks remaining'
                  : 'No tasks match your current filter'}
            </p>
            <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
              {tasks.length === 0
                ? 'Add a task above to invoke TaskManager.addTask(), or restore the sample tasks to explore the workflow.'
                : filter === 'pending' && !searchQuery && priorityFilter === 'ALL'
                  ? 'All tasks are completed. Add a new task above or switch to All Tasks to review completed items.'
                  : 'Try clearing the search input or switching the status tab to view all tasks.'}
            </p>
            <div className="mt-4 flex items-center justify-center gap-3">
              {filter !== 'all' && tasks.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setFilter('all');
                    setPriorityFilter('ALL');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View All Tasks
                </button>
              )}
              <button
                type="button"
                onClick={() => titleInputRef.current?.focus()}
                className="px-4 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Add a Task
              </button>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {filteredTasks.map((task) => (
              <li
                key={task.id}
                className="px-5 py-3.5 hover:bg-slate-50/80 transition-colors grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-start md:items-center"
              >
                {/* ID */}
                <div className="md:col-span-1 flex items-center justify-between md:justify-start">
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    #{task.id}
                  </span>
                  {/* Mobile delete shortcut */}
                  <button
                    type="button"
                    onClick={() => handleDelete(task.id)}
                    aria-label={`Delete task #${task.id}: ${task.title}`}
                    className="md:hidden p-1.5 text-slate-400 hover:text-red-600 rounded-md transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Title & Description with Complete Toggle */}
                <div className="md:col-span-6 flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    aria-label={
                      task.completed
                        ? `Mark task #${task.id} as pending`
                        : `Mark task #${task.id} as completed`
                    }
                    className="mt-0.5 shrink-0 text-slate-400 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-full transition-colors cursor-pointer"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Circle className="w-5 h-5" aria-hidden="true" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-sm font-medium break-words ${
                        task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {task.title}
                    </div>
                    {task.description && (
                      <p className="mt-0.5 text-xs text-slate-500 break-words">
                        {task.description}
                      </p>
                    )}
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-400 tabular-nums">
                      <span>Created {task.createdAt}</span>
                    </div>
                  </div>
                </div>

                {/* Priority & Due Date (Unboxed metadata per Zero-Pill rule) */}
                <div className="md:col-span-2 flex flex-wrap md:flex-col gap-x-2 gap-y-0.5 text-xs pl-8 md:pl-0">
                  <span className={`font-medium ${PRIORITY_STYLE[task.priority]}`}>
                    {PRIORITY_LABELS[task.priority]} Priority
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {task.dueDate ? `Due ${task.dueDate}` : 'No due date'}
                  </span>
                </div>

                {/* Status Action */}
                <div className="md:col-span-2 pl-8 md:pl-0">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      task.completed
                        ? 'text-emerald-700 bg-emerald-50/70 border-emerald-200 hover:bg-emerald-100/70'
                        : 'text-slate-700 bg-white border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
                    }`}
                  >
                    {task.completed ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Completed</span>
                      </>
                    ) : (
                      <>
                        <Circle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Mark Completed</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Desktop Delete */}
                <div className="hidden md:flex md:col-span-1 justify-end">
                  <button
                    type="button"
                    onClick={() => handleDelete(task.id)}
                    aria-label={`Delete task #${task.id}: ${task.title}`}
                    title="Delete task"
                    className="inline-flex items-center justify-center w-9 h-9 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
