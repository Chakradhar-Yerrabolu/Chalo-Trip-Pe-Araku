import { useCallback, useEffect, useRef, useState } from 'react';
import { ConnectionStatus, StudentResponse } from '../types/dashboard';
import { ColumnIndexMap } from '../utils/columnDetector';
import { parseSurveyCsv } from '../utils/csvParser';
import {
  fetchAdminCsv,
  fetchPublicOverview,
  PublicOverviewPayload,
} from '../utils/googleSheets';

// Auto-fetch every 10 minutes
const REFRESH_INTERVAL_MS = 10 * 60 * 1000;

export interface UseGoogleSheetResult {
  publicOverview: PublicOverviewPayload | null;
  responses: StudentResponse[];
  columnMap: ColumnIndexMap | null;
  status: ConnectionStatus;
  error: string | null;
  lastSynced: Date | null;
  isInitialLoading: boolean;
  isRefreshing: boolean;
  refreshNow: () => Promise<void>;
}

export function useGoogleSheet(
  authToken: string | null,
  onUnauthorized?: () => void
): UseGoogleSheetResult {
  const [publicOverview, setPublicOverview] =
    useState<PublicOverviewPayload | null>(null);
  const [responses, setResponses] = useState<StudentResponse[]>([]);
  const [columnMap, setColumnMap] = useState<ColumnIndexMap | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);

  const inFlightRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const performSync = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setStatus('syncing');
    setError(null);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const overview = await fetchPublicOverview(controller.signal);
      setPublicOverview(overview);

      if (authToken) {
        const csvText = await fetchAdminCsv(authToken, controller.signal);
        const parsed = parseSurveyCsv(csvText);
        setResponses(parsed.responses);
        setColumnMap(parsed.columnMap);
      } else {
        setResponses([]);
        setColumnMap(null);
      }

      setLastSynced(new Date());
      setStatus('connected');
      setHasLoadedOnce(true);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to synchronize trip data right now.';
      if (message.toLowerCase().includes('session expired')) {
        onUnauthorized?.();
      }
      setError(message);
      setStatus('error');
    } finally {
      inFlightRef.current = false;
      abortControllerRef.current = null;
    }
  }, [authToken, onUnauthorized]);

  // Initial load & re-sync whenever auth state changes (lock/unlock)
  useEffect(() => {
    if (!authToken) {
      setResponses([]);
      setColumnMap(null);
    }
    void performSync();
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [authToken, performSync]);

  // Auto-fetch every 10 minutes
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!inFlightRef.current && document.visibilityState !== 'hidden') {
        void performSync();
      }
    }, REFRESH_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [performSync]);

  return {
    publicOverview,
    responses,
    columnMap,
    status,
    error,
    lastSynced,
    isInitialLoading: !hasLoadedOnce && status === 'syncing',
    isRefreshing: hasLoadedOnce && status === 'syncing',
    refreshNow: performSync,
  };
}
