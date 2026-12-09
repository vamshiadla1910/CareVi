import React from 'react';
import AppRoutes from './routes/AppRoutes';
import { AuthProvider } from '../context/AuthContext';
import { NotificationProvider } from '../context/NotificationContext';
import ToastContainer from '../components/Shared/Toast/Toast';
import './App.css';

export function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <div className="carepulse-app">
          <ToastContainer />
          <AppRoutes />
        </div>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
