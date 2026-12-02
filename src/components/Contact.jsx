import { Check, Copy, ExternalLink, Github, Linkedin, Mail, Phone, Send } from "lucide-react";
import { useState } from "react";
import { site } from "../config/site.js";
import { BlueprintReveal, ScrollPrintText } from "./ScrollReveal.jsx";

function buildSocialLinks(contact) {
  const candidates = [
    { key: "github", label: "GitHub", url: contact.github, icon: Github },
    { key: "linkedin", label: "LinkedIn", url: contact.linkedin, icon: Linkedin },
    { key: "instagram", label: "Instagram", url: contact.instagram },
    { key: "youtube", label: "YouTube", url: contact.youtube },
    { key: "behance", label: "Behance", url: contact.behance },
    { key: "dribbble", label: "Dribbble", url: contact.dribbble },
  ];

  const links = candidates.filter((item) => Boolean(item.url));

  const whatsappDigits = String(contact.whatsapp || "").replace(/\D/g, "");
  if (whatsappDigits) {
    links.push({
      key: "whatsapp",
      label: "WhatsApp",
      url: `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        `Hi ${site.identity.displayName}, I saw your portfolio and would like to connect.`
      )}`,
    });
  }

  for (const extra of contact.otherLinks || []) {
    if (extra?.url && extra?.label) {
      links.push({ key: extra.label, label: extra.label, url: extra.url });
    }
  }

  return links;
}

