export function validateNewPassword(password: string) {
  if (password.length < 8) return 'En az 8 karakterli bir şifre seç.';
  if (new TextEncoder().encode(password).length > 72) return 'Daha kısa bir şifre seç.';
  return null;
}
