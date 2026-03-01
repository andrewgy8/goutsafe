import createContextHook from '@nkzw/create-context-hook';
import { useCallback, useState } from 'react';
import { createMMKV } from 'react-native-mmkv';

const storage = createMMKV({ id: 'goutsafe' });

function load<T>(key: string, fallback: T): T {
  const v = storage.getString(key);
  return v ? (JSON.parse(v) as T) : fallback;
}

function save<T>(key: string, value: T) {
  storage.set(key, JSON.stringify(value));
}

const [AppStoreContext, useAppStore] = createContextHook(() => {
  const [favorites, setFavorites] = useState<string[]>(() => load('favorites', []));
  const [recentSearches, setRecentSearches] = useState<string[]>(() => load('recentSearches', []));

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id];
      save('favorites', next);
      return next;
    });
  }, []);

  const addRecentSearch = useCallback((query: string) => {
    setRecentSearches((prev) => {
      const filtered = prev.filter((s) => s !== query);
      const next = [query, ...filtered].slice(0, 10);
      save('recentSearches', next);
      return next;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    save('recentSearches', []);
  }, []);

  return {
    addRecentSearch,
    clearRecentSearches,
    favorites,
    recentSearches,
    toggleFavorite,
  };
});

export { AppStoreContext };
export default useAppStore;
