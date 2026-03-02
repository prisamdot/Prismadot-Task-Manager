export enum UserRole {
  ADMIN = 'Admin',
  MEMBER = 'Member',
}

export enum TaskStatus {
  BACKLOG = 'Backlog',
  IN_PROGRESS = 'In Progress',
  DONE = 'Done',
}

export enum TaskPriority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

export type SortOption = 'priority' | 'dueDate' | 'creationDate';

export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
  avatarUrl: string;
  role: UserRole;
}

export interface Project {
  id: number;
  name: string;
  created_at?: string;
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  dueDate?: string;
  assigneeId: number;
  projectId: number;
  status: TaskStatus;
  priority: TaskPriority;
  creationDate?: string;
  created_at?: string;
}