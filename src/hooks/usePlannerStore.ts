import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  PublicationItem,
  PublicationStatus,
  RecordingItem,
  RecordingStatus,
  StorageMode,
  SyncState,
} from '../types/planner';

const LEGACY_PUBLICATIONS_KEY = 'painel-social-media:v1:publications';
const LEGACY_RECORDINGS_KEY = 'painel-social-media:v1:recordings';
const PUBLICATIONS_KEY = 'painel-social-media:v2:publications';
const RECORDINGS_KEY = 'painel-social-media:v2:recordings';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as T;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

async function fetchJsonSafe<T>(url: string): Promise<{ ok: boolean; status: number; data: T | null }> {
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return { ok: false, status: res.status, data: null };
    }
    const data = (await res.json()) as T;
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

export function usePlannerStore() {
  const [publications, setPublications] = useState<PublicationItem[]>([]);
  const [recordings, setRecordings] = useState<RecordingItem[]>([]);
  const [storageMode, setStorageMode] = useState<StorageMode>('loading');
  const [syncState, setSyncState] = useState<SyncState>('idle');
  const [syncError, setSyncError] = useState<string | null>(null);

  const pendingOpsRef = useRef(0);

  const beginSync = () => {
    pendingOpsRef.current += 1;
    setSyncState('saving');
    setSyncError(null);
  };

  const endSync = (errorMessage?: string) => {
    pendingOpsRef.current = Math.max(0, pendingOpsRef.current - 1);
    if (errorMessage) {
      setSyncError(errorMessage);
      setSyncState('error');
    } else if (pendingOpsRef.current === 0) {
      setSyncState('idle');
    }
  };

  const loadData = useCallback(async () => {
    setSyncError(null);
    const [pubRes, recRes] = await Promise.all([
      fetchJsonSafe<{ publications?: PublicationItem[]; error?: string }>('/api/publications'),
      fetchJsonSafe<{ recordings?: RecordingItem[]; error?: string }>('/api/recordings'),
    ]);

    if (
      pubRes.ok &&
      recRes.ok &&
      Array.isArray(pubRes.data?.publications) &&
      Array.isArray(recRes.data?.recordings)
    ) {
      setPublications(pubRes.data.publications);
      setRecordings(recRes.data.recordings);
      setStorageMode('cloud');
      setSyncState('idle');
      return;
    }

    // If API returned a real server error (5xx), stay in cloud mode and show error
    if (pubRes.status >= 500 || recRes.status >= 500) {
      setStorageMode('cloud');
      setSyncState('error');
      setSyncError(
        pubRes.data?.error ??
          recRes.data?.error ??
          'Não foi possível conectar ao banco de dados na Vercel.',
      );
      return;
    }

    // Clean up legacy demo localStorage keys from pre-database versions
    try {
      window.localStorage.removeItem(LEGACY_PUBLICATIONS_KEY);
      window.localStorage.removeItem(LEGACY_RECORDINGS_KEY);
    } catch {
      // ignore
    }

    // Plain local Vite dev server (no /api routes): fall back to localStorage cleanly
    setPublications(loadFromStorage<PublicationItem[]>(PUBLICATIONS_KEY, []));
    setRecordings(
      loadFromStorage<RecordingItem[]>(RECORDINGS_KEY, []).map((rec) => ({
        ...rec,
        status: rec.status ?? 'planejado',
      })),
    );
    setStorageMode('local');
    setSyncState('idle');
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Persist locally only when running in local mode
  useEffect(() => {
    if (storageMode !== 'local') return;
    saveToStorage(PUBLICATIONS_KEY, publications);
  }, [publications, storageMode]);

  useEffect(() => {
    if (storageMode !== 'local') return;
    saveToStorage(RECORDINGS_KEY, recordings);
  }, [recordings, storageMode]);

  const syncRequest = async (
    url: string,
    options: RequestInit,
    fallbackError: string,
  ) => {
    if (storageMode !== 'cloud') return;
    beginSync();
    try {
      const res = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers ?? {}),
        },
      });
      if (!res.ok) {
        let msg = fallbackError;
        try {
          const err = (await res.json()) as { error?: string };
          if (err.error) msg = err.error;
        } catch {
          // ignore
        }
        throw new Error(msg);
      }
      endSync();
    } catch (err) {
      const msg = err instanceof Error ? err.message : fallbackError;
      endSync(msg);
      void loadData();
    }
  };

  const addPublication = (data: Omit<PublicationItem, 'id'>): PublicationItem => {
    const item: PublicationItem = { ...data, id: generateId('pub') };
    setPublications((prev) => [...prev, item]);
    void syncRequest(
      '/api/publications',
      { method: 'POST', body: JSON.stringify(item) },
      'Erro ao salvar publicação no banco.',
    );
    return item;
  };

  const updatePublication = (
    id: string,
    updates: Partial<Omit<PublicationItem, 'id'>>,
  ) => {
    setPublications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item)),
    );
    void syncRequest(
      '/api/publications',
      { method: 'PATCH', body: JSON.stringify({ id, ...updates }) },
      'Erro ao atualizar publicação no banco.',
    );
  };

  const movePublicationStatus = (id: string, status: PublicationStatus) => {
    updatePublication(id, { status });
  };

  const deletePublication = (id: string) => {
    setPublications((prev) => prev.filter((item) => item.id !== id));
    void syncRequest(
      `/api/publications?id=${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      'Erro ao excluir publicação no banco.',
    );
  };

  const duplicatePublication = (id: string): PublicationItem | null => {
    const source = publications.find((p) => p.id === id);
    if (!source) return null;
    const { id: _oldId, ...rest } = source;
    return addPublication({
      ...rest,
      theme: `${source.theme} (cópia)`,
      status: 'proposto',
      // Do not share private blob pathnames between duplicates to avoid premature deletion
      images: source.images?.map((img) => ({ ...img, pathname: undefined })),
    });
  };

  const addRecording = (data: Omit<RecordingItem, 'id'>): RecordingItem => {
    const item: RecordingItem = { ...data, id: generateId('rec') };
    setRecordings((prev) => [...prev, item]);
    void syncRequest(
      '/api/recordings',
      { method: 'POST', body: JSON.stringify(item) },
      'Erro ao salvar gravação no banco.',
    );
    return item;
  };

  const updateRecording = (
    id: string,
    updates: Partial<Omit<RecordingItem, 'id'>>,
  ) => {
    setRecordings((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item)),
    );
    void syncRequest(
      '/api/recordings',
      { method: 'PATCH', body: JSON.stringify({ id, ...updates }) },
      'Erro ao atualizar gravação no banco.',
    );
  };

  const moveRecordingStatus = (id: string, status: RecordingStatus) => {
    updateRecording(id, { status });
  };

  const deleteRecording = (id: string) => {
    setRecordings((prev) => prev.filter((item) => item.id !== id));
    void syncRequest(
      `/api/recordings?id=${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      'Erro ao excluir gravação no banco.',
    );
  };

  const duplicateRecording = (id: string): RecordingItem | null => {
    const source = recordings.find((r) => r.id === id);
    if (!source) return null;
    const { id: _oldId, ...rest } = source;
    return addRecording({
      ...rest,
      theme: `${source.theme} (cópia)`,
      status: 'planejado',
      images: source.images?.map((img) => ({ ...img, pathname: undefined })),
    });
  };

  return {
    publications,
    recordings,
    storageMode,
    syncState,
    syncError,
    reload: loadData,
    addPublication,
    updatePublication,
    movePublicationStatus,
    deletePublication,
    duplicatePublication,
    addRecording,
    updateRecording,
    moveRecordingStatus,
    deleteRecording,
    duplicateRecording,
  };
}
