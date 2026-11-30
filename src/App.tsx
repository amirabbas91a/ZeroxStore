import { useEffect } from 'react';
import { AppShell, Screen } from './components/AppShell';
import { HomeScreen, homeData } from './screens/HomeScreen';
import { CatalogScreen } from './screens/CatalogScreen';
import { DetailScreen } from './screens/DetailScreen';
import { LibraryScreen } from './screens/LibraryScreen';
import { QueueScreen } from './screens/QueueScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { RouterProvider, useRouter } from './lib/router';
import { AppProvider, useApp } from './lib/store';
import { activateFocused, installGamepad } from './lib/gamepad';
import { focusHeading, hasFocusTarget, isTextField, moveFocus } from './lib/spatial';

const { featured, recent } = homeData();

function Toast() {
  const { toast } = useApp();
  return (
    <div className="toast-layer" aria-live="polite" aria-atomic="true">
      {toast ? (
        <div className="toast" key={toast.id} role="status">
          {toast.message}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Global input: arrows and WASD move focus spatially, Escape steps back, and a
 * connected controller drives the same two actions.
 */
function useDirectionalInput() {
  const { go, route } = useRouter();
  const { state } = useApp();

  useEffect(() => {
    const stepBack = () => {
      if (route.name === 'home') return;
      // Detail views return to the catalog; other screens return home.
      go(route.name === 'item' ? '/catalog' : '/');
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const target = event.target;
      const typing = isTextField(target);

      if (event.key === 'Escape') {
        if (typing) return;
        event.preventDefault();
        stepBack();
        return;
      }

      if (typing) return;

      // Let the browser handle a select's own arrow behaviour.
      if (target instanceof HTMLElement && target.tagName === 'SELECT') return;

      // Arrow keys move focus only once the user is already navigating the
      // interface; otherwise they scroll the page, which is what they should do.
      const spatial = hasFocusTarget();
      const letters = !event.key.startsWith('Arrow');

      switch (event.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if ((letters || spatial) && moveFocus('up')) event.preventDefault();
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if ((letters || spatial) && moveFocus('down')) event.preventDefault();
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if ((letters || spatial) && moveFocus('left')) event.preventDefault();
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if ((letters || spatial) && moveFocus('right')) event.preventDefault();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, route]);

  useEffect(() => {
    const dispose = installGamepad(
      {
        onNav: (direction) => {
          moveFocus(direction);
        },
        onActivate: () => activateFocused(),
        onBack: () => {
          if (route.name === 'home') return;
          go(route.name === 'item' ? '/catalog' : '/');
        },
      },
      () => state.settings.controller,
    );

    return dispose;
  }, [go, route.name, state.settings.controller]);

  // A controller left connected should not leave the pad focus style behind on
  // a keyboard session: any key press clears it.
  useEffect(() => {
    const clearPad = (event: Event) => {
      if (!(event instanceof KeyboardEvent)) return;
      if (document.documentElement.dataset.pad === 'true') {
        delete document.documentElement.dataset.pad;
      }
    };
    window.addEventListener('keydown', clearPad);
    return () => window.removeEventListener('keydown', clearPad);
  }, []);
}

function RouteView() {
  const { route } = useRouter();
  const { path } = useRouter();

  useEffect(() => {
    focusHeading();
    const titles: Record<string, string> = {
      home: 'ZeroxStore · Homebrew Catalog',
      catalog: 'Catalog · ZeroxStore',
      item: 'Details · ZeroxStore',
      library: 'Library · ZeroxStore',
      queue: 'Queue · ZeroxStore',
      settings: 'Settings · ZeroxStore',
    };
    document.title = titles[route.name] ?? 'ZeroxStore';
  }, [path, route.name]);

  switch (route.name) {
    case 'catalog':
      return (
        <Screen>
          <CatalogScreen query={route.query} />
        </Screen>
      );
    case 'item':
      return (
        <Screen>
          <DetailScreen id={route.id} />
        </Screen>
      );
    case 'library':
      return (
        <Screen>
          <LibraryScreen />
        </Screen>
      );
    case 'queue':
      return (
        <Screen>
          <QueueScreen />
        </Screen>
      );
    case 'settings':
      return (
        <Screen>
          <SettingsScreen />
        </Screen>
      );
    default:
      return (
        <Screen>
          <HomeScreen featured={featured} recent={recent} />
        </Screen>
      );
  }
}

function Shell() {
  const { route } = useRouter();
  useDirectionalInput();

  return (
    <AppShell route={route}>
      <RouteView />
      <Toast />
    </AppShell>
  );
}

export function App() {
  return (
    <AppProvider>
      <RouterProvider>
        <Shell />
      </RouterProvider>
    </AppProvider>
  );
}
