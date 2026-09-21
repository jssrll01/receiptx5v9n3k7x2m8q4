import { useEffect } from 'react';

export default function useKeyboardShortcuts(handlers) {
  useEffect(() => {
    const onKey = (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;

      const key = e.key.toLowerCase();
      const map = {
        s: handlers.onSave,
        p: handlers.onPrint,
        e: handlers.onExport,
        n: handlers.onNew
      };

      if (map[key]) {
        e.preventDefault();
        map[key]?.();
      }
      if (key === 'z' && handlers.onUndo) {
        e.preventDefault();
        handlers.onUndo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handlers]);
}
