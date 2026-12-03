import { ArrowUp, Github, Instagram, Linkedin, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl, site } from "../config/site.js";
import { BlueprintReveal } from "./ScrollReveal.jsx";

export function Footer() {
  const year = new Date().getFullYear();
  const { identity, contact } = site;
  const whatsappUrl = buildWhatsAppUrl(contact.whatsapp);

  return (
    <footer className="site-footer">
      <BlueprintReveal className="container footer-inner">
        <div>
          <a href="#top" className="brand-wordmark" style={{ fontSize: "1.25rem" }}>
            <span>{identity.displayName}</span>
            <span className="brand-dot" aria-hidden="true" />
          </a>
          <p className="footer-meta">
            &copy; {year} {identity.fullName}
            {identity.location ? ` · ${identity.location}` : ""}
          </p>
        </div>

        <div className="footer-actions">
          {contact.github && (
            <a
              href={contact.github}
              className="card-action-btn"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
            >
              <Github size={15} aria-hidden="true" />
              <span>GitHub</span>
            </a>
          )}
          {contact.linkedin && (
            <a
              href={contact.linkedin}
              className="card-action-btn"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
            >
              <Linkedin size={15} aria-hidden="true" />
              <span>LinkedIn</span>
            </a>
          )}
          {contact.instagram && (
            <a
              href={contact.instagram}
              className="card-action-btn"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram profile"
            >
              <Instagram size={15} aria-hidden="true" />
              <span>Instagram</span>
            </a>
          )}
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              className="card-action-btn"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
            >
              <MessageCircle size={15} aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          )}
          {contact.email && (
            <a href={`mailto:${contact.email}`} className="card-action-btn">
              {contact.email}
            </a>
          )}
          <a href="#top" className="card-action-btn" aria-label="Back to top">
            <ArrowUp size={15} aria-hidden="true" />
            <span>Top</span>
          </a>
        </div>
      </BlueprintReveal>
    </footer>
  );
}
