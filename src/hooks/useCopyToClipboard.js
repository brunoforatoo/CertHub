import { useCallback } from 'react';
import { useToast } from '../contexts/ToastContext';

export function useCopyToClipboard() {
  const toast = useToast();
  return useCallback(
    async (text, successMessage = 'Link copiado!') => {
      try {
        await navigator.clipboard.writeText(text);
        toast.success(successMessage);
      } catch {
        window.prompt('Copie o link:', text);
      }
    },
    [toast],
  );
}
