import React, { useState } from 'react';
import { format } from 'date-fns';
import {
  Bus,
  CalendarRange,
  ChevronDown,
  Compass,
  Download,
  Droplets,
  FileDown,
  Images,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogIn,
  MapPin,
  MessageSquareQuote,
  Moon,
  Printer,
  RefreshCw,
  Sun,
  Users,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import {
  AppTheme,
  ConnectionStatus,
  DashboardAnalytics,
  PageId,
  StudentResponse,
} from '../types/dashboard';
import {
  exportAccommodationCsv,
  exportDateAvailabilityCsv,
  exportDestinationsCsv,
  exportFilteredResponsesCsv,
  exportSuggestionsCsv,
  exportTransportCsv,
} from '../utils/export';

export interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  requiresAdmin: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, requiresAdmin: false },
  { id: 'places', label: 'Places Guide', icon: Images, requiresAdmin: false },
  { id: 'dates', label: 'Date Availability', icon: CalendarRange, requiresAdmin: true },
  { id: 'destinations', label: 'Destination Analysis', icon: MapPin, requiresAdmin: true },
  { id: 'travel', label: 'Travel & Accommodation', icon: Bus, requiresAdmin: true },
  { id: 'voices', label: 'Student Voices', icon: MessageSquareQuote, requiresAdmin: true },
  { id: 'responses', label: 'Student Responses', icon: Users, requiresAdmin: true },
];

