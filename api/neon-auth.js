// Forwards /neon-auth/* to Neon Auth, so the session cookie belongs to this site.
// A plain vercel.json rewrite cannot do this: it sends this site's host name along and Neon answers INVALID_HOSTNAME.
const NEON = 'https://ep-damp-recipe-bsbwgvrg.neonauth.c-7.ap-southeast-1.aws.neon.tech/neondb/auth';
const PASS = ['accept', 'accept-language', 'authorization', 'content-type', 'origin', 'referer', 'user-agent', 'x-neon-client-info', 'x-forwarded-for'];

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname.startsWith('/neon-auth/') ? url.pathname.slice('/neon-auth/'.length) : url.searchParams.get('path') || '';
    url.searchParams.delete('path');
    const target = new URL(`${NEON}/${path}`);
    // Keep requests inside the auth service.
    if (!target.href.startsWith(`${NEON}/`)) return new Response('Not found', { status: 404 });
    target.search = url.searchParams.toString();

    const headers = new Headers();
    PASS.forEach((name) => { const v = request.headers.get(name); if (v) headers.set(name, v); });
    // Only Neon's own cookies go to Neon.
    const cookie = (request.headers.get('cookie') || '').split(/;\s*/).filter((c) => c.split('=')[0].includes('neon-auth')).join('; ');
    if (cookie) headers.set('cookie', cookie);

    const hasBody = !['GET', 'HEAD'].includes(request.method);
    const res = await fetch(target, { method: request.method, headers, body: hasBody ? await request.arrayBuffer() : undefined, redirect: 'manual' });

    const out = new Headers(res.headers);
    ['content-encoding', 'content-length', 'transfer-encoding', 'connection', 'set-cookie'].forEach((name) => out.delete(name));
    // Without a Domain attribute the browser stores the cookie for this site.
    res.headers.getSetCookie().forEach((c) => out.append('set-cookie', c.replace(/;\s*Domain=[^;]*/i, '')));
    out.set('cache-control', 'no-store');
    return new Response(res.body, { status: res.status, headers: out });
  },
};
