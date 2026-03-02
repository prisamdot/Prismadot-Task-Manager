import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { API_URL } from '../../config/api';

const ApiTest: React.FC = () => {
  const [apiStatus, setApiStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    testApiConnection();
  }, []);

  const testApiConnection = async () => {
    try {
      setApiStatus('loading');
      setError('');
      
      console.log('Testing API connection to:', API_URL);
      
      // Test API connection by fetching users
      const users = await api.getUsers();
      console.log('Successfully fetched users:', users);
      setData({ users, apiUrl: API_URL });
      setApiStatus('success');
    } catch (err) {
      console.error('API connection failed:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      setApiStatus('error');
    }
  };

  const testOtherEndpoints = async () => {
    try {
      const [projects, tasks] = await Promise.all([
        api.getProjects(),
        api.getTasks()
      ]);
      setData(prev => ({ ...prev, projects, tasks }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch additional data');
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h2>API Connection Test</h2>
      
      <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
        <strong>API URL:</strong> {API_URL}<br/>
        <strong>Environment:</strong> {import.meta.env.DEV ? 'Development' : 'Production'}<br/>
        <strong>VITE_API_URL:</strong> {import.meta.env.VITE_API_URL || 'Not set'}
      </div>

      <div style={{ marginBottom: '20px' }}>
        <button 
          onClick={testApiConnection}
          style={{ 
            padding: '10px 20px', 
            marginRight: '10px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Test API Connection
        </button>
        
        {apiStatus === 'success' && (
          <button 
            onClick={testOtherEndpoints}
            style={{ 
              padding: '10px 20px', 
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Test All Endpoints
          </button>
        )}
      </div>

      <div style={{ marginBottom: '20px' }}>
        <strong>Status: </strong>
        <span style={{ 
          color: apiStatus === 'success' ? 'green' : apiStatus === 'error' ? 'red' : 'orange'
        }}>
          {apiStatus === 'loading' && '🔄 Testing connection...'}
          {apiStatus === 'success' && '✅ Connected successfully!'}
          {apiStatus === 'error' && '❌ Connection failed'}
        </span>
      </div>

      {error && (
        <div style={{ 
          padding: '10px', 
          backgroundColor: '#f8d7da', 
          border: '1px solid #f5c6cb',
          borderRadius: '4px',
          marginBottom: '20px',
          color: '#721c24'
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {data && (
        <div style={{ 
          padding: '10px', 
          backgroundColor: '#d4edda', 
          border: '1px solid #c3e6cb',
          borderRadius: '4px',
          marginBottom: '20px'
        }}>
          <h3>API Response Data:</h3>
          <pre style={{ overflow: 'auto', maxHeight: '400px' }}>
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default ApiTest;