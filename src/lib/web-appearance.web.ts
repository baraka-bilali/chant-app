import { Appearance } from 'react-native';

/**
 * react-native-web has no `Appearance.setColorScheme`, so the in-app light/dark switch did nothing on the web
 * (and calling it threw). This adds it: a manual choice overrides the browser's preference, and every
 * `useColorScheme()` subscriber is notified so the whole UI re-renders.
 */
type Scheme = 'light' | 'dark';
type Change = { colorScheme: Scheme };
type Listener = (change: Change) => void;

const api = Appearance as unknown as {
  getColorScheme: () => Scheme;
  addChangeListener: (listener: Listener) => { remove: () => void };
  setColorScheme?: (scheme: Scheme | null | undefined) => void;
};

if (!api.setColorScheme) {
  let override: Scheme | null = null;
  const listeners = new Set<Listener>();
  const systemScheme = api.getColorScheme.bind(api);
  const addSystemListener = api.addChangeListener.bind(api);

  const apply = (scheme: Scheme) => {
    if (typeof document !== 'undefined') document.documentElement.style.colorScheme = scheme;
  };

  api.getColorScheme = () => override ?? systemScheme();

  api.addChangeListener = (listener) => {
    listeners.add(listener);
    // The browser's own preference only matters while the user has not chosen a theme.
    const system = addSystemListener((change) => {
      if (!override) listener(change);
    });
    return {
      remove: () => {
        listeners.delete(listener);
        system.remove();
      },
    };
  };

  api.setColorScheme = (scheme) => {
    override = scheme === 'light' || scheme === 'dark' ? scheme : null;
    const current = api.getColorScheme();
    apply(current);
    listeners.forEach((listener) => listener({ colorScheme: current }));
  };
}
