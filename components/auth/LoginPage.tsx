import React, { useCallback, useMemo } from 'react';
import { GoogleIcon } from '../ui/Icons';
import { User, UserRole } from '../../types';
import { useAppContext } from '../../hooks/useAppContext';

interface LoginPageProps {
  onLoginSuccess: (user: User) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const { users, isLoading, error } = useAppContext();

  const defaultUser = useMemo(() => {
    if (!users.length) {
      return null;
    }

    const adminUser = users.find(user => user.role === UserRole.ADMIN);
    return adminUser ?? users[0];
  }, [users]);

  // In a real app, this would trigger the Google OAuth flow.
  // For this demo, we'll log in as an existing user from the workspace.
  const handleGoogleSignIn = useCallback(() => {
    if (defaultUser) {
      onLoginSuccess(defaultUser);
    }
  }, [defaultUser, onLoginSuccess]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-prisma-dark-blue to-prisma-light-blue">
      <div className="w-full max-w-sm p-8 space-y-8 bg-white rounded-2xl shadow-2xl text-center">
        <div className="flex justify-center">
          <img 
            src="https://www.prismadot.com/images/PrismaDot%20Logo.png" 
            alt="PrismaDot Logo" 
            className="h-12" 
          />
        </div>
        <div className="space-y-2">
            <h1 className="text-3xl font-bold text-prisma-gray-800">Welcome to PrismaTask</h1>
            <p className="text-prisma-gray-500">Sign in to manage your team's tasks.</p>
        </div>
        
        <button
          onClick={handleGoogleSignIn}
          className="w-full flex items-center justify-center px-4 py-3 border border-prisma-gray-300 rounded-lg shadow-sm text-md font-medium text-prisma-gray-700 bg-white hover:bg-prisma-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-prisma-dark-blue transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
          //disabled={isLoading || !!error || !defaultUser}
        >
          <GoogleIcon className="w-6 h-6 mr-3" />
          Sign in with Google
        </button>

        {isLoading && (
          <p className="text-xs text-prisma-gray-400 pt-4">Loading workspace users…</p>
        )}
        {error && (
          <p className="text-xs text-red-500 pt-4">Unable to load users: {error}</p>
        )}
        {!isLoading && !error && !defaultUser && (
          <p className="text-xs text-prisma-gray-400 pt-4">No users available yet. Please seed the database and refresh.</p>
        )}
        <p className="text-xs text-prisma-gray-400 pt-2">
          This will log you in as the default admin user for demonstration.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;