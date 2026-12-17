/**
 * Gradientes usados pelos ícones da página pública (logo e ícones dos temas).
 * Ficam em um SVG invisível; os ícones os referenciam com url(#id).
 * Não usar display:none, que faz alguns navegadores ignorarem os gradientes.
 */
export const BRAND_GRADIENT = 'certhub-gradient-brand';
export const ICON_GRADIENT = 'certhub-gradient-icon';

export default function PublicGradients() {
  return (
    <svg width="0" height="0" className="svg-defs" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={BRAND_GRADIENT} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#5eead4" />
          <stop offset="1" stopColor="#3b82f6" />
        </linearGradient>
        <linearGradient id={ICON_GRADIENT} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7dd3fc" />
          <stop offset="0.55" stopColor="#60a5fa" />
          <stop offset="1" stopColor="#5eead4" />
        </linearGradient>
      </defs>
    </svg>
  );
}
