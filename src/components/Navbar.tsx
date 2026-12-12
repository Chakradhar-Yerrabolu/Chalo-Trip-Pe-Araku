import React from 'react';
import { format } from 'date-fns';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Droplets,
  FileDown,
  KeyRound,
  Lock,
  LogIn,
  Menu,
  Moon,
  RefreshCw,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { AppTheme, ConnectionStatus, PageId } from '../types/dashboard';
import { NAV_ITEMS } from './Sidebar';

interface NavbarProps {
  activePage: PageId;
  status: ConnectionStatus;
  lastSynced: Date | null;
  isRefreshing: boolean;
  onRefresh: () => void;
  onOpenMobileMenu: () => void;
  sidebarCollapsed: boolean;
  onToggleSidebarCollapse: () => void;
  theme: AppTheme;
  onSelectTheme: (next: AppTheme) => void;
  onExportPdf: () => void;
  isExportingPdf: boolean;
  hasData: boolean;
  isAdmin: boolean;
  onOpenAdminLogin: () => void;
  onOpenChangePassword: () => void;
  onLock: () => void;
  exportMenu?: React.ReactNode;
}

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  status,
  lastSynced,
  isRefreshing,
  onRefresh,
  onOpenMobileMenu,
  sidebarCollapsed,
  onToggleSidebarCollapse,
  theme,
  onSelectTheme,
  onExportPdf,
  isExportingPdf,
  hasData,
  isAdmin,
  onOpenAdminLogin,
  onOpenChangePassword,
  onLock,
  exportMenu,
}) => {
  const currentPage = NAV_ITEMS.find((item) => item.id === activePage);
  const pageTitle = currentPage?.label ?? 'Overview';

  const isConnected =
    status === 'connected' || (status === 'syncing' && lastSynced !== null);
  const statusText =
    status === 'syncing'
      ? 'Syncing'
      : status === 'error'
      ? 'Offline'
      : isConnected
      ? 'Live'
      : 'Connecting';

  const statusTextClass =
    status === 'error'
      ? 'text-rose-700 blue:text-amber-700 dark:text-amber-300'
      : status === 'syncing'
      ? 'text-teal-600 blue:text-blue-600 dark:text-teal-400'
      : isConnected
      ? 'text-emerald-700 blue:text-emerald-700 dark:text-emerald-400'
      : 'text-emerald-700/60 blue:text-slate-500 dark:text-emerald-300/60';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-emerald-900/12 bg-[#f6fbf8]/95 backdrop-blur-md shadow-xs blue:border-blue-200 blue:bg-white/95 dark:border-emerald-800/50 dark:bg-[#0b1815]/95">
      <div className="flex h-14 items-center justify-between gap-3 px-3 sm:px-5">
        {/* Left: Mobile hamburger + Brand + Desktop current section */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open left navigation bar"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-900/15 bg-white text-emerald-800 transition-colors hover:bg-emerald-50 lg:hidden blue:border-blue-200 blue:bg-white blue:text-blue-700 blue:hover:bg-blue-50 dark:border-emerald-800/50 dark:bg-[#0e1e1a] dark:text-emerald-200 dark:hover:bg-emerald-900/40"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>

          <button
            type="button"
            onClick={onToggleSidebarCollapse}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-900/12 bg-white text-emerald-700 transition-colors hover:border-emerald-400 hover:bg-emerald-50 blue:border-blue-200 blue:bg-white blue:text-blue-700 blue:hover:border-blue-400 blue:hover:bg-blue-50 dark:border-emerald-800/50 dark:bg-[#0e1e1a] dark:text-emerald-300 dark:hover:bg-emerald-900/40"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>

          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-xs blue:from-blue-600 blue:to-sky-500">
              <Compass className="h-4 w-4" />
            </div>
            <div className="flex min-w-0 items-baseline gap-2.5">
              <span className="truncate text-sm font-bold tracking-tight text-emerald-950 sm:text-base blue:text-blue-950 dark:text-emerald-50">
                Chalo Trip Pe Araku
              </span>
              <span className="hidden lg:inline text-emerald-900/25 blue:text-blue-300 dark:text-emerald-700">
                /
              </span>
              <h1 className="hidden lg:block truncate text-sm font-semibold text-emerald-700 blue:text-blue-600 dark:text-emerald-300">
                {pageTitle}
              </h1>
            </div>
          </div>
        </div>

        {/* Mobile Right: compact status badge only; all actions live in left drawer */}
        <div className="flex items-center gap-2 lg:hidden">
          <span
            className={`inline-flex items-center gap-1 rounded-md border border-emerald-900/10 bg-white/80 px-2 py-1 text-[11px] font-semibold blue:border-blue-200 blue:bg-emerald-50/70 dark:border-emerald-800/50 dark:bg-[#0e1e1a] ${statusTextClass}`}
          >
            {status === 'error' ? (
              <WifiOff className="h-3 w-3 shrink-0" aria-hidden="true" />
            ) : (
              <Wifi className="h-3 w-3 shrink-0" aria-hidden="true" />
            )}
            <span>{statusText}</span>
          </span>
        </div>

        {/* Desktop Right: full coordinator action toolbar */}
        <div className="hidden lg:flex shrink-0 items-center gap-2">
          <div className="hidden xl:flex items-center gap-2 pr-1 text-xs text-emerald-800/70 blue:text-slate-500 dark:text-emerald-300/70">
            <span className={`inline-flex items-center gap-1.5 font-semibold ${statusTextClass}`}>
              {status === 'error' ? (
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{statusText}</span>
            </span>
            {lastSynced && (
              <>
                <span className="text-emerald-900/20 blue:text-slate-300 dark:text-emerald-700" aria-hidden="true">
                  ·
                </span>
                <span className="araku-num whitespace-nowrap">
                  Synced {format(lastSynced, 'HH:mm')} (10m auto)
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onExportPdf}
            disabled={!hasData || isExportingPdf}
            title="Export multi-page Executive PDF (without student advices)"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md disabled:opacity-50 whitespace-nowrap shrink-0 blue:bg-blue-600 blue:hover:bg-blue-700"
          >
            <FileDown className="h-3.5 w-3.5" />
            <span>{isExportingPdf ? 'Exporting...' : 'Export PDF'}</span>
          </button>

          {isAdmin && exportMenu}

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing || status === 'syncing'}
            title="Refresh trip analytics"
            aria-label="Refresh trip analytics"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-900/15 bg-white px-3 text-xs font-medium text-emerald-900 transition-all hover:border-emerald-400 hover:bg-emerald-50 disabled:opacity-60 whitespace-nowrap shrink-0 blue:border-blue-200 blue:bg-white blue:text-blue-900 blue:hover:border-blue-400 blue:hover:bg-blue-50 dark:border-emerald-800/50 dark:bg-[#0e1e1a] dark:text-emerald-100 dark:hover:bg-emerald-900/40"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                isRefreshing || status === 'syncing' ? 'animate-spin' : ''
              }`}
            />
            <span>Refresh</span>
          </button>

          {/* 3-Theme Switcher: Green Light / Ocean Blue / Forest Dark */}
          <div
            role="group"
            aria-label="Color theme switcher"
            className="inline-flex h-9 items-center rounded-lg border border-emerald-900/15 bg-white p-0.5 blue:border-blue-200 blue:bg-blue-50/70 dark:border-emerald-800/50 dark:bg-[#0e1e1a]"
          >
            <button
              type="button"
              onClick={() => onSelectTheme('light')}
              title="Araku Green Light Theme"
              aria-label="Araku Green Light Theme"
              className={`inline-flex h-7.5 items-center gap-1 rounded-md px-2 text-[11px] font-semibold transition-all whitespace-nowrap ${
                theme === 'light'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-emerald-800/75 hover:text-emerald-950 blue:text-slate-600 blue:hover:text-blue-900 dark:text-emerald-300/75 dark:hover:text-emerald-50'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              <span>Green</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTheme('blue')}
              title="Blue, White & Soft Yellow Theme"
              aria-label="Blue Theme"
              className={`inline-flex h-7.5 items-center gap-1 rounded-md px-2 text-[11px] font-semibold transition-all whitespace-nowrap ${
                theme === 'blue'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-emerald-800/75 hover:text-emerald-950 blue:text-slate-600 dark:text-emerald-300/75 dark:hover:text-emerald-50'
              }`}
            >
              <Droplets className="h-3.5 w-3.5" />
              <span>Blue</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTheme('dark')}
              title="Dark Forest Theme"
              aria-label="Dark Theme"
              className={`inline-flex h-7.5 items-center gap-1 rounded-md px-2 text-[11px] font-semibold transition-all whitespace-nowrap ${
                theme === 'dark'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-emerald-800/75 hover:text-emerald-950 blue:text-slate-600 blue:hover:text-blue-900 dark:text-emerald-300/75'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              <span>Dark</span>
            </button>
          </div>

          {isAdmin ? (
            <>
              <button
                type="button"
                onClick={onOpenChangePassword}
                aria-label="Update admin password"
                title="Update admin password"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-900/15 bg-white text-emerald-800 transition-all hover:border-emerald-400 hover:bg-emerald-50 blue:border-blue-200 blue:bg-white blue:text-blue-700 blue:hover:bg-blue-50 dark:border-emerald-800/50 dark:bg-[#0e1e1a] dark:text-emerald-200 dark:hover:bg-emerald-900/40"
              >
                <KeyRound className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onLock}
                aria-label="Lock admin access"
                title="Lock admin access"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-700 transition-all hover:bg-rose-50 blue:border-yellow-300 blue:bg-yellow-50 blue:text-amber-800 blue:hover:bg-yellow-100 dark:border-amber-700/60 dark:bg-[#0e1e1a] dark:text-amber-300 dark:hover:bg-amber-950/50"
              >
                <Lock className="h-4 w-4" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenAdminLogin}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-600/30 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 transition-all hover:bg-emerald-600 hover:text-white whitespace-nowrap shrink-0 blue:border-blue-300 blue:bg-yellow-50 blue:text-blue-900 blue:hover:bg-blue-600 blue:hover:text-white dark:border-emerald-700/60 dark:bg-emerald-900/40 dark:text-emerald-200 dark:hover:bg-emerald-600 dark:hover:text-white"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Admin Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
