import { Loader2 } from 'lucide-react';

export default function Spinner({ label = 'Carregando...', fullScreen = false }) {
  return (
    <div className={`spinner ${fullScreen ? 'spinner--full' : ''}`} role="status">
      <Loader2 size={28} className="spin" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
