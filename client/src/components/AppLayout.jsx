import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Navbar from './Navbar.jsx';
import Sidebar from './Sidebar.jsx';
import useSocket from '../hooks/useSocket.js';

export default function AppLayout() {
  const { token } = useAuth();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  useSocket(token);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen">
      <Navbar onMenuClick={() => setMobileMenuOpen((open) => !open)} mobileMenuOpen={mobileMenuOpen} />
      <div className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-7xl flex-col md:flex-row">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((collapsed) => !collapsed)}
          mobileOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />
        <main className="min-w-0 flex-1 px-4 py-7 sm:px-6 lg:px-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
