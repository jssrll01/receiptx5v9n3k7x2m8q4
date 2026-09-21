import { useEffect, useState, useCallback } from 'react';
import {
  getInstallState,
  subscribe,
  triggerInstall
} from '../utils/installPrompt';

export default function usePWAInstall() {
  const [state, setState] = useState(getInstallState());

  useEffect(() => {
    const update = () => setState(getInstallState());
    update(); // sync on mount
    const unsubscribe = subscribe(update);
    return () => unsubscribe();
  }, []);

  const install = useCallback(async () => {
    return await triggerInstall();
  }, []);

  return {
    canInstall: state.canInstall,
    installed: state.installed,
    install
  };
}
