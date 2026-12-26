import { useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

/**
 * Melacak status lifecycle aplikasi (active/background/inactive).
 * Listener dibersihkan saat unmount agar tidak bocor.
 */
export function useAppState(): AppStateStatus {
  // Lazy initializer: aman bila AppState.currentState bukan string (mis. mock di test)
  const [appState, setAppState] = useState<AppStateStatus>(
    () => (typeof AppState.currentState === 'string' ? AppState.currentState : 'active') as AppStateStatus
  );

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => setAppState(next));
    return () => sub.remove();
  }, []);

  return appState;
}

/**
 * Menjalankan callback saat aplikasi kembali ke foreground.
 */
export function useOnForeground(callback: () => void): void {
  const cb = useRef(callback);
  const appState = useAppState();
  const prev = useRef(appState);

  useEffect(() => {
    cb.current = callback;
  }, [callback]);

  useEffect(() => {
    if (prev.current !== 'active' && appState === 'active') {
      cb.current();
    }
    prev.current = appState;
  }, [appState]);
}
