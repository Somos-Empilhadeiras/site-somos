export const PASSWORD_RULES = 'Use pelo menos 10 caracteres, com letras e números.';

/** Retorna a mensagem de erro, ou null se a senha for aceita. */
export function validateNewPassword(password: string): string | null {
  if (password.length < 10 || !/\p{L}/u.test(password) || !/\d/.test(password)) return PASSWORD_RULES;
  // O bcrypt ignora tudo o que passa de 72 bytes
  if (new TextEncoder().encode(password).length > 72) return 'A senha é longa demais (máximo de 72 caracteres).';
  return null;
}
