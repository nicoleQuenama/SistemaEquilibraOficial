import React from 'react';
import type { ReactNode } from 'react';
import Header from '../layout/header';

interface AppLayoutProps {
  children: ReactNode;
  onLogout: () => void;
  userName?: string;
}

export default function AppLayout({ 
  children, 
  onLogout,
  userName = "Dr. Especialista",
}: AppLayoutProps) {
  
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-bg-main)' }}>
      
      <Header onLogout={onLogout} userName={userName} />

      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem' }}>
        {children}
      </main>

    </div>
  );
}