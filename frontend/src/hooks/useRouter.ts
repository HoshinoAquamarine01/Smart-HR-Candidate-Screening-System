import { useCallback, useEffect, useState } from 'react';

export function useRouter() {
  const [pathname, setPathname] = useState<string>(() => {
    if (typeof window === 'undefined') return '/jobs';
    const current = window.location.pathname;
    if (current === '/' || current === '') {
      window.history.replaceState({}, '', '/jobs');
      return '/jobs';
    }
    return current;
  });

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname || '/jobs');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: string) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
    }
    setPathname(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return { pathname, navigate };
}
