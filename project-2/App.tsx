import React, { useState } from 'react';
import { Toaster } from './components/ui/sonner';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import SecretDetail from './components/SecretDetail';
import TeamManagement from './components/TeamManagement';
import AuditLogs from './components/AuditLogs';
import Settings from './components/Settings';

type Page = 'landing' | 'login' | 'dashboard' | 'secret-detail' | 'teams' | 'audit-logs' | 'settings';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [selectedSecretId, setSelectedSecretId] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const handleGetStarted = () => {
    setCurrentPage('login');
  };

  const handleLogin = () => {
    setIsAuthenticated(true);
    setCurrentPage('dashboard');
  };

  const handleNavigate = (page: Page, secretId?: string) => {
    setCurrentPage(page);
    if (secretId) {
      setSelectedSecretId(secretId);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentPage('landing');
  };

  if (!isAuthenticated && currentPage === 'landing') {
    return (
      <>
        <LandingPage onGetStarted={handleGetStarted} />
        <Toaster />
      </>
    );
  }

  if (!isAuthenticated && currentPage === 'login') {
    return (
      <>
        <LoginPage onLogin={handleLogin} />
        <Toaster />
      </>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-background">
        {currentPage === 'dashboard' && (
          <Dashboard 
            onNavigate={handleNavigate}
            onLogout={handleLogout}
          />
        )}
        {currentPage === 'secret-detail' && (
          <SecretDetail 
            secretId={selectedSecretId || ''}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
          />
        )}
        {currentPage === 'teams' && (
          <TeamManagement 
            onNavigate={handleNavigate}
            onLogout={handleLogout}
          />
        )}
        {currentPage === 'audit-logs' && (
          <AuditLogs 
            onNavigate={handleNavigate}
            onLogout={handleLogout}
          />
        )}
        {currentPage === 'settings' && (
          <Settings 
            onNavigate={handleNavigate}
            onLogout={handleLogout}
          />
        )}
      </div>
      <Toaster />
    </>
  );
}