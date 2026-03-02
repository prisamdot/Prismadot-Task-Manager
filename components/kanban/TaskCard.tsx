import React from 'react';
import { Task, TaskPriority } from '../../types';
import { useAppContext } from '../../hooks/useAppContext';
import { CalendarIcon, ProjectIcon, PriorityHighIcon, PriorityMediumIcon, PriorityLowIcon } from '../ui/Icons';

interface TaskCardProps {
  task: Task;
  onEditTask: (task: Task) => void;
}

const PriorityIndicator: React.FC<{ priority: TaskPriority }> = ({ priority }) => {
    switch (priority) {
        case TaskPriority.HIGH:
            return <PriorityHighIcon className="w-4 h-4 text-red-500" title="High Priority"/>;
        case TaskPriority.MEDIUM:
            return <PriorityMediumIcon className="w-4 h-4 text-yellow-500" title="Medium Priority"/>;
        case TaskPriority.LOW:
            return <PriorityLowIcon className="w-4 h-4 text-green-500" title="Low Priority"/>;
        default:
            return null;
    }
};

const TaskCard: React.FC<TaskCardProps> = ({ task, onEditTask }) => {
  const { users, projects } = useAppContext();
  const assignee = users.find(u => u.id === task.assigneeId);
  const project = projects.find(p => p.id === task.projectId);

  const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'Done';

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: number) => {
    e.dataTransfer.setData('taskId', taskId.toString());
    e.currentTarget.classList.add('opacity-50', 'shadow-xl');
  };

  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    e.currentTarget.classList.remove('opacity-50', 'shadow-xl');
  };

  return (
    <div
      onClick={() => onEditTask(task)}
      draggable
      onDragStart={(e) => handleDragStart(e, task.id)}
      onDragEnd={handleDragEnd}
      className="bg-white p-3 rounded-md shadow-sm border border-prisma-gray-200 hover:shadow-md hover:border-prisma-dark-blue cursor-grab active:cursor-grabbing transition-all duration-200"
    >
      <h3 className="font-semibold text-sm text-prisma-gray-800 mb-2">{task.title}</h3>
      <div className="flex items-center justify-between text-xs text-prisma-gray-500">
        <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
                <ProjectIcon className="w-3.5 h-3.5"/>
                <span>{project?.name || 'No Project'}</span>
            </div>
            <div className={`flex items-center gap-1 ${isOverdue ? 'text-red-500 font-medium' : ''}`}>
                <CalendarIcon className="w-3.5 h-3.5"/>
                <span>{new Date(task.dueDate).toLocaleDateString()}</span>
            </div>
        </div>
        <div className="flex items-center gap-2">
            {task.priority && <PriorityIndicator priority={task.priority} />}
            {assignee && (
              <img
                src={assignee.avatarUrl}
                alt={assignee.name}
                title={assignee.name}
                className="w-6 h-6 rounded-full ring-2 ring-white"
              />
            )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;