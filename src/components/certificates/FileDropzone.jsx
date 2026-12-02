import { useRef, useState } from 'react';
import { UploadCloud, FileText, Image as ImageIcon, X } from 'lucide-react';
import { ACCEPT_ATTRIBUTE } from '../../utils/constants';
import { validateFile, resolveContentType, isPdf } from '../../utils/files';
import { formatFileSize } from '../../utils/format';

/** Área de seleção de arquivo com arrastar e soltar e validação de tipo/tamanho. */
export default function FileDropzone({ file, currentFile, onChange, error, disabled }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState('');

  const pick = (selected) => {
    if (!selected) return;
    const message = validateFile(selected);
    setLocalError(message || '');
    onChange(message ? null : selected);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    if (!disabled) pick(event.dataTransfer.files?.[0]);
  };

  const shown = file
    ? { name: file.name, size: file.size, contentType: resolveContentType(file), isNew: true }
    : currentFile && { ...currentFile, isNew: false };
  const Icon = shown && isPdf(shown.contentType) ? FileText : ImageIcon;
  const message = localError || error;

  return (
    <div className="dropzone-wrapper">
      <div
        className={`dropzone ${dragging ? 'dropzone--active' : ''} ${message ? 'dropzone--error' : ''} ${disabled ? 'dropzone--disabled' : ''}`}
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <UploadCloud size={28} aria-hidden="true" />
        <p>
          <strong>Arraste o arquivo aqui</strong> ou{' '}
          <button type="button" className="link-button" onClick={() => inputRef.current?.click()} disabled={disabled}>
            escolha do dispositivo
          </button>
        </p>
        <p className="muted small">PDF, PNG ou JPG · até 10 MB</p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT_ATTRIBUTE}
          className="sr-only"
          aria-label="Selecionar arquivo do certificado"
          disabled={disabled}
          onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }}
        />
      </div>

      {shown && (
        <div className="file-chip">
          <Icon size={20} aria-hidden="true" />
          <div className="file-chip__info">
            <span className="file-chip__name">{shown.name}</span>
            <span className="muted small">
              {formatFileSize(shown.size)} · {shown.isNew ? 'novo arquivo' : 'arquivo atual'}
            </span>
          </div>
          {shown.isNew && !disabled && (
            <button type="button" className="icon-button" onClick={() => onChange(null)} aria-label="Remover arquivo selecionado">
              <X size={18} />
            </button>
          )}
        </div>
      )}
      {message && <p className="field__error" role="alert">{message}</p>}
    </div>
  );
}
