import { useLocation, useNavigate } from 'react-router';
import { useMemo } from 'react';

/**
 * Pengganti `useSearchParams` milik Next.js untuk TanStack Router.
 * Mengembalikan URLSearchParams dari query string URL saat ini.
 */
export function useSearchParams(): URLSearchParams {
  const searchStr = useLocation().search;
  return useMemo(() => new URLSearchParams(searchStr), [searchStr]);
}

/**
 * Pengganti `useRouter` milik Next.js (push/replace/back) di atas history
 * TanStack Router. Menerima href string lengkap, termasuk query dan hash.
 */
export function useAppRouter() {
  const navigate = useNavigate();
  return useMemo(
    () => ({
      push: (href: string) => navigate(href),
      replace: (href: string) => navigate(href, { replace: true }),
      back: () => navigate(-1),
    }),
    [navigate]
  );
}
