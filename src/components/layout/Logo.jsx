import { BadgeCheck } from 'lucide-react';

export default function Logo({ compact = false }) {
  return (
    <span className="logo">
      <span className="logo__mark"><BadgeCheck size={20} aria-hidden="true" /></span>
      {!compact && <span className="logo__text">CertHub</span>}
    </span>
  );
}
