import { useEffect, useState } from 'react';

/**
 * Executa `loader` (que retorna um Blob) e expõe um object URL temporário,
 * revogado automaticamente quando o componente é desmontado ou a chave muda.
 */
export function useBlobUrl(key, loader) {
  const [state, setState] = useState({ url: null, blob: null, loading: Boolean(key), error: null });

  useEffect(() => {
    if (!key) {
      setState({ url: null, blob: null, loading: false, error: null });
      return undefined;
    }
    let cancelled = false;
    let objectUrl = null;
    setState({ url: null, blob: null, loading: true, error: null });

    loader()
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setState({ url: objectUrl, blob, loading: false, error: null });
      })
      .catch((error) => {
        if (!cancelled) setState({ url: null, blob: null, loading: false, error });
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
    // O loader é recriado a cada render; a chave identifica o recurso.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return state;
}
