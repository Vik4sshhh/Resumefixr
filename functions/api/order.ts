interface Env {
  GOOGLE_SHEETS_WEBHOOK_URL?: string;
}

interface OrderPayload {
  name?: string;
  email?: string;
  phone?: string;
  service?: string;
  notes?: string;
}

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    const body = (await context.request.json()) as OrderPayload;
    const name = (body.name || '').trim();
    const email = (body.email || '').trim();
    const phone = (body.phone || 'Not provided').trim();
    const service = (body.service || '').trim();
    const notes = (body.notes || 'None').trim();

    if (name.length < 2) {
      return Response.json({ ok: false, error: 'Please enter your full name.' }, { status: 400 });
    }
    if (!EMAIL_REGEX.test(email)) {
      return Response.json(
        { ok: false, error: 'Please enter a valid, authentic email address.' },
        { status: 400 }
      );
    }
    if (!service) {
      return Response.json({ ok: false, error: 'Please select a service.' }, { status: 400 });
    }

    const webhookUrl = context.env.GOOGLE_SHEETS_WEBHOOK_URL;
    if (!webhookUrl) {
      return Response.json(
        {
          ok: false,
          error:
            'Order receiver is not connected yet. Please add GOOGLE_SHEETS_WEBHOOK_URL in Cloudflare Pages settings (see GOOGLE_SHEETS_SETUP.md) or message us on WhatsApp.',
        },
        { status: 503 }
      );
    }

    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        timestamp: new Date().toISOString(),
        name,
        email,
        phone,
        service,
        notes,
      }),
    });

    if (!res.ok) {
      return Response.json(
        { ok: false, error: 'Could not save your order right now. Please message us on WhatsApp.' },
        { status: 502 }
      );
    }

    return Response.json({ ok: true });
  } catch {
    return Response.json(
      { ok: false, error: 'Invalid request. Please try again or message us on WhatsApp.' },
      { status: 400 }
    );
  }
};
