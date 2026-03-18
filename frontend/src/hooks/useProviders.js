import { useEffect } from 'react';
import { api } from '../api/client';
import useAppStore from '../store/useAppStore';

export function useProviders() {
  const { providers, setProviders } = useAppStore(s => ({ providers: s.providers, setProviders: s.setProviders }));

  useEffect(() => {
    if (providers.length === 0) {
      api.get('/providers').then(setProviders).catch(console.error);
    }
  }, []);

  return providers;
}
