import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { notifyOwner } from 'npm:@lovable.dev/email-js@^0.12.0';
import { requireAdmin } from '../_shared/adminAuth.ts';
import { hashToken, isLinkValid, sendConfirmation } from '../_shared/androidConfirmation.ts';

// { token }: the visitor confirms with the secret received by e-mail.
// { resendId }: an administrator sends the confirmation e-mail again.
const schema = z.union([
  z.object({ token: z.string().regex(/^[0-9a-f]{64}$/) }).strict(),
  z.object({ resendId: z.string().uuid() }).strict(),
]);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  let body: unknown;
  try { body = await req.json(); } catch { return json({ error: 'invalid_json' }, 400); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return json({ error: 'invalid_input', fields: parsed.error.flatten().fieldErrors }, 400);

  const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', {
    auth: { persistSession: false },
  });

  if ('resendId' in parsed.data) {
    const denied = await requireAdmin(req);
    if (denied) return denied;
    const { data: row, error } = await admin.from('android_signups')
      .select('id, email, language, email_confirmed_at').eq('id', parsed.data.resendId).maybeSingle();
    if (error) return json({ error: 'storage_failed' }, 500);
    if (!row) return json({ error: 'not_found' }, 404);
    if (row.email_confirmed_at) return json({ ok: true });
    return (await sendConfirmation(admin, row)) ? json({ ok: true }) : json({ error: 'email_failed' }, 502);
  }

  const { data: row, error } = await admin.from('android_signups')
    .select('id, email, phone_model, wants_testing, wants_announcement, email_confirmed_at, confirmation_sent_at')
    .eq('confirmation_token_hash', await hashToken(parsed.data.token)).maybeSingle();
  if (error) { console.error('android-confirmation read failed'); return json({ error: 'storage_failed' }, 500); }
  if (!row || !isLinkValid(row)) return json({ ok: false, reason: 'invalid_link' });
  if (row.email_confirmed_at) return json({ ok: true });

  const { data: changed, error: updateError } = await admin.from('android_signups')
    .update({ email_confirmed_at: new Date().toISOString() })
    .eq('id', row.id).is('email_confirmed_at', null).select('id');
  if (updateError) { console.error('android-confirmation update failed'); return json({ error: 'storage_failed' }, 500); }
  if (!changed?.length) return json({ ok: true }); // a second click got there first

  const wishes = [row.wants_testing && 'tester avant la sortie', row.wants_announcement && 'être prévenu de la sortie'].filter(Boolean).join(' + ');
  const result = await notifyOwner(
    {
      subject: 'Adresse confirmée – inscription Android S-reptrack',
      text: `E-mail : ${row.email}\nStatut : confirmé\nTéléphone : ${row.phone_model || 'non précisé'}\nSouhait : ${wishes}`,
      replyTo: row.email,
    },
    { apiKey: Deno.env.get('LOVABLE_API_KEY'), idempotencyKey: `android-confirmed-${row.id}` },
  );
  console.log('owner notification', JSON.stringify({ sent: result.sent }));
  return json({ ok: true });
});
