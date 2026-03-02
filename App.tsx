import React, { useState } from 'react';
import LoginPage from './components/auth/LoginPage';
import DashboardPage from './components/dashboard/DashboardPage';
import { AppProvider } from './context/AppContext';
import { User } from './types';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  return (
    <AppProvider currentUser={currentUser}>
      {currentUser ? (
        <DashboardPage
          currentUser={currentUser}
          onLogout={() => setCurrentUser(null)}
        />
      ) : (
        <LoginPage onLoginSuccess={(user) => setCurrentUser(user)} />
      )}
    </AppProvider>
  );
};

export default App;
