import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Priority, Task } from '../types/todo';

const STORAGE_KEY = 'java_todo_mini_project_tasks_v1';

function createInitialTasks(): Task[] {
  const today = new Date();
  const formatOffsetDate = (days: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  };

  return [
    {
      id: 1,
      title: 'Implement Task and Priority model classes',
      description: 'Encapsulate id, title, priority, dueDate, and completed fields with getters and setters.',
      priority: Priority.HIGH,
      dueDate: formatOffsetDate(0),
      completed: true,
      createdAt: '2026-11-25 09:30',
    },
    {
      id: 2,
      title: 'Add getPendingTasks() filter in TaskManager',
      description: 'Return an unmodifiable or filtered List<Task> containing only tasks where completed is false.',
      priority: Priority.HIGH,
      dueDate: formatOffsetDate(1),
      completed: false,
      createdAt: '2026-11-25 11:15',
    },
    {
      id: 3,
      title: 'Test Scanner input validation in TodoConsoleApp',
      description: 'Verify non-numeric task IDs and invalid date formats do not crash the menu loop.',
      priority: Priority.MEDIUM,
      dueDate: formatOffsetDate(2),
      completed: false,
      createdAt: '2026-11-25 14:20',
    },
    {
      id: 4,
      title: 'Review Swing GUI table refresh logic',
      description: 'Ensure DefaultTableModel updates cleanly after marking a task completed or deleting a row.',
      priority: Priority.LOW,
      dueDate: formatOffsetDate(4),
      completed: false,
      createdAt: '2026-11-26 08:45',
    },
  ];
}

function loadSavedTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialTasks();
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Fallback to initial sample tasks if storage is unavailable
  }
  return createInitialTasks();
}

function formatCreatedTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function useTaskManager() {
  const [tasks, setTasks] = useState<Task[]>(loadSavedTasks);
  const tasksRef = useRef<Task[]>(tasks);

  useEffect(() => {
    tasksRef.current = tasks;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota errors
    }
  }, [tasks]);

  const addTask = useCallback(
    (title: string, description: string, priority: Priority, dueDate: string | null): Task => {
      const trimmedTitle = title.trim();
      if (!trimmedTitle) {
        throw new Error('Task title cannot be empty.');
      }

      const current = tasksRef.current;
      const nextId = current.reduce((max, t) => Math.max(max, t.id), 0) + 1;
      const newTask: Task = {
        id: nextId,
        title: trimmedTitle,
        description: description.trim(),
        priority,
        dueDate: dueDate && dueDate.trim() ? dueDate.trim() : null,
        completed: false,
        createdAt: formatCreatedTimestamp(new Date()),
      };
      const nextTasks = [...current, newTask];
      tasksRef.current = nextTasks;
      setTasks(nextTasks);
      return newTask;
    },
    []
  );

  const markTaskCompleted = useCallback((id: number): boolean => {
    const current = tasksRef.current;
    const exists = current.some((t) => t.id === id);
    if (!exists) {
      return false;
    }
    const nextTasks = current.map((task) =>
      task.id === id ? { ...task, completed: true } : task
    );
    tasksRef.current = nextTasks;
    setTasks(nextTasks);
    return true;
  }, []);

  const markTaskPending = useCallback((id: number): boolean => {
    const current = tasksRef.current;
    const exists = current.some((t) => t.id === id);
    if (!exists) {
      return false;
    }
    const nextTasks = current.map((task) =>
      task.id === id ? { ...task, completed: false } : task
    );
    tasksRef.current = nextTasks;
    setTasks(nextTasks);
    return true;
  }, []);

  const toggleTaskStatus = useCallback((id: number) => {
    const nextTasks = tasksRef.current.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    tasksRef.current = nextTasks;
    setTasks(nextTasks);
  }, []);

  const deleteTask = useCallback((id: number): Task | null => {
    const current = tasksRef.current;
    const match = current.find((t) => t.id === id) ?? null;
    if (!match) {
      return null;
    }
    const nextTasks = current.filter((t) => t.id !== id);
    tasksRef.current = nextTasks;
    setTasks(nextTasks);
    return match;
  }, []);

  const restoreTask = useCallback((task: Task) => {
    const current = tasksRef.current;
    if (current.some((t) => t.id === task.id)) {
      return;
    }
    const nextTasks = [...current, task].sort((a, b) => a.id - b.id);
    tasksRef.current = nextTasks;
    setTasks(nextTasks);
  }, []);

  const deleteCompletedTasks = useCallback(() => {
    const nextTasks = tasksRef.current.filter((t) => !t.completed);
    tasksRef.current = nextTasks;
    setTasks(nextTasks);
  }, []);

  const resetSampleTasks = useCallback(() => {
    const nextTasks = createInitialTasks();
    tasksRef.current = nextTasks;
    setTasks(nextTasks);
  }, []);

  const pendingTasks = useMemo(() => tasks.filter((t) => !t.completed), [tasks]);
  const completedTasks = useMemo(() => tasks.filter((t) => t.completed), [tasks]);

  return {
    tasks,
    pendingTasks,
    completedTasks,
    addTask,
    markTaskCompleted,
    markTaskPending,
    toggleTaskStatus,
    deleteTask,
    restoreTask,
    deleteCompletedTasks,
    resetSampleTasks,
  };
}
