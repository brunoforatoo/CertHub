export default function Badge({ children, tone = 'neutral', color }) {
  const style = color ? { '--badge-color': color } : undefined;
  return (
    <span className={`badge badge--${color ? 'custom' : tone}`} style={style}>
      {children}
    </span>
  );
}