interface SidebarProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  isAdmin: boolean;
  onOpenAdminLogin: () => void;
  onOpenChangePassword: () => void;
  onLock: () => void;
  totalCount: number;
  suggestionCount: number;
  status: ConnectionStatus;
  lastSynced: Date | null;
  isRefreshing: boolean;
  onRefresh: () => void;
  theme: AppTheme;
  onSelectTheme: (next: AppTheme) => void;
  onExportPdf: () => void;
  isExportingPdf: boolean;
  hasData: boolean;
  filteredResponses: StudentResponse[];
  analytics: DashboardAnalytics;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onSelectPage,
  collapsed,
  mobileOpen,
  onCloseMobile,
  isAdmin,
  onOpenAdminLogin,
  onOpenChangePassword,
  onLock,
  totalCount,
  suggestionCount,
  status,
  lastSynced,
  isRefreshing,
  onRefresh,
  theme,
  onSelectTheme,
  onExportPdf,
  isExportingPdf,
  hasData,
  filteredResponses,
  analytics,
}) => {
  const [mobileCsvOpen, setMobileCsvOpen] = useState(false);

  const isConnected =
    status === 'connected' || (status === 'syncing' && lastSynced !== null);
  const statusText =
    status === 'syncing'
      ? 'Syncing...'
      : status === 'error'
      ? 'Offline'
      : isConnected
      ? 'Live (10m auto)'
      : 'Connecting...';

  const statusColorClass =
    status === 'error'
      ? 'text-rose-700 blue:text-amber-700 dark:text-amber-300'
      : status === 'syncing'
      ? 'text-teal-600 blue:text-blue-600 dark:text-teal-400'
      : 'text-emerald-700 blue:text-emerald-700 dark:text-emerald-400';

  const renderNavContent = (isMobileDrawer: boolean) => {
    const isCollapsed = !isMobileDrawer && collapsed;

    return (
      <div className="flex h-full flex-col justify-between overflow-y-auto bg-[#f6fbf8] blue:bg-white dark:bg-[#0b1815]">
        <div>
          {isMobileDrawer && (
            <div className="border-b border-emerald-900/10 px-3.5 py-3 blue:border-blue-100 dark:border-emerald-800/45">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSelectPage('overview');
                    onCloseMobile();
                  }}
                  className="flex min-w-0 items-center gap-2.5 text-left"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-xs blue:from-blue-600 blue:to-sky-500">
                    <Compass className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block truncate text-sm font-bold tracking-tight text-emerald-950 blue:text-blue-950 dark:text-emerald-50">
                      Chalo Trip Pe Araku
                    </span>
                    <span className="block text-[11px] text-emerald-700/80 blue:text-slate-500 dark:text-emerald-300/80">
                      Trip Analytics &amp; Planner
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close navigation menu"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-emerald-700 hover:bg-emerald-100/70 blue:text-blue-700 blue:hover:bg-blue-50 dark:text-emerald-300 dark:hover:bg-emerald-900/40"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Mobile Live Sync Status Strip */}
              <div className="mt-2.5 flex items-center justify-between rounded-lg border border-emerald-900/10 bg-white/80 px-2.5 py-1.5 text-[11px] blue:border-blue-100 blue:bg-blue-50/50 dark:border-emerald-800/45 dark:bg-[#071310]">
                <span className={`inline-flex items-center gap-1.5 font-semibold ${statusColorClass}`}>
                  {status === 'error' ? (
                    <WifiOff className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <Wifi className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>{statusText}</span>
                </span>
                {lastSynced && (
                  <span className="araku-num text-[11px] text-emerald-800/70 blue:text-slate-500 dark:text-emerald-300/70">
                    {format(lastSynced, 'HH:mm')}
                  </span>
                )}
              </div>
            </div>
          )}

          <nav className="space-y-1 p-3" aria-label="Primary navigation">
            {!isCollapsed && (
              <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800/55 blue:text-blue-700/60 dark:text-emerald-300/55">
                Dashboard Sections
              </div>
            )}
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              const isLocked = item.requiresAdmin && !isAdmin;
              const countHint =
                isAdmin && item.id === 'responses' && totalCount > 0
                  ? totalCount
                  : isAdmin && item.id === 'voices' && suggestionCount > 0
                  ? suggestionCount
                  : null;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectPage(item.id);
                    if (isMobileDrawer) onCloseMobile();
                  }}
                  title={isCollapsed ? item.label : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150 whitespace-nowrap ${
                    isCollapsed ? 'justify-center px-2' : 'justify-between'
                  } ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm blue:bg-blue-600'
                      : 'text-emerald-900/80 hover:translate-x-0.5 hover:bg-emerald-100/80 hover:text-emerald-950 blue:text-slate-700 blue:hover:bg-blue-50 blue:hover:text-blue-900 dark:text-emerald-200/80 dark:hover:bg-emerald-900/45 dark:hover:text-emerald-50'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </span>

                  {!isCollapsed && isLocked && (
                    <Lock
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isActive ? 'text-white/80' : 'text-emerald-700/50 blue:text-blue-400 dark:text-emerald-400/50'
                      }`}
                      aria-label="Admin password required"
                    />
                  )}

                  {!isCollapsed && !isLocked && countHint !== null && (
                    <span
                      className={`araku-num rounded px-1.5 py-0.5 text-xs font-bold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-emerald-100 text-emerald-800 blue:bg-blue-100 blue:text-blue-800 dark:bg-emerald-900/60 dark:text-emerald-200'
                      }`}
                    >
                      {countHint}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Mobile Drawer Features & Quick Tools */}
          {isMobileDrawer && (
            <div className="space-y-2 border-t border-emerald-900/10 p-3 blue:border-blue-100 dark:border-emerald-800/45">
              <div className="px-3 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800/55 blue:text-blue-700/60 dark:text-emerald-300/55">
                Quick Tools &amp; Exports
              </div>

              <button
                type="button"
                disabled={!hasData || isExportingPdf}
                onClick={() => {
                  onExportPdf();
                  onCloseMobile();
                }}
                className="flex min-h-[40px] w-full items-center gap-3 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-all hover:bg-emerald-700 disabled:opacity-50 blue:bg-blue-600 blue:hover:bg-blue-700"
              >
                <FileDown className="h-4 w-4 shrink-0" />
                <span>{isExportingPdf ? 'Generating PDF...' : 'Export Executive PDF'}</span>
              </button>

              {isAdmin && (
                <div>
                  <button
                    type="button"
                    disabled={totalCount === 0}
                    onClick={() => setMobileCsvOpen((v) => !v)}
                    className="flex min-h-[40px] w-full items-center justify-between gap-2 rounded-lg border border-emerald-900/12 bg-white px-3 py-2 text-xs font-medium text-emerald-900 transition-colors hover:bg-emerald-50 disabled:opacity-50 blue:border-blue-200 blue:bg-white blue:text-blue-900 blue:hover:bg-blue-50 dark:border-emerald-800/50 dark:bg-[#0e1e1a] dark:text-emerald-100"
                  >
                    <span className="flex items-center gap-3">
                      <Download className="h-4 w-4 shrink-0" />
                      <span>CSV Exports &amp; Print</span>
                    </span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${
                        mobileCsvOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {mobileCsvOpen && (
                    <div className="mt-1 space-y-1 rounded-lg border border-emerald-900/10 bg-white/90 p-1.5 text-xs blue:border-blue-200 blue:bg-blue-50/40 dark:border-emerald-800/45 dark:bg-[#071310]">
                      <button
                        type="button"
                        onClick={() => {
                          exportFilteredResponsesCsv(filteredResponses);
                          onCloseMobile();
                        }}
                        className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-emerald-950 hover:bg-emerald-50 blue:text-slate-800 blue:hover:bg-blue-100/70 dark:text-emerald-100 dark:hover:bg-emerald-900/40"
                      >
                        <span>Filtered Responses</span>
                        <span className="araku-num-chip text-[10px]">
                          {filteredResponses.length}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          exportDestinationsCsv(analytics);
                          onCloseMobile();
                        }}
                        className="flex w-full items-center rounded-md px-2.5 py-2 text-left text-emerald-950 hover:bg-emerald-50 blue:text-slate-800 blue:hover:bg-blue-100/70 dark:text-emerald-100 dark:hover:bg-emerald-900/40"
                      >
                        Destination Popularity CSV
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          exportDateAvailabilityCsv(analytics);
                          onCloseMobile();
                        }}
                        className="flex w-full items-center rounded-md px-2.5 py-2 text-left text-emerald-950 hover:bg-emerald-50 blue:text-slate-800 blue:hover:bg-blue-100/70 dark:text-emerald-100 dark:hover:bg-emerald-900/40"
                      >
                        Date Availability CSV
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          exportTransportCsv(analytics);
                          onCloseMobile();
                        }}
                        className="flex w-full items-center rounded-md px-2.5 py-2 text-left text-emerald-950 hover:bg-emerald-50 blue:text-slate-800 blue:hover:bg-blue-100/70 dark:text-emerald-100 dark:hover:bg-emerald-900/40"
                      >
                        Transport Preferences CSV
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          exportAccommodationCsv(analytics);
                          onCloseMobile();
                        }}
                        className="flex w-full items-center rounded-md px-2.5 py-2 text-left text-emerald-950 hover:bg-emerald-50 blue:text-slate-800 blue:hover:bg-blue-100/70 dark:text-emerald-100 dark:hover:bg-emerald-900/40"
                      >
                        Accommodation CSV
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          exportSuggestionsCsv(filteredResponses);
                          onCloseMobile();
                        }}
                        className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-emerald-950 hover:bg-emerald-50 blue:text-slate-800 blue:hover:bg-blue-100/70 dark:text-emerald-100 dark:hover:bg-emerald-900/40"
                      >
                        <span>Student Suggestions CSV</span>
                        <span className="araku-num-chip text-[10px]">
                          {suggestionCount}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onCloseMobile();
                          window.print();
                        }}
                        className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left font-medium text-emerald-950 hover:bg-emerald-50 blue:text-slate-800 blue:hover:bg-blue-100/70 dark:text-emerald-100 dark:hover:bg-emerald-900/40"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        <span>Print Dashboard</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                disabled={isRefreshing || status === 'syncing'}
                onClick={onRefresh}
                className="flex min-h-[40px] w-full items-center gap-3 rounded-lg border border-emerald-900/12 bg-white px-3 py-2 text-xs font-medium text-emerald-900 transition-colors hover:bg-emerald-50 disabled:opacity-60 blue:border-blue-200 blue:bg-white blue:text-blue-900 blue:hover:bg-blue-50 dark:border-emerald-800/50 dark:bg-[#0e1e1a] dark:text-emerald-100 dark:hover:bg-emerald-900/40"
              >
                <RefreshCw
                  className={`h-4 w-4 shrink-0 ${
                    isRefreshing || status === 'syncing' ? 'animate-spin' : ''
                  }`}
                />
                <span>
                  {isRefreshing || status === 'syncing'
                    ? 'Syncing Survey Data...'
                    : 'Refresh Data Now'}
                </span>
              </button>

              {/* 3-Theme Picker inside Mobile Drawer */}
              <div>
                <div className="px-1 pb-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800/55 blue:text-blue-700/60 dark:text-emerald-300/55">
                  Theme Mode
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSelectTheme('light')}
                    className={`flex items-center justify-center gap-1 rounded-lg border py-2 text-[11px] font-semibold transition-all ${
                      theme === 'light'
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-emerald-900/12 bg-white text-emerald-900 blue:border-blue-200 blue:text-slate-700 dark:border-emerald-800/50 dark:bg-[#0e1e1a] dark:text-emerald-200'
                    }`}
                  >
                    <Sun className="h-3.5 w-3.5" />
                    <span>Green</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTheme('blue')}
                    className={`flex items-center justify-center gap-1 rounded-lg border py-2 text-[11px] font-semibold transition-all ${
                      theme === 'blue'
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-emerald-900/12 bg-white text-emerald-900 blue:border-blue-200 blue:text-slate-700 dark:border-emerald-800/50 dark:bg-[#0e1e1a] dark:text-emerald-200'
                    }`}
                  >
                    <Droplets className="h-3.5 w-3.5" />
                    <span>Blue</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTheme('dark')}
                    className={`flex items-center justify-center gap-1 rounded-lg border py-2 text-[11px] font-semibold transition-all ${
                      theme === 'dark'
                        ? 'border-emerald-600 bg-emerald-700 text-white'
                        : 'border-emerald-900/12 bg-white text-emerald-900 blue:border-blue-200 blue:text-slate-700 dark:border-emerald-800/50 dark:bg-[#0e1e1a] dark:text-emerald-200'
                    }`}
                  >
                    <Moon className="h-3.5 w-3.5" />
                    <span>Dark</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-1 border-t border-emerald-900/10 p-3 blue:border-blue-100 dark:border-emerald-800/45">
          {isAdmin ? (
            <>
              <button
                type="button"
                onClick={() => {
                  onOpenChangePassword();
                  if (isMobileDrawer) onCloseMobile();
                }}
                title={isCollapsed ? 'Update Password' : undefined}
                className={`flex min-h-[40px] w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-emerald-800 transition-all hover:bg-emerald-100/80 hover:text-emerald-950 blue:text-blue-800 blue:hover:bg-blue-50 dark:text-emerald-200 dark:hover:bg-emerald-900/45 ${
                  isCollapsed ? 'justify-center px-2' : ''
                }`}
              >
                <KeyRound className="h-4 w-4 shrink-0" />
                {!isCollapsed && <span className="truncate">Update Password</span>}
              </button>

              <button
                type="button"
                onClick={() => {
                  onLock();
                  if (isMobileDrawer) onCloseMobile();
                }}
                title={isCollapsed ? 'Lock Admin Access' : undefined}
                className={`flex min-h-[40px] w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-rose-700 transition-all hover:bg-rose-50 blue:text-amber-800 blue:hover:bg-yellow-100/70 dark:text-amber-300 dark:hover:bg-amber-950/40 ${
                  isCollapsed ? 'justify-center px-2' : ''
                }`}
              >
                <Lock className="h-4 w-4 shrink-0" />
                {!isCollapsed && <span className="truncate">Lock Admin Access</span>}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                onOpenAdminLogin();
                if (isMobileDrawer) onCloseMobile();
              }}
              title={isCollapsed ? 'Admin Sign In' : undefined}
              className={`flex min-h-[40px] w-full items-center gap-3 rounded-lg bg-emerald-600/10 px-3 py-2 text-xs font-semibold text-emerald-800 transition-all hover:bg-emerald-600 hover:text-white blue:bg-yellow-100 blue:text-blue-900 blue:hover:bg-blue-600 blue:hover:text-white dark:bg-emerald-900/40 dark:text-emerald-200 dark:hover:bg-emerald-600 dark:hover:text-white ${
                isCollapsed ? 'justify-center px-2' : ''
              }`}
            >
              <LogIn className="h-4 w-4 shrink-0" />
              {!isCollapsed && <span className="truncate">Admin Sign In</span>}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 border-r border-emerald-900/10 transition-[width] duration-200 blue:border-blue-200 dark:border-emerald-800/45 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="sticky top-14 h-[calc(100vh-3.5rem)]">
          {renderNavContent(false)}
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-emerald-950/55 backdrop-blur-[1px] blue:bg-blue-950/45"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-76 max-w-[85vw] border-r border-emerald-900/15 bg-[#f6fbf8] shadow-xl blue:border-blue-200 blue:bg-white dark:border-emerald-800/45 dark:bg-[#0b1815]">
            {renderNavContent(true)}
          </div>
        </div>
      )}
    </>
  );
};
