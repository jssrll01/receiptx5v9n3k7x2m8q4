import { useState, useCallback } from 'react';

let idCounter = 0;

export default function useToast() {
  const [toasts, setToasts] = useState([]);

  const push = useCallback((message, type = 'info', duration = 3000) => {
    const id = ++idCounter;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, duration);
  }, []);

  const dismiss = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  return { toasts, push, dismiss };
}
