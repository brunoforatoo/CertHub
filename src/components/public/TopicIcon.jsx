import {
  Award, Briefcase, BrainCog, ChartColumn, Cloud, CodeXml, GraduationCap, HeartPulse, Languages,
  Palette, Presentation, Shield,
} from 'lucide-react';
import { topicOf } from '../../utils/topics';
import { ICON_GRADIENT } from './PublicGradients';

const ICONS = {
  education: GraduationCap,
  ai: BrainCog,
  data: ChartColumn,
  code: CodeXml,
  events: Presentation,
  languages: Languages,
  management: Briefcase,
  health: HeartPulse,
  design: Palette,
  security: Shield,
  cloud: Cloud,
  default: Award,
};

/** Ícone do tema do certificado (decorativo), com um pequeno selo no canto. */
export default function TopicIcon({ item }) {
  const topic = topicOf(item);
  const Icon = ICONS[topic];
  return (
    <span className="topic-tile" aria-hidden="true">
      <Icon size={28} strokeWidth={1.75} color={`url(#${ICON_GRADIENT})`} />
      {topic !== 'default' && (
        <span className="topic-tile__badge"><Award size={12} strokeWidth={2} /></span>
      )}
    </span>
  );
}
