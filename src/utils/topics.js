import { normalizeText } from './format';

/**
 * Tema do certificado, deduzido do título e das tags, para escolher o ícone
 * exibido na página pública. A ordem importa: o primeiro tema encontrado vence.
 * O texto é comparado sem acentos e em minúsculas.
 */
const TOPICS = [
  ['education', /\b(graduacao|bacharel\w*|licenciatura|tecnologo|mestrado|doutorado|mba|pos-graduacao|especializacao|diploma|educac\w*|ensino|pedagog\w*|docencia)\b/],
  ['ai', /\b(inteligencia artificial|ia|ai|machine learning|aprendizado de maquina|deep learning|redes neurais|chatgpt|prompts?|algoritm\w*|anti-algoritm\w*)\b/],
  ['data', /\b(dados|data|analise|analytics|estatistica|business intelligence|power bi|bi|excel|planilhas?|dashboards?)\b/],
  ['code', /\b(python|javascript|typescript|java|kotlin|swift|php|ruby|golang|html5?|css3?|react|angular|vue|node(js)?|git|sql|api|web|front-?end|back-?end|full ?stack|software|programac\w*|codigo|desenvolvimento (web|de software|de sistemas|mobile))\b/],
  ['events', /\b(congresso|seminario|simposio|conferencia|palestra|workshop|forum|jornada|encontro|webinar|semana academica)\b/],
  ['languages', /\b(ingles|espanhol|frances|alemao|italiano|japones|mandarim|idiomas?|english|toefl|ielts|toeic|libras)\b/],
  ['management', /\b(gestao|lideranca|scrum|agil|agile|kanban|projetos?|administracao|negocios?|empreendedorismo|marketing|vendas|financas|contabilidade|recursos humanos|logistica|lean|six sigma|okrs?)\b/],
  ['health', /\b(saude|socorros?|enfermagem|medicina|nutricao|psicologia|fisioterapia|farmacia|seguranca do trabalho|nr-?\d+|rcp)\b/],
  ['design', /\b(design|ux|ui|figma|photoshop|illustrator|ilustracao|fotografia|video|edicao|canva|motion)\b/],
  ['security', /\b(seguranca da informacao|ciberseguranca|cybersecurity|hacking|pentest|lgpd|firewall)\b/],
  ['cloud', /\b(cloud|nuvem|aws|azure|gcp|devops|docker|kubernetes|linux|servidores?|infraestrutura|redes)\b/],
];

export function topicOf(item) {
  const text = normalizeText([item?.title, ...(item?.tags ?? [])].filter(Boolean).join(' '));
  const match = TOPICS.find(([, pattern]) => pattern.test(text));
  return match ? match[0] : 'default';
}
