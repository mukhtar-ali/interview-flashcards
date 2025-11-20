import { Link, Outlet, ScrollRestoration } from '@tanstack/router';
import { TanStackRouterDevtools } from '@tanstack/router-devtools';
import clsx from 'clsx';

import { QueryProvider } from '../providers/Query';
import '../styles.css';
import { ToastViewport } from '../../components/ui/Toast';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  clsx('rounded-md px-3 py-2 text-sm font-semibold transition-colors', {
    'bg-sky-600 text-white': isActive,
    'text-slate-200 hover:bg-slate-800 hover:text-white': !isActive
  });

export const Route = () => {
  return (
    <QueryProvider>
      <ScrollRestoration />
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <header className="border-b border-slate-800 bg-slate-900/80">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <Link to="/" className="text-lg font-bold text-slate-100">
              Flash Cards
            </Link>
            <nav className="flex items-center gap-2">
              <Link to="/" className={navLinkClass}>
                Flash Mode
              </Link>
              <Link to="/manage" className={navLinkClass}>
                Manage
              </Link>
              <Link to="/import-export" className={navLinkClass}>
                Import/Export
              </Link>
              <Link to="/about" className={navLinkClass}>
                About
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto flex max-w-6xl flex-col items-center px-4 py-8">
          <Outlet />
        </main>
        <footer className="border-t border-slate-800 bg-slate-900/60 py-4 text-center text-xs text-slate-500">
          Built with TanStack Start, React, and Express.
        </footer>
      </div>
      <ToastViewport />
      {import.meta.env.DEV ? <TanStackRouterDevtools position="bottom-right" /> : null}
    </QueryProvider>
  );
};

Route.preload = () => Promise.resolve();
