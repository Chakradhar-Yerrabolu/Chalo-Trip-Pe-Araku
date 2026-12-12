import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { AdminPasswordModal } from './components/AdminPasswordModal';
import {
  BudgetPricingConfig,
  computeStudentBudgetSummary,
  DEFAULT_BUDGET_PRICING,
  loadSavedPricing,
  savePricingToStorage,
} from './components/BudgetCalculator';
import {
  ChartDrilldownSelection,
  ChartStudentsModal,
} from './components/ChartStudentsModal';
import { ExportMenu } from './components/ExportMenu';
import { GlobalFilters } from './components/GlobalFilters';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { AdminLoginModal } from './components/LoginGate';
import { Navbar } from './components/Navbar';
import { PdfReportRenderer } from './components/PdfReportRenderer';
import { NAV_ITEMS, Sidebar } from './components/Sidebar';
import { StudentDetail } from './components/StudentDetail';
import { useDashboardData } from './hooks/useDashboardData';
import { useFilters } from './hooks/useFilters';
import { useGoogleSheet } from './hooks/useGoogleSheet';
import { DateAvailability } from './pages/DateAvailability';
import { DestinationAnalysis } from './pages/DestinationAnalysis';
import { Overview } from './pages/Overview';
import { PlacesGuide } from './pages/PlacesGuide';
import { StudentResponses } from './pages/StudentResponses';
import { StudentVoices } from './pages/StudentVoices';
import { TravelAccommodation } from './pages/TravelAccommodation';
import { AppTheme, PageId, StudentResponse } from './types/dashboard';
import { exportExecutivePdf } from './utils/pdfExport';

const THEME_STORAGE_KEY = 'chalo_araku_theme_v1';

