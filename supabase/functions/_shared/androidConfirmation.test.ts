import { describe, expect, it } from 'vitest';
import { confirmationEmail, EMAIL_COPY, hashToken, isLinkValid, newToken, shouldSendConfirmation } from './androidConfirmation';

const now = Date.parse('2027-01-10T12:00:00Z');
const ago = (minutes: number) => new Date(now - minutes * 60_000).toISOString();
const DAY = 24 * 60;

describe('Android signup confirmation', () => {
  it('sends to unconfirmed addresses only, without repeating within ten minutes', () => {
    expect(shouldSendConfirmation({ email_confirmed_at: null, confirmation_sent_at: null }, now)).toBe(true);
    expect(shouldSendConfirmation({ email_confirmed_at: null, confirmation_sent_at: ago(9) }, now)).toBe(false);
    expect(shouldSendConfirmation({ email_confirmed_at: null, confirmation_sent_at: ago(10) }, now)).toBe(true);
    expect(shouldSendConfirmation({ email_confirmed_at: ago(60), confirmation_sent_at: ago(90) }, now)).toBe(false);
  });
  it('refuses a link older than seven days unless it was already used', () => {
    expect(isLinkValid({ email_confirmed_at: null, confirmation_sent_at: ago(7 * DAY - 1) }, now)).toBe(true);
    expect(isLinkValid({ email_confirmed_at: null, confirmation_sent_at: ago(7 * DAY) }, now)).toBe(false);
    expect(isLinkValid({ email_confirmed_at: ago(8 * DAY), confirmation_sent_at: ago(9 * DAY) }, now)).toBe(true);
  });
  it('uses a unique link and stores only its fingerprint', async () => {
    const token = newToken();
    expect(token).toMatch(/^[0-9a-f]{64}$/);
    expect(newToken()).not.toBe(token);
    expect(await hashToken(token)).not.toBe(token);
  });
  it('puts the link in the e-mail of each of the nine languages', () => {
    expect(Object.keys(EMAIL_COPY).sort()).toEqual(['de', 'en', 'es', 'fr', 'ja', 'nl', 'pl', 'pt', 'zh']);
    for (const lang of Object.keys(EMAIL_COPY)) {
      const mail = confirmationEmail(lang, 'abc');
      expect(mail.html).toContain('href="https://s-reptrack.app/android#confirm=abc"');
      expect(mail.text).toContain('https://s-reptrack.app/android#confirm=abc');
    }
  });
});
