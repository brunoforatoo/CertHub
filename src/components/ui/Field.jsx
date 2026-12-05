import { useId } from 'react';

/**
 * Campo de formulário com rótulo, ajuda e mensagem de erro acessíveis.
 * `hideLabel` esconde o rótulo visualmente (continua para leitores de tela);
 * use junto com um placeholder.
 */
export default function Field({ label, error, hint, required, hideLabel = false, children, className = '' }) {
  const id = useId();
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`field ${error ? 'field--error' : ''} ${className}`}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'field__label'}>
        {label}
        {required && <span className="field__required" aria-hidden="true"> *</span>}
      </label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy, required })}
      {hint && !error && <p id={`${id}-hint`} className="field__hint">{hint}</p>}
      {error && <p id={`${id}-error`} className="field__error">{error}</p>}
    </div>
  );
}
