import { Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * Botão padrão. Use `to` para navegação interna e `href` para links externos.
 * variant: primary | secondary | ghost | danger
 */
export default function Button({
  variant = 'primary', size = 'md', icon: Icon, loading = false, to, href,
  children, className = '', type = 'button', disabled, ...props
}) {
  const classes = `btn btn--${variant} btn--${size} ${!children ? 'btn--icon-only' : ''} ${className}`.trim();
  const content = (
    <>
      {loading ? <Loader2 size={16} className="spin" aria-hidden="true" /> : Icon && <Icon size={16} aria-hidden="true" />}
      {children && <span>{children}</span>}
    </>
  );

  if (to) return <Link to={to} className={classes} {...props}>{content}</Link>;
  if (href) return <a href={href} className={classes} {...props}>{content}</a>;
  return (
    <button type={type} className={classes} disabled={disabled || loading} {...props}>
      {content}
    </button>
  );
}
