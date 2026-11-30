/**
 * Airmen Mess — monthly mess bill for Block 182, Room 05, BAF Base ZHR.
 * Mobile-first, local-first. Access is gated by the same login portal as
 * IIMS (master + approved members); the bill data itself is one shared
 * dataset for the room.
 */

import React, { useCallback, useState } from 'react';
import { Header } from './components/layout/Header';
import { MessModule } from './components/mess/MessModule';
import { LoginGate } from './components/auth/LoginGate';

export const AUTH_STORAGE_KEY = 'airmenmess_auth_v1';

const MainShell: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 transition-colors">
      {/* Top Header */}
      <Header />

      {/* Main Workspace — full width, no sidebar */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-6xl mx-auto w-full">
        <MessModule />
      </main>
    </div>
  );
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    () => localStorage.getItem(AUTH_STORAGE_KEY) === '1'
  );

  const handleAuthenticated = useCallback(() => {
    localStorage.setItem(AUTH_STORAGE_KEY, '1');
    setIsAuthenticated(true);
  }, []);

  if (!isAuthenticated) {
    return <LoginGate onAuthenticated={handleAuthenticated} />;
  }

  return <MainShell />;
}