function buildGmailComposeUrl(toEmail, subject = "", body = "") {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: toEmail,
  });
  if (subject) params.set("su", subject);
  if (body) params.set("body", body);
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export function Contact() {
  const { contact, identity, preferences } = site;
  const socialLinks = buildSocialLinks(contact);

  const [copied, setCopied] = useState(false);
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);

  async function handleCopyEmail() {
    if (!contact.email) return;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(contact.email);
      } else {
        const temp = document.createElement("textarea");
        temp.value = contact.email;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  function validate() {
    const next = {};
    if (!formState.name.trim()) next.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (formState.message.trim().length < 10) {
      next.message = "Please include a short message (at least 10 characters).";
    }
    return next;
  }

  function getComposedDraft() {
    const subject =
      formState.subject.trim() ||
      `Portfolio inquiry from ${formState.name.trim() || "Visitor"}`;
    const body = [
      `Name: ${formState.name.trim()}`,
      `Email: ${formState.email.trim()}`,
      "",
      formState.message.trim(),
    ].join("\n");
    return { subject, body };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const { subject, body } = getComposedDraft();
    const gmailUrl = buildGmailComposeUrl(contact.email, subject, body);
    const mailtoUrl = `mailto:${contact.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    if (!contact.formEndpoint) {
      window.open(gmailUrl, "_blank", "noopener,noreferrer");
      setSubmitResult({
        type: "info",
        text: "Gmail compose opened with your message draft.",
        gmailUrl,
        mailtoUrl,
      });
      return;
    }

    setSubmitting(true);
    setSubmitResult(null);

    try {
      const response = await fetch(contact.formEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: formState.name.trim(),
          email: formState.email.trim(),
          _subject: subject,
          _replyto: formState.email.trim(),
          _template: "table",
          message: formState.message.trim(),
        }),
      });

      const data = await response.json().catch(() => ({}));
      const confirmed =
        response.ok && (data.success === true || data.success === "true");

      if (!confirmed) {
        const rawMsg = String(data.message || "");
        if (/activat/i.test(rawMsg)) {
          setSubmitResult({
            type: "info",
            text: `One-time activation needed: FormSubmit has sent an "Activate Form" email to ${contact.email}. Open your Gmail inbox (or Spam/Updates) and click "Activate Form" once — after that, all messages will send directly. Meanwhile, you can also send this message via Gmail below:`,
            gmailUrl,
            mailtoUrl,
          });
          return;
        }
        throw new Error(rawMsg || "Delivery service could not confirm.");
      }

      setSubmitResult({
        type: "success",
        text: `Message sent successfully to ${contact.email}.`,
      });
      setFormState({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      setSubmitResult({
        type: "error",
        text: `Direct form submission could not reach FormSubmit (${error.message || "network blocked"}). You can send the exact same message immediately using Gmail or your Mail app:`,
        gmailUrl,
        mailtoUrl,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="contact" className="section" aria-labelledby="contact-heading">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">Contact</p>
            <h2 id="contact-heading" className="section-title">
              <ScrollPrintText text="Let's Build" accentText="Together." />
            </h2>
          </div>
          <p className="section-subtitle">
            <ScrollPrintText
              text={
                identity.availability
                  ? `${identity.availability}. Reach out directly by email for internships, project collaborations, or web development roles.`
                  : "Reach out directly by email for project collaborations or development inquiries."
              }
              speedMs={10}
              showCaret={false}
              badge="Copy"
            />
          </p>
        </div>

        <div className="contact-grid">
          <BlueprintReveal className="contact-card" delay={0.05}>
            <p className="dossier-label">Direct Email</p>
            <div className="email-row">
              <a
                href={buildGmailComposeUrl(contact.email)}
                target="_blank"
                rel="noopener noreferrer"
                className="email-link"
              >
                {contact.email}
              </a>
              <button
                type="button"
                className="card-action-btn"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>

            <div className="contact-cta-row">
              <a
                href={buildGmailComposeUrl(contact.email)}
                className="btn btn-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Mail size={17} aria-hidden="true" />
                <span>Send via Gmail</span>
                <ExternalLink size={15} aria-hidden="true" />
              </a>

              <a href={`mailto:${contact.email}`} className="btn btn-secondary">
                <span>Mail App</span>
              </a>
            </div>

            {contact.phone && (
              <div style={{ marginTop: "1.5rem", paddingTop: "1.25rem", borderTop: "1px solid var(--border)" }}>
                <p className="dossier-label">Phone</p>
                <a
                  href={`tel:${contact.phone.replace(/\s+/g, "")}`}
                  className="card-action-btn"
                >
                  <Phone size={15} aria-hidden="true" />
                  <span>{contact.phone}</span>
                </a>
              </div>
            )}

            {socialLinks.length > 0 && (
              <div style={{ marginTop: "1.5rem", paddingTop: "1.25rem", borderTop: "1px solid var(--border)" }}>
                <p className="dossier-label">Social Profiles</p>
                <div className="social-links" style={{ marginTop: 0 }} aria-label="Social profiles">
                  {socialLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                      <a
                        key={link.key}
                        href={link.url}
                        className="card-action-btn"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {Icon && <Icon size={15} aria-hidden="true" />}
                        <span>{link.label}</span>
                        <ExternalLink size={14} aria-hidden="true" />
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </BlueprintReveal>

          {preferences.showContactForm && (
            <BlueprintReveal delay={0.14}>
            <form
              className="contact-card contact-form"
              onSubmit={handleSubmit}
              noValidate
              aria-label="Send a message"
            >
              <div className="field-group">
                <label htmlFor="contact-name" className="field-label">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  className="field-input"
                  value={formState.name}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      name: event.target.value,
                    }))
                  }
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <p className="field-error">{errors.name}</p>}
              </div>

              <div className="field-group">
                <label htmlFor="contact-email" className="field-label">
                  Your Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  className="field-input"
                  value={formState.email}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      email: event.target.value,
                    }))
                  }
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && <p className="field-error">{errors.email}</p>}
              </div>

              <div className="field-group">
                <label htmlFor="contact-subject" className="field-label">
                  Subject (optional)
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  className="field-input"
                  value={formState.subject}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      subject: event.target.value,
                    }))
                  }
                />
              </div>

              <div className="field-group">
                <label htmlFor="contact-message" className="field-label">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  className="field-textarea"
                  value={formState.message}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      message: event.target.value,
                    }))
                  }
                  aria-invalid={Boolean(errors.message)}
                />
                {errors.message && (
                  <p className="field-error">{errors.message}</p>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                <Send size={16} aria-hidden="true" />
                <span>{submitting ? "Sending..." : "Send Message"}</span>
              </button>

              <p className="form-helper">
                Delivered via FormSubmit directly to {contact.email}, with Gmail
                &amp; Mail App fallback.
              </p>

              {submitResult && (
                <div
                  className={`form-status form-status-${submitResult.type}`}
                  role="status"
                >
                  <p style={{ margin: 0 }}>{submitResult.text}</p>
                  {(submitResult.gmailUrl || submitResult.mailtoUrl) && (
                    <div className="contact-cta-row" style={{ marginTop: "0.75rem" }}>
                      {submitResult.gmailUrl && (
                        <a
                          href={submitResult.gmailUrl}
                          className="card-action-btn"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <span>Open in Gmail</span>
                          <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      )}
                      {submitResult.mailtoUrl && (
                        <a href={submitResult.mailtoUrl} className="card-action-btn">
                          <span>Open Mail App</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}
            </form>
            </BlueprintReveal>
          )}
        </div>
      </div>
    </section>
  );
}
