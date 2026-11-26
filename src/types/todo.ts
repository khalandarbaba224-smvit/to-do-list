export enum Priority {
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

export interface Task {
  id: number;
  title: string;
  description: string;
  priority: Priority;
  dueDate: string | null;
  completed: boolean;
  createdAt: string;
}

export type TaskFilter = 'pending' | 'all' | 'completed';

export type WorkspaceView = 'tasks' | 'console' | 'source' | 'guide';

export const PRIORITY_LABELS: Record<Priority, string> = {
  [Priority.HIGH]: 'High',
  [Priority.MEDIUM]: 'Medium',
  [Priority.LOW]: 'Low',
};
