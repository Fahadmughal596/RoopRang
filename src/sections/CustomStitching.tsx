import { useEffect, useState } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import { LuCheck, LuCopy } from 'react-icons/lu';
import { stitching, products, settings, pad } from '../data/content';
import { submitNetlifyForm } from '../lib/forms';
import { Picture, SectionHead, Arrow } from '../components/ui';
import { Reveal, Parallax } from '../motion';
import { useStore } from '../state/store';

/** Hand-drawn line icons — their strokes draw themselves when revealed. */
const icons = [
  'M6 9h20v12H15l-6 5v-5H6z M11 14h10 M11 17h6',
  'M4 20a12 12 0 1 1 24 0 M4 20h24v6H4z M9 23v3 M14 23v3 M19 23v3 M24 23v3 M16 13v7',
  'M7 25 L25 7 M22 6 l4 4 M7 25 c-3 3 -1 4 2 2 M12 14 c4-6 10-4 8 2 s-8 4-6 9',
  'M16 4 v6 M16 22 v6 M4 16 h6 M22 16 h6 M8 8 l4 4 M20 20 l4 4 M24 8 l-4 4 M12 20 l-4 4 M16 13 a3 3 0 1 1 0 6 a3 3 0 1 1 0-6',
];

export function CustomStitching() {
  const prefill = useStore((s) => s.inquiryPrefill);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<null | string>(null);
  const [delivered, setDelivered] = useState(false);
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (prefill) setMessage(prefill);
  }, [prefill]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? '').trim();
    const errs: Record<string, string> = {};
    if (!get('name')) errs.name = 'Please tell us your name.';
    if (!/^[+\d][\d\s-]{6,}$/.test(get('phone'))) errs.phone = 'Please add a phone or WhatsApp number we can reach.';
    setErrors(errs);
    if (Object.keys(errs).length) {
      (e.currentTarget.querySelector(`[name="${Object.keys(errs)[0]}"]`) as HTMLElement | null)?.focus();
      return;
    }
    const text = [
      `Rooprang stitching inquiry`,
      `Name: ${get('name')}`,
      `Phone: ${get('phone')}`,
      `Interested in: ${get('piece')}`,
      get('occasion') && `Occasion / date: ${get('occasion')}`,
      `Measurements: ${get('measure')}`,
      get('message') && `Note: ${get('message')}`,
    ].filter(Boolean).join('\n');
    setSending(true);
    const ok = await submitNetlifyForm('inquiry', {
      name: get('name'), phone: get('phone'), piece: get('piece'), occasion: get('occasion'),
      measure: get('measure'), message: get('message'), 'bot-field': get('bot-field'),
    });
    setSending(false);
    setDelivered(ok);
    setSent(text);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(sent ?? '');
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="custom-stitching" className="stitching" aria-labelledby="stitching-title">
      <div className="stitch-top">
        <Reveal className="stitch-head">
          <SectionHead
            eyebrow={stitching.eyebrow}
            title={[stitching.titleLine1, stitching.titleLine2]}
            line={stitching.subtitle}
            align="left"
            titleId="stitching-title"
          />
        </Reveal>
        <Reveal as="ol" className="stitch-steps" amount={0.25}>
          {stitching.steps.map((s, i) => (
            <li key={s.title + i} className="stitch-step" data-anim="rise" style={{ '--i': i * 1.5 }}>
              <svg viewBox="0 0 32 32" className="draw-icon" aria-hidden="true" style={{ '--i': i * 1.5 }}>
                <path d={icons[i % icons.length]} pathLength={1} />
              </svg>
              <span className="stitch-n">{pad(i + 1)}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </Reveal>
      </div>

      <div className="stitch-form-wrap" id="inquiry">
        <Reveal className="stitch-img">
          <div data-anim="clip-left" className="panel-clip">
            <Parallax distance={5} scaleFrom={1.08} scaleTo={1}>
              <Picture src={stitching.image} sizes="(max-width: 900px) 92vw, 40vw" />
            </Parallax>
          </div>
        </Reveal>

        <Reveal className="stitch-form-col">
          <h3 className="form-title" data-anim="rise">{stitching.formTitle}</h3>
          {sent ? (
            <div className="form-done" role="status">
              <p className="form-done-title">
                <LuCheck aria-hidden="true" /> {delivered ? 'Thank you — we have received your inquiry' : 'Your inquiry is ready'}
              </p>
              {delivered && <p className="form-note">We will reach out on the number you shared. You can also message us directly:</p>}
              <pre className="form-summary">{sent}</pre>
              {settings.whatsapp && (
                <a className="btn btn-solid" href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(sent)}`} target="_blank" rel="noopener">
                  <span className="btn-label">Send on WhatsApp</span><Arrow />
                </a>
              )}
              {!delivered && !settings.whatsapp && (
                <p className="form-note">
                  This preview isn't connected to the inquiry inbox yet, so nothing was sent. Copy the inquiry and send it to us directly.
                </p>
              )}
              <div className="form-done-actions">
                <button type="button" className="text-link" onClick={copy}>
                  <LuCopy aria-hidden="true" /> {copied ? 'Copied' : 'Copy inquiry'}
                </button>
                <button type="button" className="text-link muted" onClick={() => { setSent(null); setCopied(false); setDelivered(false); }}>
                  Edit
                </button>
              </div>
            </div>
          ) : (
            <form className="form" name="inquiry" onSubmit={submit} noValidate data-anim="rise" style={{ '--i': 1 }}>
              <p className="sr-only" aria-hidden="true"><label>Leave empty <input name="bot-field" tabIndex={-1} autoComplete="off" /></label></p>
              <div className="field">
                <label htmlFor="f-name">Full name</label>
                <input id="f-name" name="name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'e-name' : undefined} />
                {errors.name && <span className="field-err" id="e-name">{errors.name}</span>}
              </div>
              <div className="field">
                <label htmlFor="f-phone">Phone / WhatsApp</label>
                <input id="f-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'e-phone' : undefined} />
                {errors.phone && <span className="field-err" id="e-phone">{errors.phone}</span>}
              </div>
              <div className="field">
                <label htmlFor="f-piece">I'm interested in</label>
                <select id="f-piece" name="piece" defaultValue={products[0]?.name}>
                  {products.map((p) => <option key={p.id}>{p.name}</option>)}
                  <option>A custom design</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="f-occ">Occasion &amp; date <small>(optional)</small></label>
                <input id="f-occ" name="occasion" placeholder="e.g. Mehndi, March" />
              </div>
              <fieldset className="field field-full">
                <legend>Measurements</legend>
                <div className="chips">
                  {stitching.measurementOptions.map((m, i) => (
                    <label key={m} className="chip">
                      <input type="radio" name="measure" value={m} defaultChecked={i === 0} />
                      <span>{m}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="field field-full">
                <label htmlFor="f-msg">Anything else <small>(optional)</small></label>
                <textarea id="f-msg" name="message" rows={3} value={message} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setMessage(e.target.value)} />
              </div>
              <div className="field-full">
                <button type="submit" className="btn btn-solid" disabled={sending}>
                  <span className="btn-label">{sending ? 'Sending…' : 'Send my inquiry'}</span>
                  <Arrow />
                </button>
              </div>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