function getInitialTheme(): AppTheme {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light' || saved === 'blue') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

export default function App() {
  // Admin session token held strictly in memory (never localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [activePage, setActivePage] = useState<PageId>('overview');
  const [pendingPage, setPendingPage] = useState<PageId | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginTargetDesc, setLoginTargetDesc] = useState<string | undefined>(undefined);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentResponse | null>(null);
  const [chartDrilldown, setChartDrilldown] =
    useState<ChartDrilldownSelection | null>(null);
  const [budgetPricing, setBudgetPricing] = useState<BudgetPricingConfig>(() =>
    loadSavedPricing()
  );
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [theme, setTheme] = useState<AppTheme>(getInitialTheme);

  const pdfReportRef = useRef<HTMLDivElement | null>(null);
  const isAdmin = Boolean(authToken);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'theme-blue');
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'blue') {
      root.classList.add('theme-blue');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  const handleLock = useCallback(() => {
    setAuthToken(null);
    setActivePage((curr) => (curr === 'places' ? 'places' : 'overview'));
    setPendingPage(null);
    setSelectedStudent(null);
    setChartDrilldown(null);
    setChangePasswordOpen(false);
  }, []);

  const {
    publicOverview,
    responses,
    status,
    error,
    lastSynced,
    isInitialLoading,
    isRefreshing,
    refreshNow,
  } = useGoogleSheet(authToken, handleLock);

  const { filters, setFilter, resetFilters, isFiltered } = useFilters();
  const { filteredResponses, analytics, filterOptions } = useDashboardData(
    responses,
    filters
  );

  const budgetSummary = useMemo(
    () =>
      isAdmin
        ? computeStudentBudgetSummary(filteredResponses, budgetPricing)
        : null,
    [isAdmin, filteredResponses, budgetPricing]
  );

  const handleResetPricing = useCallback(() => {
    setBudgetPricing(DEFAULT_BUDGET_PRICING);
    savePricingToStorage(DEFAULT_BUDGET_PRICING);
  }, []);

  const handleSelectPage = useCallback(
    (page: PageId) => {
      const navItem = NAV_ITEMS.find((item) => item.id === page);
      if (navItem?.requiresAdmin && !authToken) {
        setPendingPage(page);
        setLoginTargetDesc(navItem.label);
        setLoginModalOpen(true);
        return;
      }
      setActivePage(page);
    },
    [authToken]
  );

  const handleOpenAdminLogin = useCallback((description?: string) => {
    setPendingPage(null);
    setLoginTargetDesc(description);
    setLoginModalOpen(true);
  }, []);

  const handleAuthenticated = useCallback(
    (token: string) => {
      setAuthToken(token);
      setLoginModalOpen(false);
      setLoginTargetDesc(undefined);
      if (pendingPage) {
        setActivePage(pendingPage);
        setPendingPage(null);
      }
    },
    [pendingPage]
  );

  const handleExportPdf = useCallback(async () => {
    if (!pdfReportRef.current || isExportingPdf) return;
    setPdfError(null);
    setIsExportingPdf(true);
    try {
      await exportExecutivePdf(pdfReportRef.current);
    } catch {
      setPdfError('Could not generate the PDF report right now. Please try again.');
    } finally {
      setIsExportingPdf(false);
    }
  }, [isExportingPdf]);

  const hasData = isAdmin
    ? responses.length > 0 || Boolean(publicOverview)
    : Boolean(publicOverview);
  const showHardError = !hasData && status === 'error' && error && activePage !== 'places';
  const showSyncWarning = hasData && status === 'error' && error;
  const totalAllCount = isAdmin
    ? responses.length || publicOverview?.totalResponses || 0
    : publicOverview?.totalResponses || 0;

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#eef6f1] text-emerald-950 transition-colors blue:bg-[#edf4ff] blue:text-slate-900 dark:bg-[#071310] dark:text-emerald-50">
      <Navbar
        activePage={activePage}
        status={status}
        lastSynced={lastSynced}
        isRefreshing={isRefreshing}
        onRefresh={() => void refreshNow()}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebarCollapse={() => setSidebarCollapsed((c) => !c)}
        theme={theme}
        onSelectTheme={setTheme}
        onExportPdf={() => void handleExportPdf()}
        isExportingPdf={isExportingPdf}
        hasData={hasData}
        isAdmin={isAdmin}
        onOpenAdminLogin={() => handleOpenAdminLogin()}
        onOpenChangePassword={() => setChangePasswordOpen(true)}
        onLock={handleLock}
        exportMenu={
          isAdmin ? (
            <ExportMenu
              filteredResponses={filteredResponses}
              analytics={analytics}
              disabled={responses.length === 0}
            />
          ) : undefined
        }
      />

      <div className="flex min-w-0 flex-1">
        <Sidebar
          activePage={activePage}
          onSelectPage={handleSelectPage}
          collapsed={sidebarCollapsed}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          isAdmin={isAdmin}
          onOpenAdminLogin={() => handleOpenAdminLogin()}
          onOpenChangePassword={() => setChangePasswordOpen(true)}
          onLock={handleLock}
          totalCount={responses.length}
          suggestionCount={analytics.suggestions.totalWithSuggestions}
          status={status}
          lastSynced={lastSynced}
          isRefreshing={isRefreshing}
          onRefresh={() => void refreshNow()}
          theme={theme}
          onSelectTheme={setTheme}
          onExportPdf={() => void handleExportPdf()}
          isExportingPdf={isExportingPdf}
          hasData={hasData}
          filteredResponses={filteredResponses}
          analytics={analytics}
        />

        <main className="mx-auto w-full min-w-0 max-w-[1440px] flex-1 space-y-5 p-3 sm:space-y-6 sm:p-6">
          {pdfError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 blue:border-yellow-300 blue:bg-yellow-50 blue:text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200"
            >
              <span>{pdfError}</span>
              <button
                type="button"
                onClick={() => setPdfError(null)}
                className="font-medium underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {showSyncWarning && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 blue:border-yellow-300 blue:bg-yellow-50 blue:text-amber-950 dark:border-amber-900/70 dark:bg-amber-950/50 dark:text-amber-200"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  Background refresh failed ({error}). Previously loaded analytics are preserved.
                </span>
              </div>
              <button
                type="button"
                onClick={() => void refreshNow()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-medium text-amber-900 hover:bg-amber-100 blue:border-blue-200 blue:text-blue-900 blue:hover:bg-blue-50 dark:border-amber-800 dark:bg-[#0e1e1a] dark:text-amber-200"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Retry Sync</span>
              </button>
            </div>
          )}

          {/* Global student-level filters are available strictly to authenticated admins */}
          {isAdmin && responses.length > 0 && activePage !== 'places' && (
            <GlobalFilters
              filters={filters}
              onFilterChange={setFilter}
              onReset={resetFilters}
              isFiltered={isFiltered}
              totalCount={responses.length}
              filteredCount={filteredResponses.length}
              options={filterOptions}
            />
          )}

          {activePage === 'places' && (
            <PlacesGuide
              theme={theme}
              onNavigateBudget={() => handleSelectPage('travel')}
            />
          )}

          {activePage !== 'places' && isInitialLoading && <LoadingSkeleton />}

          {showHardError && (
            <div className="mx-auto max-w-lg rounded-xl border border-rose-200 bg-white p-6 text-center blue:border-blue-200 dark:border-amber-700/60 dark:bg-[#0e1e1a]">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-rose-50 text-rose-600 blue:bg-yellow-50 blue:text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-emerald-950 blue:text-blue-950 dark:text-emerald-50">
                Could not load trip analytics
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-emerald-800/75 blue:text-slate-600 dark:text-emerald-300/75">
                {error}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void refreshNow()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700 blue:bg-blue-600 blue:hover:bg-blue-700"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Try Again</span>
                </button>
              </div>
            </div>
          )}

          {activePage !== 'places' && hasData && (
            <>
              {(activePage === 'overview' || !isAdmin) && (
                <Overview
                  analytics={isAdmin && responses.length > 0 ? analytics : null}
                  publicOverview={publicOverview}
                  filteredResponses={filteredResponses}
                  totalAllCount={totalAllCount}
                  isFiltered={isAdmin && isFiltered}
                  isAdmin={isAdmin}
                  theme={theme}
                  onResetFilters={resetFilters}
                  onNavigate={handleSelectPage}
                  onInspectStudents={setChartDrilldown}
                  onRequireAdmin={(desc) => handleOpenAdminLogin(desc)}
                />
              )}

              {isAdmin && activePage === 'dates' && (
                <DateAvailability
                  analytics={analytics}
                  responses={filteredResponses}
                  theme={theme}
                  onSelectStudent={setSelectedStudent}
                  onInspectStudents={setChartDrilldown}
                />
              )}

              {isAdmin && activePage === 'destinations' && (
                <DestinationAnalysis
                  analytics={analytics}
                  responses={filteredResponses}
                  theme={theme}
                  onSelectStudent={setSelectedStudent}
                  onInspectStudents={setChartDrilldown}
                />
              )}

              {isAdmin && activePage === 'travel' && (
                <TravelAccommodation
                  analytics={analytics}
                  responses={filteredResponses}
                  isFiltered={isFiltered}
                  theme={theme}
                  pricing={budgetPricing}
                  onPricingChange={(next) => {
                    setBudgetPricing(next);
                    savePricingToStorage(next);
                  }}
                  onResetPricing={handleResetPricing}
                  onInspectStudents={setChartDrilldown}
                />
              )}

              {isAdmin && activePage === 'voices' && (
                <StudentVoices
                  analytics={analytics}
                  onSelectStudent={setSelectedStudent}
                />
              )}

              {isAdmin && activePage === 'responses' && (
                <StudentResponses
                  responses={filteredResponses}
                  totalAllCount={responses.length}
                  isFiltered={isFiltered}
                  onResetFilters={resetFilters}
                  onSelectStudent={setSelectedStudent}
                />
              )}
            </>
          )}
        </main>
      </div>

      <AdminLoginModal
        isOpen={loginModalOpen}
        onClose={() => {
          setLoginModalOpen(false);
          setPendingPage(null);
          setLoginTargetDesc(undefined);
        }}
        onAuthenticated={handleAuthenticated}
        targetDescription={loginTargetDesc}
      />

      {authToken && (
        <AdminPasswordModal
          isOpen={changePasswordOpen}
          onClose={() => setChangePasswordOpen(false)}
          authToken={authToken}
          onTokenUpdated={setAuthToken}
        />
      )}

      {isAdmin && (
        <ChartStudentsModal
          selection={chartDrilldown}
          onClose={() => setChartDrilldown(null)}
          onSelectStudent={setSelectedStudent}
        />
      )}

      {isAdmin && (
        <StudentDetail
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
        />
      )}

      {hasData && (
        <PdfReportRenderer
          reportRef={pdfReportRef}
          analytics={isAdmin && responses.length > 0 ? analytics : null}
          publicOverview={publicOverview}
          totalAllCount={totalAllCount}
          filteredCount={filteredResponses.length}
          filters={filters}
          isFiltered={isAdmin && isFiltered}
          isAdmin={isAdmin}
          budgetSummary={budgetSummary}
        />
      )}
    </div>
  );
}
