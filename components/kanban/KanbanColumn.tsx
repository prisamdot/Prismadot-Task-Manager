import React, { useState } from 'react';
import { Task, TaskStatus } from '../../types';
import TaskCard from './TaskCard';

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: Task[];
  onEditTask: (task: Task) => void;
  onTaskDrop: (taskId: number, newStatus: TaskStatus) => void;
}

const statusColors: { [key in TaskStatus]: { bg: string; text: string } } = {
    [TaskStatus.BACKLOG]: { bg: 'bg-prisma-gray-200', text: 'text-prisma-gray-800' },
    [TaskStatus.IN_PROGRESS]: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
    [TaskStatus.DONE]: { bg: 'bg-green-100', text: 'text-green-800' },
};

const KanbanColumn: React.FC<KanbanColumnProps> = ({ status, tasks, onEditTask, onTaskDrop }) => {
  const { bg, text } = statusColors[status];
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const taskIdStr = e.dataTransfer.getData('taskId');
    if (taskIdStr) {
        const taskId = parseInt(taskIdStr, 10);
        if (!isNaN(taskId)) {
          onTaskDrop(taskId, status);
        }
    }
    setIsDragOver(false);
  };
  
  return (
    <div className="flex-shrink-0 w-80 bg-prisma-gray-100 rounded-lg shadow-sm">
      <div className={`px-3 py-2 font-semibold text-sm rounded-t-lg flex justify-between items-center ${bg} ${text}`}>
        <span>{status}</span>
        <span className="text-xs px-2 py-0.5 bg-white/50 rounded-full">{tasks.length}</span>
      </div>
      <div 
        className={`p-2 space-y-2 h-full overflow-y-auto rounded-b-lg transition-colors duration-200 ${isDragOver ? 'bg-prisma-light-blue/20' : ''}`}
        onDragOver={handleDragOver}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {tasks.map(task => (
          <TaskCard key={task.id} task={task} onEditTask={onEditTask} />
        ))}
      </div>
    </div>
  );
};

export default KanbanColumn;