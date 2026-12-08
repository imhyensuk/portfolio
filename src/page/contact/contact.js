import React, { useEffect, useState } from 'react';
import { useLang } from '../../context/LanguageContext';
import { useGsap } from '../../lib/motion';
import { Scramble, bindReveals } from '../../components/Text';
import PageHero from '../../components/PageHero';
import CopyEmail from '../../components/CopyEmail';
import './contact.css';

const EMAIL = 'him21176@gmail.com';

function SeoulClock({ label }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const time = now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Seoul', hour12: false });
  const date = now.toLocaleDateString('en-US', { timeZone: 'Asia/Seoul', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  return (
    <div className="ct-clock hud">
      <span className="eyebrow">{label}</span>
      <span className="ct-clock-time">{time}</span>
      <span className="eyebrow">{date} · KST</span>
    </div>
  );
}

export default function Contact() {
  const { t, lang } = useLang();
  const ct = t.contact;
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState('idle');

  const scope = useGsap((root) => bindReveals(root), [lang, status]);

  const onChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const onSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(form.subject || 'Portfolio Contact');
    const body = encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    setStatus('done');
  };

  const fields = [
    { name: 'name', label: ct.nameLabel, type: 'text', required: true },
    { name: 'email', label: ct.emailInputLabel, type: 'email', required: true },
    { name: 'subject', label: ct.subjectLabel, type: 'text' },
  ];

  return (
    <div className="contact page" ref={scope}>
      <PageHero
        index="07"
        label={ct.label}
        lines={lang === 'ko' ? ['함께', '소통해요'] : ["Let's", 'Connect']}
        lead={ct.desc}
      />

      <section className="sec sec--dark">
        <div className="wrap ct-grid">
          <aside className="ct-info">
            <SeoulClock label={ct.currentTime} />
            <div data-reveal>
              <CopyEmail variant="block" />
            </div>
            <div className="ct-details" data-reveal>
              {[
                { k: ct.locationLabel, v: ct.locationValue },
                { k: ct.emailLabel, v: EMAIL, href: `mailto:${EMAIL}` },
                { k: ct.responseLabel, v: ct.responseValue },
              ].map(({ k, v, href }) => (
                <div key={k} className="ct-detail">
                  <span className="eyebrow">{k}</span>
                  {href ? <a href={href}>{v}</a> : <span>{v}</span>}
                </div>
              ))}
            </div>
            <div className="ct-socials" data-reveal>
              {[
                { k: ct.githubLabel, href: 'https://github.com/imhyensuk' },
                { k: ct.emailLabel, href: `mailto:${EMAIL}` },
              ].map(({ k, href }) => (
                <a key={k} href={href} className="ct-social" target="_blank" rel="noopener noreferrer">
                  <span>{k}</span><span>↗</span>
                </a>
              ))}
            </div>
          </aside>

          <div className="ct-form-wrap" data-reveal>
            <Scramble className="eyebrow" text={lang === 'ko' ? '[ 메시지 작성 ]' : '[ COMPOSE MESSAGE ]'} />
            {status === 'done' ? (
              <div className="ct-done">
                <span className="ct-done-mark">✓</span>
                <h3 className="h1">{ct.successTitle}</h3>
                <p className="lead">{ct.successText}</p>
                <button className="btn btn-ghost" onClick={() => setStatus('idle')}>{ct.sendAgain}</button>
              </div>
            ) : (
              <form className="ct-form" onSubmit={onSubmit}>
                {fields.map((f, i) => (
                  <label key={f.name} className="ct-field">
                    <span className="eyebrow">{String(i + 1).padStart(2, '0')} / {f.label}{f.required ? ' *' : ''}</span>
                    <input name={f.name} type={f.type} value={form[f.name]} onChange={onChange} required={f.required} autoComplete="off" />
                  </label>
                ))}
                <label className="ct-field">
                  <span className="eyebrow">04 / {ct.messageLabel} *</span>
                  <textarea name="message" rows={5} value={form.message} onChange={onChange} required />
                </label>
                <button type="submit" className="btn btn-light btn-lg ct-submit">
                  {ct.sendBtn} <span className="btn-arrow">→</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
