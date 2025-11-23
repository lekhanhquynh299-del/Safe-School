import React, { useState } from 'react';
import { Login } from './pages/Login';
import { StudentDashboard } from './pages/StudentDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { Header } from './components/Header';
import { UserSession } from './types';

const App: React.FC = () => {
  const [session, setSession] = useState<UserSession | null>(null);

  const handleLogin = (userSession: UserSession) => {
    setSession(userSession);
  };

  const handleLogout = () => {
    setSession(null);
  };

  return (
    <div className="h-full flex flex-col">
      {session && <Header title="SAFE SCHOOL" user={session} onLogout={handleLogout} />}
      <main className="flex-1 overflow-hidden relative bg-gray-50">
        {session ? (
          session.role === 'STUDENT' ? (
            <StudentDashboard user={session} />
          ) : (
            <AdminDashboard userSession={session} />
          )
        ) : (
          <Login onLogin={handleLogin} />
        )}
      </main>
    </div>
  );
};

export default App;