'use client';
import { useState, type FormEvent } from 'react';

/** the NestJS backend (backend/); set NEXT_PUBLIC_API_URL at build time for production */
const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'error'; msg: string };

export default function Contact() {
  const [state, setState] = useState<State>({ kind: 'idle' });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state.kind === 'sending') return;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (!data.phone) delete data.phone;
    if (!data.company) delete data.company;
    setState({ kind: 'sending' });
    try {
      const res = await fetch(`${API}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        form.reset();
        setState({ kind: 'sent' });
        return;
      }
      if (res.status === 429) throw new Error('Too many messages in a short time. Please wait a minute and try again.');
      const body = await res.json().catch(() => null);
      const detail = Array.isArray(body?.message) ? body.message.join('. ') : body?.message;
      throw new Error(detail ? `Please check the form: ${detail}.` : 'The message could not be sent. Please try again.');
    } catch (err) {
      const msg = err instanceof TypeError
        ? 'We could not reach the server. Check your connection and try again.'
        : (err as Error).message;
      setState({ kind: 'error', msg });
    }
  }

  const sending = state.kind === 'sending';
  return (
    <section className="txm-sec txm-dark txm-contact" aria-labelledby="txm-c-h">
      <div className="txm-cl">
        <p className="txm-kicker" data-rv><i>/</i> CONTACT</p>
        <h2 id="txm-c-h" className="txm-h" data-rv>PUT YOUR BRAND ON <em>THE SKYLINE.</em></h2>
        <p className="txm-lede" data-rv>Tell us about the campaign. Our team replies within one working day with sites, availability and rates.</p>
        <p className="txm-web" data-rv>WWW.TRIGGERXBD.COM</p>
      </div>
      <form className="txm-form" onSubmit={onSubmit}>
        <div className="txm-row">
          <label>
            <span>NAME</span>
            <input name="name" type="text" autoComplete="name" required minLength={2} maxLength={80} />
          </label>
          <label>
            <span>COMPANY <i>(optional)</i></span>
            <input name="company" type="text" autoComplete="organization" maxLength={120} />
          </label>
        </div>
        <div className="txm-row">
          <label>
            <span>EMAIL</span>
            <input name="email" type="email" autoComplete="email" required maxLength={120} />
          </label>
          <label>
            <span>PHONE <i>(optional)</i></span>
            <input name="phone" type="tel" autoComplete="tel" maxLength={40} />
          </label>
        </div>
        <label>
          <span>MESSAGE</span>
          <textarea name="message" rows={5} required minLength={10} maxLength={2000} placeholder="Brand, campaign dates, areas of the city…" />
        </label>
        <div className="txm-send">
          <button type="submit" disabled={sending} aria-busy={sending}>
            {sending ? 'SENDING…' : 'SEND ENQUIRY'}
          </button>
          <p className="txm-status" role="status">
            {state.kind === 'sent' && 'Thank you. Your enquiry has been sent; we will be in touch shortly.'}
          </p>
        </div>
        {state.kind === 'error' && <p className="txm-err" role="alert">{state.msg}</p>}
      </form>
    </section>
  );
}
