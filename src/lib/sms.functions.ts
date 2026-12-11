import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

const tokenResponse = z.object({ data: z.object({ token: z.string() }) });
const sendResponse = z.object({ id: z.union([z.string(), z.number()]).optional(), status: z.string().optional(), message: z.string().optional() });

export const smsProviderStatus = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async () => ({ provider: 'Eskiz', configured: Boolean(process.env['ESKIZ_EMAIL'] && process.env['ESKIZ_PASSWORD']) }));

export const dispatchSms = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ institutionId: z.uuid(), logId: z.uuid().optional() }))
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc('my_role', { _inst: data.institutionId });
    const adminRole = await context.supabase.rpc('is_super_admin');
    if (!adminRole.data && !['director', 'teacher'].includes(role.data ?? '')) throw new Error('Forbidden');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    let query = supabaseAdmin.from('sms_logs').select('*, lessons(group_id), students(parent_phone,parent_phone_verified,parent_verified_at)').eq('institution_id', data.institutionId).in('status', ['queued', 'failed', 'demo']).lt('attempts', 3).order('created_at').limit(100);
    if (data.logId) query = query.eq('id', data.logId);
    const result = await query;
    if (result.error) throw new Error(result.error.message);
    const email = process.env['ESKIZ_EMAIL'];
    const password = process.env['ESKIZ_PASSWORD'];
    const sender = process.env['ESKIZ_FROM'] ?? '4546';
    let token = '';
    let sent = 0; let demo = 0; let failed = 0;
    for (const row of result.data) {
      if (!row.lessons) continue;
      const attendance = await supabaseAdmin.from('attendance').select('status,lessons!inner(completed)').eq('lesson_id',row.lesson_id ?? '').eq('student_id',row.student_id ?? '').maybeSingle();
      if (attendance.error) throw new Error(attendance.error.message);
      if (attendance.data?.status !== 'absent' || !attendance.data.lessons.completed) continue;
      const allowed = await context.supabase.rpc('can_teach', { _inst: data.institutionId, _group: row.lessons.group_id });
      if (!allowed.data) continue;
      if (!row.students?.parent_phone_verified || !row.students.parent_verified_at || row.phone !== row.students.parent_phone) {
        await supabaseAdmin.from('sms_logs').update({ status: 'unverified_phone' }).eq('id', row.id); continue;
      }
      if (!email || !password) {
        const saved = await supabaseAdmin.from('sms_logs').update({ status: 'demo', error: null }).eq('id', row.id).in('status', ['queued', 'failed', 'demo']);
        if (saved.error) throw new Error(saved.error.message);
        demo++; continue;
      }
      const claim = await supabaseAdmin.rpc('claim_sms', { _id: row.id });
      if (claim.error) throw new Error(claim.error.message);
      const claimed = claim.data[0];
      if (!claimed) continue;
      let submitted = false;
      try {
        if (!token) {
          const authBody = new FormData(); authBody.set('email', email); authBody.set('password', password);
          const auth = await fetch('https://notify.eskiz.uz/api/auth/login', { method: 'POST', body: authBody });
          if (!auth.ok) throw new Error(`Eskiz authorization failed (${auth.status})`);
          token = tokenResponse.parse(await auth.json()).data.token;
        }
        if (!claimed.phone) throw new Error('Verified phone required');
        const body = new FormData(); body.set('mobile_phone', claimed.phone.replace(/\D/g, '')); body.set('message', claimed.message); body.set('from', sender);
        submitted = true;
        const response = await fetch('https://notify.eskiz.uz/api/message/sms/send', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body });
        if (!response.ok) { submitted = response.status >= 500; throw new Error(`Eskiz rejected message (${response.status})`); }
        const receipt = sendResponse.parse(await response.json());
        if (receipt.id === undefined && !['success','waiting','accepted'].includes(receipt.status ?? '')) throw new Error('Eskiz delivery outcome is ambiguous');
        if (receipt.status === 'error') { submitted = false; throw new Error(receipt.message ?? 'Eskiz rejected message'); }
        const update = await supabaseAdmin.from('sms_logs').update({ status: 'submitted', provider_id: receipt.id === undefined ? null : String(receipt.id), sent_at: new Date().toISOString(), error: null }).eq('id', claimed.id);
        if (update.error) throw new Error(update.error.message);
        sent++;
      } catch (error) {
        // Ambiguous transport outcomes cannot be retried safely: avoid duplicate notifications.
        const message = error instanceof Error ? error.message : 'SMS failed';
        await supabaseAdmin.from('sms_logs').update({ status: submitted ? 'unknown' : 'failed', error: message, next_retry_at: new Date(Date.now() + 60_000 * 2 ** claimed.attempts).toISOString() }).eq('id', claimed.id);
        failed++;
      }
    }
    return { sent, demo, failed, mode: email && password ? 'LIVE' : 'DEMO' };
  });