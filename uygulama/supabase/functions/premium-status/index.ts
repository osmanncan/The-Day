import { subscriptionStatus } from './status.ts';

const headers = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const reply = (value: object, status = 200) => new Response(JSON.stringify(value), { status, headers });
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method !== 'POST') return reply({ error: 'method_not_allowed' }, 405);
  const bearer = request.headers.get('Authorization');
  if (!bearer?.startsWith('Bearer ')) return reply({ error: 'sign_in_required' }, 401);

  const url = Deno.env.get('SUPABASE_URL');
  const anon = Deno.env.get('SUPABASE_ANON_KEY');
  const secret = Deno.env.get('REVENUECAT_SECRET_KEY');
  if (!url || !anon || !secret?.startsWith('sk_')) return reply({ error: 'verification_unavailable' }, 503);

  try {
    const identity = await fetch(url + '/auth/v1/user', {
      headers: { Authorization: bearer, apikey: anon }, signal: AbortSignal.timeout(6_000),
    });
    if (identity.status === 401 || identity.status === 403) return reply({ error: 'sign_in_required' }, 401);
    if (!identity.ok) return reply({ error: 'verification_unavailable' }, 503);
    const { id } = await identity.json();
    if (typeof id !== 'string' || !uuid.test(id)) return reply({ error: 'sign_in_required' }, 401);

    const result = await fetch('https://api.revenuecat.com/v1/subscribers/' + encodeURIComponent(id), {
      headers: { Authorization: 'Bearer ' + secret, Accept: 'application/json' },
      signal: AbortSignal.timeout(7_000),
    });
    if (!result.ok) return reply({ error: 'verification_unavailable' }, 503);
    const sandbox = (Deno.env.get('REVENUECAT_SANDBOX_USER_IDS') ?? '').split(',').map(value => value.trim()).includes(id);
    return reply(subscriptionStatus(await result.json(), id, sandbox, Date.now()));
  } catch {
    return reply({ error: 'verification_unavailable' }, 503);
  }
});
