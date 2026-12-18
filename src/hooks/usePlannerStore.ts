import { useEffect, useState } from 'react';
import { INITIAL_PUBLICATIONS, INITIAL_RECORDINGS } from '../data/mockSchedule';
import type {
  PublicationItem,
  PublicationStatus,
  RecordingItem,
} from '../types/planner';

const PUBLICATIONS_KEY = 'painel-social-media:v1:publications';
const RECORDINGS_KEY = 'painel-social-media:v1:recordings';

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

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function usePlannerStore() {
  const [publications, setPublications] = useState<PublicationItem[]>(() =>
    loadFromStorage(PUBLICATIONS_KEY, INITIAL_PUBLICATIONS),
  );
  const [recordings, setRecordings] = useState<RecordingItem[]>(() =>
    loadFromStorage(RECORDINGS_KEY, INITIAL_RECORDINGS),
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(PUBLICATIONS_KEY, JSON.stringify(publications));
    } catch {
      // Ignore quota/storage errors gracefully
    }
  }, [publications]);

  useEffect(() => {
    try {
      window.localStorage.setItem(RECORDINGS_KEY, JSON.stringify(recordings));
    } catch {
      // Ignore quota/storage errors gracefully
    }
  }, [recordings]);

  const addPublication = (data: Omit<PublicationItem, 'id'>): PublicationItem => {
    const item: PublicationItem = { ...data, id: generateId('pub') };
    setPublications((prev) => [...prev, item]);
    return item;
  };

  const updatePublication = (id: string, updates: Partial<Omit<PublicationItem, 'id'>>) => {
    setPublications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item)),
    );
  };

  const movePublicationStatus = (id: string, status: PublicationStatus) => {
    setPublications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item)),
    );
  };

  const deletePublication = (id: string) => {
    setPublications((prev) => prev.filter((item) => item.id !== id));
  };

  const duplicatePublication = (id: string): PublicationItem | null => {
    const source = publications.find((p) => p.id === id);
    if (!source) return null;
    const copy: PublicationItem = {
      ...source,
      id: generateId('pub'),
      theme: `${source.theme} (cópia)`,
      status: 'proposto',
    };
    setPublications((prev) => [...prev, copy]);
    return copy;
  };

  const addRecording = (data: Omit<RecordingItem, 'id'>): RecordingItem => {
    const item: RecordingItem = { ...data, id: generateId('rec') };
    setRecordings((prev) => [...prev, item]);
    return item;
  };

  const updateRecording = (id: string, updates: Partial<Omit<RecordingItem, 'id'>>) => {
    setRecordings((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item)),
    );
  };

  const deleteRecording = (id: string) => {
    setRecordings((prev) => prev.filter((item) => item.id !== id));
  };

  const duplicateRecording = (id: string): RecordingItem | null => {
    const source = recordings.find((r) => r.id === id);
    if (!source) return null;
    const copy: RecordingItem = {
      ...source,
      id: generateId('rec'),
      theme: `${source.theme} (cópia)`,
    };
    setRecordings((prev) => [...prev, copy]);
    return copy;
  };

  return {
    publications,
    recordings,
    addPublication,
    updatePublication,
    movePublicationStatus,
    deletePublication,
    duplicatePublication,
    addRecording,
    updateRecording,
    deleteRecording,
    duplicateRecording,
  };
}
