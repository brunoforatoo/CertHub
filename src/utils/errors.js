const MESSAGES = {
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/wrong-password': 'E-mail ou senha incorretos.',
  'auth/user-not-found': 'E-mail ou senha incorretos.',
  'auth/invalid-email': 'E-mail inválido.',
  'auth/email-already-in-use': 'Este e-mail já está cadastrado.',
  'auth/weak-password': 'Senha muito fraca.',
  'auth/too-many-requests': 'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
  'auth/popup-closed-by-user': 'A janela de login foi fechada antes da conclusão.',
  'auth/popup-blocked': 'O navegador bloqueou a janela de login. Permita pop-ups e tente novamente.',
  'auth/network-request-failed': 'Falha de conexão. Verifique sua internet.',
  'auth/operation-not-allowed': 'Este método de login não está habilitado no Firebase.',
  'auth/requires-recent-login': 'Por segurança, entre novamente para concluir esta ação.',
  'permission-denied': 'Você não tem permissão para esta ação.',
  'storage/unauthorized': 'Envio não autorizado. Verifique o tipo e o tamanho do arquivo.',
  'storage/canceled': 'Envio cancelado.',
  'storage/quota-exceeded': 'Cota de armazenamento excedida.',
  'storage/object-not-found': 'Arquivo não encontrado.',
  'storage/retry-limit-exceeded': 'Tempo de envio esgotado. Tente novamente.',
  unavailable: 'Serviço indisponível no momento. Tente novamente.',
};

export function getErrorMessage(error, fallback = 'Ocorreu um erro inesperado. Tente novamente.') {
  if (!error) return fallback;
  return MESSAGES[error.code] || (error.isUserFacing ? error.message : fallback);
}

/** Erro com mensagem já pronta para exibir ao usuário. */
export class UserFacingError extends Error {
  constructor(message) {
    super(message);
    this.isUserFacing = true;
  }
}
