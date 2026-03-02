
import React, { useCallback, useState } from 'react';
import Header from '../layout/Header';
import FilterBar from './FilterBar';
import KanbanBoard from '../kanban/KanbanBoard';
import TaskModal from '../task/TaskModal';
import { Task, User, UserRole, SortOption } from '../../types';
import AdminPage from '../admin/AdminPage';
import { useAppContext } from '../../hooks/useAppContext';

interface DashboardPageProps {
  onLogout: () => void;
  currentUser: User;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ onLogout, currentUser }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filters, setFilters] = useState<{ assigneeId: string | number; projectId: string | number; searchTerm: string }>({
    assigneeId: 'all',
    projectId: 'all',
    searchTerm: '',
  });
  const [sortOption, setSortOption] = useState<SortOption>('priority');

  const [view, setView] = useState<'dashboard' | 'admin'>('dashboard');
  const { isLoading, error } = useAppContext();

  const handleCreateTask = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };
  
  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };
  
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleSwitchView = (newView: 'dashboard' | 'admin') => {
    if (currentUser.role === UserRole.ADMIN) {
      setView(newView);
    }
  };

  const handleFilterChange = useCallback(
    (nextFilters: { assigneeId: string | number; projectId: string | number; searchTerm: string }) => {
      setFilters(nextFilters);
    },
    [],
  );

  return (
    <div className="min-h-screen bg-prisma-gray-50">
      <Header 
        onLogout={onLogout}
        onSwitchView={handleSwitchView}
        currentView={view}
      />
      <main className="p-4 sm:p-6 lg:p-8">
        {view === 'dashboard' && (
            <>
        <FilterBar 
          onCreateTask={handleCreateTask} 
          onFilterChange={handleFilterChange}
          currentSort={sortOption}
          onSortChange={setSortOption}
          disabled={isLoading || !!error}
        />
        {error && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
          </div>
        )}
        <KanbanBoard 
          filters={filters} 
          onEditTask={handleEditTask}
          sortOption={sortOption}
          isLoading={isLoading}
          error={error}
        />
            </>
        )}
        {view === 'admin' && currentUser.role === UserRole.ADMIN && <AdminPage />}
      </main>
      {isModalOpen && <TaskModal task={editingTask} onClose={handleCloseModal} />}
    </div>
  );
};

export default DashboardPage;