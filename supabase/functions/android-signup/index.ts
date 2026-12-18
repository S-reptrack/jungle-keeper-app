import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { notifyOwner } from 'npm:@lovable.dev/email-js@^0.12.0';

// Same rules as src/lib/androidSignup.ts: a valid e-mail and at least one wish.
const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  phoneModel: z.string().trim().max(100).nullish(),
  wantsTesting: z.boolean(),
  wantsAnnouncement: z.boolean(),
  language: z.string().trim().regex(/^[a-z]{2}$/).default('fr'),
  website: z.string().max(200).optional(), // hidden field a person leaves empty
}).refine((v) => v.wantsTesting || v.wantsAnnouncement, { path: ['wantsAnnouncement'], message: 'choose_one' });

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  let body: unknown;
  try { body = await req.json(); } catch { return json({ error: 'invalid_json' }, 400); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return json({ error: 'invalid_input', fields: parsed.error.flatten().fieldErrors }, 400);
  const { email, phoneModel, wantsTesting, wantsAnnouncement, language, website } = parsed.data;

  const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', {
    auth: { persistSession: false },
  });

  const id = crypto.randomUUID();
  const { error } = await admin.from('android_signups').insert({
    id, email, phone_model: phoneModel || null, wants_testing: wantsTesting, wants_announcement: wantsAnnouncement, language,
  });

  if (error?.code === '23505') {
    // Already on the list: only add wishes, never remove one, and answer as for a new signup.
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (wantsTesting) patch.wants_testing = true;
    if (wantsAnnouncement) patch.wants_announcement = true;
    if (phoneModel) patch.phone_model = phoneModel;
    const { error: updateError } = await admin.from('android_signups').update(patch).eq('email', email);
    if (updateError) { console.error('android-signup update failed'); return json({ error: 'storage_failed' }, 500); }
    return json({ ok: true });
  }
  if (error) { console.error('android-signup insert failed'); return json({ error: 'storage_failed' }, 500); }
  if (website) return json({ ok: true }); // a bot: stored, not emailed

  const wishes = [wantsTesting && 'tester avant la sortie', wantsAnnouncement && 'être prévenu de la sortie'].filter(Boolean).join(' + ');
  const result = await notifyOwner(
    {
      subject: 'Nouvelle inscription Android S-reptrack',
      text: `E-mail : ${email}\nTéléphone : ${phoneModel || 'non précisé'}\nSouhait : ${wishes}\nLangue : ${language}`,
      replyTo: email,
    },
    { apiKey: Deno.env.get('LOVABLE_API_KEY'), idempotencyKey: `android-signup-${id}` },
  );
  console.log('owner notification', JSON.stringify({ sent: result.sent, reason: (result as { reason?: string }).reason }));
  return json({ ok: true });
});
