import { useState } from 'react';
import { Sidebar, Navbar } from "../components";

export default function Layout({ children, darkMode, toggleTheme, user, onLogin, onLogout, hideLayout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Si hideLayout est true, afficher uniquement le contenu sans structure
  if (hideLayout) {
    return <>{children}</>;
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
      {/* Navbar */}
      <Navbar
        darkMode={darkMode}
        toggleTheme={toggleTheme}
        user={user}
        onLogin={onLogin}
        onLogout={onLogout}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div className="flex pt-16">
        {/* Sidebar */}
        <div className={`
          fixed top-16 left-0 z-40
          w-64 h-[calc(100vh-4rem)]
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} darkMode={darkMode} />
        </div>

        {/* Overlay mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Contenu principal */}
        <main className={`flex-1 min-h-screen transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-0'}`}>
          {children}
        </main>
      </div>
    </div>
  );
}
