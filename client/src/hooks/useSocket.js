import { useEffect } from 'react';

export default function useSocket(refresh, interval = 30000) {
  useEffect(() => {
    if (typeof refresh !== 'function') return undefined;
    const timer = window.setInterval(refresh, interval);
    return () => window.clearInterval(timer);
  }, [refresh, interval]);
}
