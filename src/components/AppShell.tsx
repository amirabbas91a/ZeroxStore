import { useEffect, type ReactNode } from 'react';
import { catalogPath, sectionOf, useRouter, type Route } from '../lib/router';
import { useApp, queueStats } from '../lib/store';
import { IconDownload, IconGrid, IconHome, IconLibrary, IconSettings } from './icons';

const SECTIONS = [
  { section: 'home', path: '/', label: 'Home', Icon: IconHome },
  { section: 'catalog', path: '/catalog', label: 'Catalog', Icon: IconGrid },
  { section: 'library', path: '/library', label: 'Library', Icon: IconLibrary },
  { section: 'queue', path: '/queue', label: 'Queue', Icon: IconDownload },
  { section: 'settings', path: '/settings', label: 'Settings', Icon: IconSettings },
] as const;

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 6h12l-8.5 12H18" />
      </svg>
    </span>
  );
}

function NavLinks({ route }: { route: Route }) {
  const { state } = useApp();
  const current = sectionOf(route);
  const stats = queueStats(state);
  const pending = stats.active + stats.paused + stats.queued;

  return (
    <>
      {SECTIONS.map(({ section, path, label, Icon }) => {
        const count = section === 'library' ? state.library.length : section === 'queue' ? pending : 0;
        return (
          <a
            key={section}
            href={`#${path}`}
            className="nav-link"
            aria-current={current === section ? 'page' : undefined}
            data-nav
          >
            <Icon size={17} />
            <span>{label}</span>
            {count > 0 ? (
              <span className="nav-count" aria-label={`${count} items`}>
                {count > 99 ? '99+' : count}
              </span>
            ) : null}
          </a>
        );
      })}
    </>
  );
}

export function AppShell({ children, route }: { children: ReactNode; route: Route }) {
  const { path } = useRouter();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [path]);

  const jumpTarget = route.name === 'item' ? '#main-content' : '#main-content';

  return (
    <div className="shell">
      <div className="aurora" aria-hidden="true" />
      <div className="aurora-grain" aria-hidden="true" />

      <a className="skip-link" href={jumpTarget}>
        Skip to content
      </a>

      <header className="topbar">
        <div className="topbar-inner">
          <a href="#/" className="brand" data-nav aria-label="ZeroxStore home">
            <BrandMark />
            <span>ZeroxStore</span>
            <span className="brand-sub">Homebrew</span>
          </a>

          <div className="topbar-spacer" />

          <nav className="nav topbar-nav" aria-label="Sections">
            <NavLinks route={route} />
          </nav>

          <div className="topbar-actions">
            <a
              href={`#${catalogPath({ q: '', cat: 'all', fw: 'all', status: 'all', sort: 'featured' })}`}
              className="icon-button"
              aria-label="Search the catalog"
              title="Search the catalog (press /)"
              data-nav
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.4" />
                <path d="m15.6 15.6 4 4" />
              </svg>
            </a>
          </div>
        </div>
      </header>

      <main className="page" id="main-content">
        {children}
      </main>

      <nav className="dock" aria-label="Sections">
        <NavLinks route={route} />
      </nav>

      <footer className="footer">
        <div className="footer-inner">
          <p className="footer-note">
            ZeroxStore is an independent catalog of legal, freely distributable PS5 homebrew. Sample data only:
            every download is a demo, and nothing here is affiliated with, endorsed by or connected to any
            console manufacturer. No commercial game files are listed.
          </p>
          <span className="num">Web edition · Catalog 2.1.0 · Sample data</span>
        </div>
      </footer>
    </div>
  );
}

/** Shared page wrapper that keys the entrance animation to the current route. */
export function Screen({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
