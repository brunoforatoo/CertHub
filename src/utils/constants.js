export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export const ACCEPTED_FILE_TYPES = {
  'application/pdf': ['.pdf'],
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
};

export const ACCEPT_ATTRIBUTE = Object.entries(ACCEPTED_FILE_TYPES)
  .flatMap(([mime, exts]) => [mime, ...exts])
  .join(',');

export const CATEGORY_COLORS = [
  '#4f46e5', '#0891b2', '#059669', '#ca8a04', '#ea580c',
  '#dc2626', '#db2777', '#9333ea', '#475569', '#2563eb',
];

export const LIMITS = {
  title: 150,
  issuer: 150,
  credentialId: 150,
  credentialUrl: 500,
  description: 2000,
  tags: 20,
  tagLength: 40,
  categoryName: 50,
  shareTitle: 120,
  shareDescription: 1000,
  displayName: 100,
};
