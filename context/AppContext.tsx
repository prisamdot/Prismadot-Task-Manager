import React, { createContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { Task, User, Project, TaskStatus, TaskPriority, UserRole } from '../types';
import { STATUSES, PRIORITIES } from '../constants';
import { api, type TaskFilters, type ApiTaskPriority, type ApiTaskStatus } from '../services/api';

interface AppContextType {
  tasks: Task[];
  users: User[];
  projects: Project[];
  currentUser: User | null;
  isLoading: boolean;
  error: string | null;
  refreshData: (filters?: TaskFilters) => Promise<void>;
  addTask: (task: Omit<Task, 'id' | 'creationDate'>) => Promise<void>;
  updateTask: (task: Task) => Promise<void>;
  updateTaskStatus: (taskId: number, newStatus: TaskStatus) => Promise<void>;
  deleteTask: (taskId: number) => Promise<void>;
  addProject: (project: Pick<Project, 'name'>) => Promise<void>;
  updateProject: (project: Project) => Promise<void>;
  deleteProject: (projectId: number) => Promise<void>;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
  currentUser: User | null;
}

const mapStatus = (value?: string): TaskStatus => {
  if (!value) {
    return TaskStatus.BACKLOG;
  }

  const normalized = value.replace(/_/g, ' ').toLowerCase();

  if (normalized === TaskStatus.IN_PROGRESS.toLowerCase()) {
    return TaskStatus.IN_PROGRESS;
  }

  if (normalized === TaskStatus.DONE.toLowerCase()) {
    return TaskStatus.DONE;
  }

  return TaskStatus.BACKLOG;
};

const mapPriority = (value?: string): TaskPriority => {
  if (!value) {
    return TaskPriority.MEDIUM;
  }

  const normalized = value.toLowerCase();

  if (normalized === TaskPriority.HIGH.toLowerCase()) {
    return TaskPriority.HIGH;
  }

  if (normalized === TaskPriority.LOW.toLowerCase()) {
    return TaskPriority.LOW;
  }

  return TaskPriority.MEDIUM;
};

const mapUserRole = (value?: string): UserRole => {
  if (!value) {
    return UserRole.MEMBER;
  }

  const normalized = value.replace(/_/g, ' ').toLowerCase();

  if (normalized === UserRole.ADMIN.toLowerCase()) {
    return UserRole.ADMIN;
  }

  return UserRole.MEMBER;
};

const toDateOnly = (value?: string) => {
  if (!value) {
    return new Date().toISOString().split('T')[0];
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date().toISOString().split('T')[0] : date.toISOString().split('T')[0];
};

const toISODate = (value?: string) => {
  if (!value) {
    return new Date().toISOString();
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
};

const toBackendStatus = (status: TaskStatus): ApiTaskStatus =>
  status.replace(/\s+/g, '_').toUpperCase() as ApiTaskStatus;

const toBackendPriority = (priority: TaskPriority): ApiTaskPriority =>
  priority.replace(/\s+/g, '_').toUpperCase() as ApiTaskPriority;

const toISO8601 = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
};

export const AppProvider: React.FC<AppProviderProps> = ({ children, currentUser }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const normalizeTask = useCallback((task: Task): Task => ({
    ...task,
    dueDate: toDateOnly(task.dueDate),
    creationDate: toISODate(task.creationDate),
    status: STATUSES.includes(task.status) ? task.status : mapStatus(task.status),
    priority: PRIORITIES.includes(task.priority) ? task.priority : mapPriority(task.priority),
  }), []);

  const loadData = useCallback(async (filters?: TaskFilters) => {
    setIsLoading(true);
    setError(null);
    try {
      const [usersResponse, projectsResponse, tasksResponse] = await Promise.all([
        api.getUsers(),
        api.getProjects(),
        api.getTasks(filters),
      ]);

      setUsers(usersResponse.map(user => ({
        ...user,
        avatarUrl: user.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=004e92&color=fff&size=128`,
        role: mapUserRole((user.role as unknown as string) ?? ''),
      })));
      setProjects(projectsResponse);
      setTasks(tasksResponse.map(normalizeTask));
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setIsLoading(false);
    }
  }, [normalizeTask]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addTask = useCallback(async (taskInput: Omit<Task, 'id' | 'creationDate'>) => {
    setError(null);

    const optimisticTask = normalizeTask({
      ...taskInput,
      id: -Date.now(),
      creationDate: new Date().toISOString(),
    } as Task);

    setTasks(prevTasks => [...prevTasks, optimisticTask]);

    try {
      const createdTask = await api.createTask({
        title: taskInput.title.trim(),
        description: taskInput.description ?? '',
        dueDate: toISO8601(taskInput.dueDate),
        status: toBackendStatus(taskInput.status),
        priority: toBackendPriority(taskInput.priority),
        assigneeId: taskInput.assigneeId,
        projectId: taskInput.projectId,
      });

      const normalized = normalizeTask(createdTask);

      setTasks(prevTasks =>
        prevTasks.map(task => (task.id === optimisticTask.id ? normalized : task))
      );
    } catch (err) {
      console.error(err);
      setTasks(prevTasks => prevTasks.filter(task => task.id !== optimisticTask.id));
      setError(err instanceof Error ? err.message : 'Failed to create task');
      throw err;
    }
  }, [normalizeTask]);

  const updateTask = useCallback(async (updatedTask: Task) => {
    setError(null);

    const optimisticTask = normalizeTask(updatedTask);
    let previousTask: Task | undefined;

    setTasks(prevTasks => {
      previousTask = prevTasks.find(task => task.id === updatedTask.id);
      if (!previousTask) {
        return prevTasks;
      }

      return prevTasks.map(task => (task.id === updatedTask.id ? optimisticTask : task));
    });

    try {
      const result = await api.updateTask(updatedTask.id, {
        title: updatedTask.title.trim(),
        description: updatedTask.description ?? '',
        dueDate: toISO8601(updatedTask.dueDate),
        status: toBackendStatus(updatedTask.status),
        priority: toBackendPriority(updatedTask.priority),
        assigneeId: updatedTask.assigneeId,
        projectId: updatedTask.projectId,
      });

      const normalized = normalizeTask(result);

      setTasks(prevTasks =>
        prevTasks.map(task => (task.id === normalized.id ? normalized : task))
      );
    } catch (err) {
      console.error(err);
      if (previousTask) {
        const snapshot = previousTask;
        setTasks(prevTasks =>
          prevTasks.map(task => (task.id === snapshot.id ? snapshot : task))
        );
      }
      setError(err instanceof Error ? err.message : 'Failed to update task');
      throw err;
    }
  }, [normalizeTask]);
  
  const updateTaskStatus = useCallback(async (taskId: number, newStatus: TaskStatus) => {
    setError(null);

    let previousTask: Task | undefined;

    setTasks(prevTasks => {
      previousTask = prevTasks.find(task => task.id === taskId);
      if (!previousTask) {
        return prevTasks;
      }

      return prevTasks.map(task =>
        task.id === taskId ? { ...task, status: newStatus } : task
      );
    });

    try {
      const updated = await api.patchTask(taskId, { status: toBackendStatus(newStatus) });
      const normalized = normalizeTask(updated);

      setTasks(prevTasks =>
        prevTasks.map(task => (task.id === normalized.id ? normalized : task))
      );
    } catch (err) {
      console.error(err);
      if (previousTask) {
        const snapshot = previousTask;
        setTasks(prevTasks =>
          prevTasks.map(task => (task.id === snapshot.id ? snapshot : task))
        );
      }
      setError(err instanceof Error ? err.message : 'Failed to update task status');
      throw err;
    }
  }, [normalizeTask]);

  const deleteTask = useCallback(async (taskId: number) => {
    setError(null);

    let snapshot: Task | undefined;
    let snapshotIndex = -1;

    setTasks(prevTasks => {
      const index = prevTasks.findIndex(task => task.id === taskId);
      if (index === -1) {
        return prevTasks;
      }

      snapshotIndex = index;
      snapshot = prevTasks[index];

      const next = [...prevTasks];
      next.splice(index, 1);
      return next;
    });

    try {
      await api.deleteTask(taskId);
    } catch (err) {
      console.error(err);
      if (snapshot) {
        const taskToRestore = snapshot;
        const indexToRestore = snapshotIndex;
        setTasks(prevTasks => {
          const next = [...prevTasks];
          const insertIndex = Math.min(Math.max(indexToRestore, 0), next.length);
          next.splice(insertIndex, 0, taskToRestore);
          return next;
        });
      }
      setError(err instanceof Error ? err.message : 'Failed to delete task');
      throw err;
    }
  }, []);

  const addProject = useCallback(async (projectInput: Pick<Project, 'name'>) => {
    setError(null);

    const optimisticProject: Project = {
      id: -Date.now(),
      name: projectInput.name.trim(),
    };

    setProjects(prev => [...prev, optimisticProject]);

    try {
      const created = await api.createProject({ name: projectInput.name.trim() });
      setProjects(prev =>
        prev.map(project => (project.id === optimisticProject.id ? created : project))
      );
    } catch (err) {
      console.error(err);
      setProjects(prev => prev.filter(project => project.id !== optimisticProject.id));
      setError(err instanceof Error ? err.message : 'Failed to create project');
      throw err;
    }
  }, []);

  const updateProject = useCallback(async (project: Project) => {
    setError(null);

    let snapshot: Project | undefined;

    setProjects(prev => {
      snapshot = prev.find(item => item.id === project.id);
      if (!snapshot) {
        return prev;
      }

      return prev.map(item => (item.id === project.id ? { ...item, name: project.name.trim() } : item));
    });

    try {
      const updated = await api.updateProject(project.id, { name: project.name.trim() });
      setProjects(prev =>
        prev.map(item => (item.id === updated.id ? updated : item))
      );
    } catch (err) {
      console.error(err);
      if (snapshot) {
        const snapshotProject = snapshot;
        setProjects(prev =>
          prev.map(item => (item.id === snapshotProject.id ? snapshotProject : item))
        );
      }
      setError(err instanceof Error ? err.message : 'Failed to update project');
      throw err;
    }
  }, []);

  const deleteProject = useCallback(async (projectId: number) => {
    setError(null);

    let projectSnapshot: Project | undefined;
    let projectIndex = -1;
    let removedTaskEntries: Array<{ task: Task; index: number }> = [];

    setProjects(prev => {
      const index = prev.findIndex(project => project.id === projectId);
      if (index === -1) {
        return prev;
      }

      projectSnapshot = prev[index];
      projectIndex = index;

      const next = [...prev];
      next.splice(index, 1);
      return next;
    });

    setTasks(prev => {
      if (prev.length === 0) {
        removedTaskEntries = [];
        return prev;
      }

      const next: Task[] = [];
      const removed: Array<{ task: Task; index: number }> = [];

      prev.forEach((task, index) => {
        if (task.projectId === projectId) {
          removed.push({ task, index });
        } else {
          next.push(task);
        }
      });

      removedTaskEntries = removed;
      return removed.length === 0 ? prev : next;
    });

    try {
      await api.deleteProject(projectId);
    } catch (err) {
      console.error(err);

      if (projectSnapshot) {
        const snapshot = projectSnapshot;
        setProjects(prev => {
          const next = [...prev];
          const insertIndex = projectIndex >= 0 ? Math.min(projectIndex, next.length) : next.length;
          next.splice(insertIndex, 0, snapshot);
          return next;
        });
      }

      if (removedTaskEntries.length > 0) {
        const entries = removedTaskEntries.slice().sort((a, b) => a.index - b.index);
        setTasks(prev => {
          const next = [...prev];
          entries.forEach(({ task, index }) => {
            const insertIndex = Math.min(Math.max(index, 0), next.length);
            next.splice(insertIndex, 0, task);
          });
          return next;
        });
      }

      setError(err instanceof Error ? err.message : 'Failed to delete project');
      throw err;
    }
  }, []);

  return (
    <AppContext.Provider value={{
      tasks,
      users,
      projects,
  currentUser,
      isLoading,
      error,
      refreshData: loadData,
      addTask,
      updateTask,
      updateTaskStatus,
      deleteTask,
      addProject,
      updateProject,
      deleteProject,
    }}>
      {children}
    </AppContext.Provider>
  );
};