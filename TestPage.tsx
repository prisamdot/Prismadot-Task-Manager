import React from 'react';
import ApiTest from './components/test/ApiTest';
import { AppProvider } from './context/AppContext';

const TestPage: React.FC = () => {
  return (
    <AppProvider currentUser={null}>
      <div>
        <ApiTest />
      </div>
    </AppProvider>
  );
};

export default TestPage;