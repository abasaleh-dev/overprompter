export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 301 redirect legacy subdomain to primary branded domain
    if (url.hostname === 'teleprompter.ripplestudio.tech') {
      url.hostname = 'overprompter.ripplestudio.tech';
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === '/api/lead' && request.method === 'POST') {
      try {
        const body = await request.json();
        const email = String(body.email || '').trim().toLowerCase();
        const useCase = String(body.useCase || 'Remote Job Interviews').trim().slice(0, 80);
        const source = String(body.source || 'landing').trim().slice(0, 60);

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return Response.json({ ok: false, error: 'Please enter a valid email address.' }, { status: 400 });
        }

        const record = {
          email,
          useCase,
          source,
          createdAt: new Date().toISOString(),
          country: request.cf && request.cf.country ? request.cf.country : ''
        };

        if (env.LEADS_KV) {
          await env.LEADS_KV.put('lead:' + email, JSON.stringify(record));
        }

        return Response.json({ ok: true, message: "You're on the list! We'll email you the moment Chrome Web Store approves OverPrompter." });
      } catch (_) {
        return Response.json({ ok: false, error: 'Invalid request payload.' }, { status: 400 });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
