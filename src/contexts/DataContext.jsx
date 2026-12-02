import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { subscribeCategories } from '../services/categories';
import { subscribeCertificates } from '../services/certificates';
import { subscribeShares } from '../services/shares';
import { getErrorMessage } from '../utils/errors';

const DataContext = createContext(null);

const initialState = { data: [], loaded: false, error: null };

/** Mantém em tempo real os dados do usuário logado, compartilhados entre as páginas. */
export function DataProvider({ children }) {
  const { user } = useAuth();
  const uid = user?.uid;
  const [categories, setCategories] = useState(initialState);
  const [certificates, setCertificates] = useState(initialState);
  const [shares, setShares] = useState(initialState);

  useEffect(() => {
    if (!uid) return undefined;
    const handle = (setter) => [
      (data) => setter({ data, loaded: true, error: null }),
      (error) => setter((prev) => ({ ...prev, loaded: true, error: getErrorMessage(error) })),
    ];
    const unsubscribers = [
      subscribeCategories(uid, ...handle(setCategories)),
      subscribeCertificates(uid, ...handle(setCertificates)),
      subscribeShares(uid, ...handle(setShares)),
    ];
    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
      setCategories(initialState);
      setCertificates(initialState);
      setShares(initialState);
    };
  }, [uid]);

  const value = useMemo(() => {
    const categoriesById = Object.fromEntries(categories.data.map((c) => [c.id, c]));
    return {
      categories: categories.data,
      categoriesById,
      certificates: certificates.data,
      shares: shares.data,
      loading: !categories.loaded || !certificates.loaded || !shares.loaded,
      error: categories.error || certificates.error || shares.error,
    };
  }, [categories, certificates, shares]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData deve ser usado dentro de DataProvider');
  return context;
}
