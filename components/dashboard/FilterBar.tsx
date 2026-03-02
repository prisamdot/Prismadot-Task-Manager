

import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../hooks/useAppContext';
import Button from '../ui/Button';
import { PlusIcon, SearchIcon } from '../ui/Icons';
import { SortOption } from '../../types';

interface FilterBarProps {
  onCreateTask: () => void;
  onFilterChange: (filters: { assigneeId: string | number; projectId: string | number; searchTerm: string }) => void;
  currentSort: SortOption;
  onSortChange: (sortOption: SortOption) => void;
  disabled?: boolean;
}

const FilterBar: React.FC<FilterBarProps> = ({ onCreateTask, onFilterChange, currentSort, onSortChange, disabled = false }) => {
  const { users, projects } = useAppContext();
  const [assigneeId, setAssigneeId] = useState<string | number>('all');
  const [projectId, setProjectId] = useState<string | number>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    onFilterChange({ assigneeId, projectId, searchTerm });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assigneeId, projectId, searchTerm]);

  return (
    <div className="mb-6 bg-white p-4 rounded-lg shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
        <div className="relative w-full sm:w-64">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
             <SearchIcon className="h-5 w-5 text-prisma-gray-400"/>
          </div>
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            disabled={disabled}
            className="block w-full pl-10 pr-3 py-2 border border-prisma-gray-300 rounded-md leading-5 bg-white placeholder-prisma-gray-500 focus:outline-none focus:placeholder-prisma-gray-400 focus:ring-1 focus:ring-prisma-dark-blue focus:border-prisma-dark-blue sm:text-sm"
          />
        </div>
        <select
          value={assigneeId}
          onChange={(e) => setAssigneeId(e.target.value)}
          disabled={disabled}
          className="w-full sm:w-auto px-3 py-2 border border-prisma-gray-300 rounded-md shadow-sm focus:ring-prisma-dark-blue focus:border-prisma-dark-blue sm:text-sm"
        >
          <option value="all">All Assignees</option>
          {users.map(user => (
            <option key={user.id} value={user.id}>{user.name}</option>
          ))}
        </select>
        <select
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          disabled={disabled}
           className="w-full sm:w-auto px-3 py-2 border border-prisma-gray-300 rounded-md shadow-sm focus:ring-prisma-dark-blue focus:border-prisma-dark-blue sm:text-sm"
        >
          <option value="all">All Projects</option>
          {projects.map(project => (
            <option key={project.id} value={project.id}>{project.name}</option>
          ))}
        </select>
         <div className="w-full sm:w-auto">
            <label htmlFor="sort-tasks" className="sr-only">Sort by</label>
            <select
              id="sort-tasks"
              value={currentSort}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              disabled={disabled}
              className="w-full sm:w-auto px-3 py-2 border border-prisma-gray-300 rounded-md shadow-sm focus:ring-prisma-dark-blue focus:border-prisma-dark-blue sm:text-sm"
            >
              <option value="priority">Sort by Priority</option>
              <option value="dueDate">Sort by Due Date</option>
              <option value="creationDate">Sort by Creation Date</option>
            </select>
        </div>
      </div>
    <div className="w-full md:w-auto flex-shrink-0">
      <Button onClick={onCreateTask} className="w-full md:w-auto" disabled={disabled}>
             <PlusIcon className="w-5 h-5 mr-2 -ml-1" />
             Create Task
          </Button>
      </div>
    </div>
  );
};

export default FilterBar;