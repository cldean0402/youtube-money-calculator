"use client";

import { useState, type FormEvent } from "react";
import type { UiStrings } from "../../lib/ui-strings";

type Status = "idle" | "sending" | "sent" | "error";

// Posts to the site's own Worker, which keeps the message for the owner.
export default function ContactForm({ strings }: { strings: UiStrings }) {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [rateLimited, setRateLimited] = useState(false);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const next: typeof errors = {};
    if (!name) next.name = strings.contactInvalidName;
    if (!/^[^\s@]+@[^\s@]+$/.test(email)) next.email = strings.contactInvalidEmail;
    if (!message) next.message = strings.contactInvalidMessage;
    setErrors(next);
    if (Object.keys(next).length) {
      const first = form.querySelector<HTMLElement>("[aria-invalid=\"true\"]");
      first?.focus();
      return;
    }
    setStatus("sending");
    setRateLimited(false);
    fetch("/api/_site/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, message }),
    })
      .then(async (res) => {
        if (res.ok) { setStatus("sent"); form.reset(); return; }
        if (res.status === 429) setRateLimited(true);
        throw new Error(String(res.status));
      })
      .catch(() => setStatus("error"));
  }

  const text = status === "sent" ? strings.contactSent : status === "error" ? (rateLimited ? strings.contactRateLimited : strings.contactError) : "";

  return (
    <form className="yp-contact-form" data-shipsite-contact data-state={status} onSubmit={submit} noValidate aria-label={strings.contactFormLabel}>
      <h2>{strings.contactFormTitle}</h2>
      <div className="yp-field">
        <label htmlFor="contact-name">{strings.nameLabel}</label>
        <input id="contact-name" name="name" type="text" autoComplete="name" required aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "contact-name-err" : undefined} onChange={() => errors.name && setErrors((s) => ({ ...s, name: undefined }))} />
        {errors.name ? <p id="contact-name-err" className="yp-hint yp-error">{errors.name}</p> : null}
      </div>
      <div className="yp-field">
        <label htmlFor="contact-email">{strings.emailLabel}</label>
        <input id="contact-email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "contact-email-err" : undefined} onChange={() => errors.email && setErrors((s) => ({ ...s, email: undefined }))} />
        {errors.email ? <p id="contact-email-err" className="yp-hint yp-error">{errors.email}</p> : null}
      </div>
      <div className="yp-field">
        <label htmlFor="contact-message">{strings.messageLabel}</label>
        <textarea id="contact-message" name="message" required aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "contact-message-err" : undefined} onChange={() => errors.message && setErrors((s) => ({ ...s, message: undefined }))} />
        {errors.message ? <p id="contact-message-err" className="yp-hint yp-error">{errors.message}</p> : null}
      </div>
      <button className="yp-btn yp-btn--primary" type="submit" aria-busy={status === "sending"}>{status === "sending" ? strings.sending : strings.send}</button>
      <p className="yp-hint">{strings.contactPrivacyNote}</p>
      <p className="yp-form-status" data-shipsite-status role="status" aria-live="polite" data-state={status}>{text}</p>
    </form>
  );
}
