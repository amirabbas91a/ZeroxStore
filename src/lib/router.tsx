import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_QUERY, type CatalogQuery, type SortKey } from './catalog';

/**
 * A tiny hash router. Hash routes keep deep links, reloads and the browser's
 * back button working on a static host, which is how this site is published.
 */

export type Route =
  | { name: 'home' }
  | { name: 'catalog'; query: CatalogQuery }
  | { name: 'item'; id: string }
  | { name: 'library' }
  | { name: 'queue' }
  | { name: 'settings' };

const SORT_KEYS: SortKey[] = ['featured', 'updated', 'title', 'size'];

function isSortKey(value: string | null): value is SortKey {
  return value !== null && (SORT_KEYS as string[]).includes(value);
}

function parseRoute(path: string): Route {
  const raw = path.replace(/^#/, '');
  const queryStart = raw.indexOf('?');
  const pathPart = queryStart === -1 ? raw : raw.slice(0, queryStart);
  const searchPart = queryStart === -1 ? '' : raw.slice(queryStart + 1);
  const params = new URLSearchParams(searchPart);
  const segments = pathPart.split('/').filter(Boolean);
  const head = segments[0];

  switch (head) {
    case undefined:
      return { name: 'home' };
    case 'catalog': {
      const sort = params.get('sort');
      return {
        name: 'catalog',
        query: {
          q: params.get('q') ?? DEFAULT_QUERY.q,
          cat: params.get('cat') ?? DEFAULT_QUERY.cat,
          fw: params.get('fw') ?? DEFAULT_QUERY.fw,
          status: params.get('status') ?? DEFAULT_QUERY.status,
          sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
        },
      };
    }
    case 'item':
      return { name: 'item', id: decodeURIComponent(segments[1] ?? '') };
    case 'library':
      return { name: 'library' };
    case 'queue':
      return { name: 'queue' };
    case 'settings':
      return { name: 'settings' };
    default:
      return { name: 'home' };
  }
}

export function catalogPath(query: CatalogQuery): string {
  const params = new URLSearchParams();
  if (query.q.trim()) params.set('q', query.q);
  if (query.cat !== 'all') params.set('cat', query.cat);
  if (query.fw !== 'all') params.set('fw', query.fw);
  if (query.status !== 'all') params.set('status', query.status);
  if (query.sort !== 'featured') params.set('sort', query.sort);
  const search = params.toString();
  return search ? `/catalog?${search}` : '/catalog';
}

export function itemPath(id: string): string {
  return `/item/${encodeURIComponent(id)}`;
}

function currentPath(): string {
  const hash = window.location.hash.replace(/^#/, '');
  return hash.startsWith('/') ? hash : `/${hash}`;
}

interface RouterApi {
  route: Route;
  path: string;
  go: (path: string, options?: { replace?: boolean }) => void;
  back: () => void;
}

const RouterContext = createContext<RouterApi | null>(null);

export function RouterProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState<string>(() => currentPath());

  useEffect(() => {
    const onHashChange = () => setPath(currentPath());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const go = useCallback((next: string, options?: { replace?: boolean }) => {
    const normalized = next.startsWith('/') ? next : `/${next}`;
    const target = `#${normalized}`;
    if (options?.replace) {
      if (window.location.hash !== target) {
        window.history.replaceState(null, '', target);
      }
      setPath(normalized);
      return;
    }
    if (currentPath() === normalized) {
      setPath(normalized);
      return;
    }
    window.location.hash = normalized;
  }, []);

  const back = useCallback(() => {
    window.history.back();
  }, []);

  const route = useMemo(() => parseRoute(path), [path]);
  const value = useMemo<RouterApi>(() => ({ route, path, go, back }), [route, path, go, back]);

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterApi {
  const context = useContext(RouterContext);
  if (!context) throw new Error('useRouter must be used inside RouterProvider');
  return context;
}

/** The router's route as one of the fixed section names, for nav highlighting. */
export function sectionOf(route: Route): 'home' | 'catalog' | 'library' | 'queue' | 'settings' {
  if (route.name === 'item') return 'catalog';
  return route.name;
}
