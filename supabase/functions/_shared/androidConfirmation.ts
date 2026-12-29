// Rules, token and e-mail of the Android waiting-list confirmation (double opt-in).

export const LINK_VALID_MS = 7 * 24 * 60 * 60 * 1000;
export const RESEND_WAIT_MS = 10 * 60 * 1000;

type Signup = { email_confirmed_at: string | null; confirmation_sent_at: string | null };

/** A public signup triggers an e-mail only while unconfirmed, and never twice in ten minutes. */
export const shouldSendConfirmation = (row: Signup, now = Date.now()): boolean =>
  !row.email_confirmed_at &&
  (!row.confirmation_sent_at || now - Date.parse(row.confirmation_sent_at) >= RESEND_WAIT_MS);

/** A link works for seven days; reopening it after a confirmation still answers "confirmed". */
export const isLinkValid = (row: Signup, now = Date.now()): boolean =>
  !!row.email_confirmed_at ||
  (!!row.confirmation_sent_at && now - Date.parse(row.confirmation_sent_at) < LINK_VALID_MS);

const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

export const newToken = (): string => hex(crypto.getRandomValues(new Uint8Array(32)));

export const hashToken = async (token: string): Promise<string> =>
  hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))));

type Copy = { subject: string; intro: string; button: string; valid: string; ignore: string };

export const EMAIL_COPY: Record<string, Copy> = {
  fr: { subject: 'Confirmez votre inscription Android S-reptrack', intro: 'Merci de votre intérêt pour S-reptrack sur Android. Confirmez votre adresse e-mail pour valider votre inscription.', button: 'Confirmer mon adresse', valid: 'Ce lien est valable 7 jours.', ignore: 'Vous n’avez pas fait cette demande ? Ignorez simplement ce message.' },
  en: { subject: 'Confirm your S-reptrack Android signup', intro: 'Thank you for your interest in S-reptrack on Android. Confirm your email address to complete your signup.', button: 'Confirm my address', valid: 'This link is valid for 7 days.', ignore: 'Didn’t request this? Simply ignore this message.' },
  es: { subject: 'Confirma tu inscripción a S-reptrack para Android', intro: 'Gracias por tu interés en S-reptrack para Android. Confirma tu correo electrónico para validar tu inscripción.', button: 'Confirmar mi dirección', valid: 'Este enlace es válido durante 7 días.', ignore: '¿No has hecho esta solicitud? Simplemente ignora este mensaje.' },
  de: { subject: 'Bestätigen Sie Ihre S-reptrack-Anmeldung für Android', intro: 'Vielen Dank für Ihr Interesse an S-reptrack für Android. Bestätigen Sie Ihre E-Mail-Adresse, um Ihre Anmeldung abzuschließen.', button: 'Adresse bestätigen', valid: 'Dieser Link ist 7 Tage gültig.', ignore: 'Sie haben das nicht angefordert? Ignorieren Sie diese Nachricht einfach.' },
  pt: { subject: 'Confirme a sua inscrição no S-reptrack para Android', intro: 'Obrigado pelo seu interesse no S-reptrack para Android. Confirme o seu e-mail para validar a sua inscrição.', button: 'Confirmar o meu endereço', valid: 'Este link é válido durante 7 dias.', ignore: 'Não fez este pedido? Basta ignorar esta mensagem.' },
  nl: { subject: 'Bevestig je S-reptrack-inschrijving voor Android', intro: 'Bedankt voor je interesse in S-reptrack voor Android. Bevestig je e-mailadres om je inschrijving te voltooien.', button: 'Mijn adres bevestigen', valid: 'Deze link is 7 dagen geldig.', ignore: 'Heb je dit niet aangevraagd? Negeer dit bericht dan gewoon.' },
  pl: { subject: 'Potwierdź zapis na S-reptrack dla Androida', intro: 'Dziękujemy za zainteresowanie S-reptrack na Androida. Potwierdź swój adres e-mail, aby dokończyć zapis.', button: 'Potwierdź mój adres', valid: 'Ten link jest ważny przez 7 dni.', ignore: 'To nie Ty? Po prostu zignoruj tę wiadomość.' },
  ja: { subject: 'S-reptrack Android版の登録を確認してください', intro: 'S-reptrack Android版に関心をお寄せいただきありがとうございます。メールアドレスを確認して、登録を完了してください。', button: 'メールアドレスを確認する', valid: 'このリンクは7日間有効です。', ignore: 'お心当たりがない場合は、このメールを無視してください。' },
  zh: { subject: '请确认您的 S-reptrack 安卓版登记', intro: '感谢您关注 S-reptrack 安卓版。请确认您的邮箱地址以完成登记。', button: '确认我的邮箱', valid: '此链接 7 天内有效。', ignore: '如果不是您本人的操作，请忽略此邮件。' },
};

/** Fixed texts only: nothing typed by the visitor is repeated, so the form cannot relay a message. */
export function confirmationEmail(language: string, token: string) {
  const lang = EMAIL_COPY[language] ? language : 'fr';
  const c = EMAIL_COPY[lang];
  // After "#": the secret stays out of server logs and referrers.
  const link = `https://s-reptrack.app/android#confirm=${token}`;
  return {
    subject: c.subject,
    text: `${c.intro}\n\n${c.button} : ${link}\n\n${c.valid}\n${c.ignore}\n\nS-reptrack`,
    html: `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:24px;background-color:#ffffff;font-family:Arial,sans-serif;color:#1c2b24;">
<div style="max-width:520px;margin:0 auto;padding:32px;border:1px solid #dfe5e1;border-radius:12px;">
<p style="margin:0 0 20px;font-size:22px;font-weight:bold;color:#0b6b4b;">S-reptrack</p>
<p style="font-size:16px;line-height:1.6;">${c.intro}</p>
<p style="margin:28px 0;"><a href="${link}" style="display:inline-block;padding:14px 26px;border-radius:8px;background-color:#0b6b4b;color:#ffffff;font-size:16px;font-weight:bold;text-decoration:none;">${c.button}</a></p>
<p style="font-size:14px;line-height:1.6;color:#52635a;">${c.valid}<br>${c.ignore}</p>
</div></body></html>`,
  };
}

/** Stores a fresh link for the signup, then sends it. A failed send frees the row for an immediate retry. */
// deno-lint-ignore no-explicit-any
export async function sendConfirmation(admin: any, row: { id: string; email: string; language: string }): Promise<boolean> {
  const token = newToken();
  const { error } = await admin.from('android_signups')
    .update({ confirmation_token_hash: await hashToken(token), confirmation_sent_at: new Date().toISOString() })
    .eq('id', row.id);
  if (error) { console.error('android confirmation: storage failed'); return false; }

  let status = 0;
  let reason = '';
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'S-reptrack <contact@s-reptrack.app>', to: [row.email], ...confirmationEmail(row.language, token) }),
    });
    status = res.status;
    // The provider's reason, without any address it may quote.
    if (!res.ok) reason = (await res.text()).replace(/[^\s"(<]+@[^\s")>]+/g, '[email]').slice(0, 300);
    else await res.body?.cancel();
  } catch { /* status stays 0 */ }
  if (status >= 200 && status < 300) return true;

  console.error('android confirmation: send failed', status, reason);
  await admin.from('android_signups').update({ confirmation_sent_at: null }).eq('id', row.id);
  return false;
}
