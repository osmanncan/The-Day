export const supportAddress = 'support@example.invalid';

export function supportEmail(subject: string, body?: string) {
  const message = body ? `&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}` : '';
  return `mailto:${supportAddress}?subject=${encodeURIComponent(subject)}${message}`;
}
