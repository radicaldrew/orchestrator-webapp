import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Header from './components/Header';
import ChatPanel from './components/ChatPanel';
import AgentGrid from './components/AgentGrid';
import { websocketService } from './services/websocketService';

function App() {
  const [triggerDemo, setTriggerDemo] = useState(0);
  const { initAuth, user, isAuthenticated } = useAuthStore();
  const [wsConnectionStatus, setWsConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');

  // Initialize auth on app start
  React.useEffect(() => {
    initAuth();
  }, [initAuth]);

  // Monitor WebSocket connection status
  useEffect(() => {
    const updateConnectionStatus = () => {
      setWsConnectionStatus(websocketService.getConnectionState());
    };

    // Check status periodically
    const interval = setInterval(updateConnectionStatus, 2000);
    updateConnectionStatus(); // Initial check

    return () => clearInterval(interval);
  }, []);

  const simulateOrchestration = () => {
    setTriggerDemo(prev => prev + 1);
  };

  const Dashboard = () => (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-gray-950">
      {/* Background Effects */}
      <div className="fixed inset-0 bg-gradient-to-br from-blue-950/20 via-transparent to-purple-950/20 pointer-events-none" />
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-600/5 via-transparent to-transparent pointer-events-none" />
      
      {/* Header */}
      <Header />
      
      {/* Connection Status Banner */}
      {wsConnectionStatus !== 'connected' && (
        <div className="relative z-20 bg-yellow-600/20 border-b border-yellow-500/30 px-4 py-2">
          <div className="flex items-center justify-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${
              wsConnectionStatus === 'connecting' ? 'bg-yellow-400 animate-pulse' : 'bg-red-400'
            }`} />
            <span className="text-sm text-yellow-200">
              {wsConnectionStatus === 'connecting' ? 'Connecting to chat server...' : 'Chat server disconnected'}
            </span>
          </div>
        </div>
      )}
      
      {/* Main Layout */}
      <div className={`relative z-10 flex ${wsConnectionStatus !== 'connected' ? 'h-[calc(100vh-6rem)]' : 'h-[calc(100vh-4rem)]'}`}>
        {/* Chat Panel - 30% width */}
        <div className="w-full md:w-[30%] min-w-[320px] max-w-[400px] flex-shrink-0">
          <ChatPanel onSendMessage={simulateOrchestration} />
        </div>
        
        {/* Agent Grid - 70% width */}
        <div className="flex-1">
          <AgentGrid demoTrigger={triggerDemo} />
        </div>
      </div>
    </div>
  );

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;