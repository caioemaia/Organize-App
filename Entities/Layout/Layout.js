import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from './utils';
import { Calendar, CheckSquare, Home, Plus, Moon, Sun } from 'lucide-react';
import { ThemeProvider, useTheme } from 'next-themes';

function LayoutContent({ children, currentPageName }) {
  const { theme, setTheme } = useTheme();
  const navItems = [
    { name: 'Início', icon: Home, path: 'Dashboard' },
    { name: 'Agenda', icon: CheckSquare, path: 'Events' },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-slate-950 text-slate-800 dark:text-slate-200 font-sans selection:bg-slate-200 dark:selection:bg-slate-800">
      <div className="flex min-h-screen">
        {/* Sidebar Minimalista */}
        <aside className="w-20 lg:w-64 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 fixed h-full z-10 hidden md:flex flex-col justify-between transition-all duration-300">
          <div>
            <div className="h-20 flex items-center justify-center lg:justify-start lg:px-8">
              <div className="w-8 h-8 bg-slate-900 dark:bg-white rounded-lg flex items-center justify-center text-white dark:text-slate-900 font-bold text-xl">
                O
              </div>
              <span className="ml-3 font-semibold text-lg hidden lg:block text-slate-900 dark:text-white tracking-tight">Organize</span>
            </div>
            
            <nav className="mt-8 px-4 space-y-2">
              {navItems.map((item) => {
                const isActive = currentPageName === item.path;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={createPageUrl(item.path)}
                    className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 group ${
                      isActive 
                        ? 'bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-medium shadow-sm' 
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-slate-900 dark:text-white' : 'text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white'}`} />
                    <span className="ml-3 hidden lg:block">{item.name}</span>
                  </Link>
                );
                })}
                </nav>
                </div>

                <div className="p-4 mb-4">
                <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="w-full flex items-center justify-center lg:justify-start px-4 py-3 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                <span className="ml-3 hidden lg:block font-medium">
                  {theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}
                </span>
                </button>
                </div>
                </aside>

                {/* Mobile Nav */}
                <nav className="md:hidden fixed bottom-0 w-full bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 z-50 flex justify-around p-4 pb-6 shadow-[0_-4px_20px_-4px_rgba(0,0,0,0.05)]">
                {navItems.map((item) => {
                const isActive = currentPageName === item.path;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={createPageUrl(item.path)}
                    className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
                       isActive ? 'text-slate-900 dark:text-white' : 'text-slate-400'
                    }`}
                  >
                    <Icon className={`w-6 h-6 ${isActive ? 'fill-current text-slate-900 dark:text-white' : ''}`} strokeWidth={isActive ? 2.5 : 2} />
                    <span className="text-[10px] mt-1 font-medium">{item.name}</span>
                  </Link>
                );
                })}
                <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="flex flex-col items-center justify-center p-2 rounded-xl text-slate-400"
                >
                {theme === 'dark' ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
                <span className="text-[10px] mt-1 font-medium">Tema</span>
                </button>
                </nav>

        {/* Main Content */}
        <main className="flex-1 md:ml-20 lg:ml-64 p-6 lg:p-12 mb-20 md:mb-0 overflow-y-auto">
          <div className="max-w-5xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function Layout(props) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <LayoutContent {...props} />
    </ThemeProvider>
  );
}