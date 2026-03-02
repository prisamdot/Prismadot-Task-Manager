import React, { useMemo } from 'react';
import { useAppContext } from '../../hooks/useAppContext';
import { STATUSES } from '../../constants';
import KanbanColumn from './KanbanColumn';
import { Task, TaskStatus, TaskPriority, SortOption } from '../../types';

interface KanbanBoardProps {
  filters: { assigneeId: string | number; projectId: string | number; searchTerm: string };
  onEditTask: (task: Task) => void;
  sortOption: SortOption;
  isLoading?: boolean;
  error?: string | null;
}

const priorityOrder: { [key in TaskPriority]: number } = {
  [TaskPriority.HIGH]: 0,
  [TaskPriority.MEDIUM]: 1,
  [TaskPriority.LOW]: 2,
};

const KanbanBoard: React.FC<KanbanBoardProps> = ({ filters, onEditTask, sortOption, isLoading = false, error = null }) => {
  const { tasks, updateTaskStatus } = useAppContext();

  const sortedTasks = useMemo(() => {
    const filtered = tasks.filter(task => {
        const assigneeMatch = filters.assigneeId === 'all' || task.assigneeId === filters.assigneeId;
        const projectMatch = filters.projectId === 'all' || task.projectId === filters.projectId;
        const searchTermMatch = filters.searchTerm === '' || task.title.toLowerCase().includes(filters.searchTerm.toLowerCase());
        return assigneeMatch && projectMatch && searchTermMatch;
    });

    return [...filtered].sort((a, b) => {
        switch (sortOption) {
            case 'priority':
                return priorityOrder[a.priority] - priorityOrder[b.priority];
            case 'dueDate':
                return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
            case 'creationDate':
                return new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime();
            default:
                return 0;
        }
    });

  }, [tasks, filters, sortOption]);

  const handleTaskDrop = (taskId: number, newStatus: TaskStatus) => {
    updateTaskStatus(taskId, newStatus).catch(() => {
      /* error handled by context */
    });
  };

  if (isLoading) {
    return (
      <div className="flex overflow-x-auto space-x-4 pb-4 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="w-full py-12 text-center text-prisma-gray-500">
          Loading tasks...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex overflow-x-auto space-x-4 pb-4 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="w-full py-12 text-center text-red-600">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="flex overflow-x-auto space-x-4 pb-4 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      {STATUSES.map(status => (
        <KanbanColumn
          key={status}
          status={status}
          tasks={sortedTasks.filter(task => task.status === status)}
          onEditTask={onEditTask}
          onTaskDrop={handleTaskDrop}
        />
      ))}
    </div>
  );
};

export default KanbanBoard;