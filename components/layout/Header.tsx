import React from 'react';
import { useAppContext } from '../../hooks/useAppContext';
import { LogoutIcon, AdminIcon, DashboardIcon } from '../ui/Icons';
import { UserRole } from '../../types';

interface HeaderProps {
    onLogout: () => void;
    onSwitchView: (view: 'dashboard' | 'admin') => void; 
    currentView: 'dashboard' | 'admin';
}

const Header: React.FC<HeaderProps> = ({ onLogout, onSwitchView, currentView }) => {
  const { currentUser } = useAppContext();

  if (!currentUser) {
    return null;
  }

  return (
    <header className="bg-white shadow-sm sticky top-0 z-40">
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <img 
              src="https://www.prismadot.com/images/PrismaDot%20Logo.png" 
              alt="PrismaTask Logo" 
              className="h-9"
            />
          </div>
          <div className="flex items-center space-x-4">
            {currentUser.role === UserRole.ADMIN && (
              <>
                 <button
                  onClick={() => onSwitchView('dashboard')}
                  className={`p-2 rounded-full ${currentView === 'dashboard' ? 'bg-prisma-dark-blue text-white' : 'text-prisma-gray-500 hover:bg-prisma-gray-100'}`}
                  aria-label="Dashboard"
                  title="Dashboard"
                >
                  <DashboardIcon className="h-6 w-6" />
                </button>
                <button
                  onClick={() => onSwitchView('admin')}
                  className={`p-2 rounded-full ${currentView === 'admin' ? 'bg-prisma-dark-blue text-white' : 'text-prisma-gray-500 hover:bg-prisma-gray-100'}`}
                  aria-label="Admin Panel"
                  title="Admin Panel"
                >
                  <AdminIcon className="h-6 w-6" />
                </button>
                <div className="h-6 w-px bg-prisma-gray-200"></div>
              </>
            )}

            <div className="text-right">
                <p className="text-sm font-medium text-prisma-gray-800">{currentUser.name}</p>
                <p className="text-xs text-prisma-gray-500">{currentUser.role}</p>
            </div>
            <img 
              className="h-10 w-10 rounded-full" 
              src={currentUser.avatarUrl} 
              alt={`${currentUser.name}'s avatar`}
            />
             <button
              onClick={onLogout}
              className="p-2 rounded-full text-prisma-gray-500 hover:bg-prisma-gray-100 hover:text-prisma-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-prisma-dark-blue"
              aria-label="Logout"
            >
              <LogoutIcon className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;