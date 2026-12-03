/**
 * Central site configuration for Vinay Kumar Gupta's portfolio.
 * Edit this file to update identity, contact links, appearance tokens, and section toggles.
 * Design reference: https://touquirakhtar.com/ (visual inspiration only)
 */

export const site = {
  websiteUrl: "https://vinay-portfolio.vercel.app/",
  storageKeys: {
    motion: "vinay-portfolio-motion-enabled",
  },

  identity: {
    fullName: "Vinay Kumar Gupta",
    displayName: "Vinay",
    profession: "CS | Full Stack Developer",
    roleLine2: "Open to internships",
    location: "Ghaziabad, India",
    availability: "Open to internships",
    headline: "I build fast, clean websites.",
    intro:
      "I am a Computer Science student with a strong interest in Full Stack Web Development, from the interface to the backend.",
    about:
      "I'm Vinay, a Computer Science student and full stack developer from Ghaziabad, India. I build websites and web apps. As part of a team, I built the frontend of Mednexa, a patient case taking management system, using React and Firebase. I'm currently open to internships.",
    portrait: "./assets/portrait.jpg",
    resume: "",
    favicon: "./assets/favicon.svg",
  },

  contact: {
    email: "vinaykumargupta680@gmail.com",
    formEndpoint: "https://formsubmit.co/ajax/vinaykumargupta680@gmail.com",
    phone: "9555726151",
    whatsapp: "9555726151",
    instagram:
      "https://www.instagram.com/_vinay._gupta?dmpr=MTV0YTJ0Zmg4azN3dg==",
    youtube: "",
    linkedin:
      "https://www.linkedin.com/in/vinay-kumar-gupta-059985425?utm_source=share_via&utm_content=profile&utm_medium=member_android",
    github: "https://github.com/vinaykumargupta680-ops",
    behance: "",
    dribbble: "",
    otherLinks: [],
  },

  portfolio: {
    featuredProjectIds: ["mednexa", "calculator"],
    categories: [],
    clientLogos: [],
    processSteps: [],
    skills: [],
    tools: [],
    awards: [],
    testimonials: [],
    metrics: [],
  },

  appearance: {
    style: "cinematic minimal, premium, editorial, refined typography",
    theme: "dark",
    background: "#040405",
    text: "#f2efeb",
    accent: "#d12031",
    muted: "#8e8a88",
    displayFont: "Anton",
    bodyFont: "Manrope",
    accentFont: "Caveat",
    animationIntensity: "balanced",
    language: "English",
  },

  preferences: {
    showAwards: false,
    showEducation: false,
    showExperience: false,
    showBeforeAfter: false,
    showClientLogos: false,
    showTestimonials: false,
    showContactForm: true,
    showDownloadResume: false,
    showProjectArchive: false,
  },
};

export const motionEase = [0.22, 1, 0.36, 1];

/**
 * Builds a WhatsApp draft URL from a phone number string.
 * Prepends India's country code (91) for 10-digit numbers when location is India.
 */
export function buildWhatsAppUrl(rawNumber) {
  const digits = String(rawNumber || "").replace(/\D/g, "");
  if (!digits) return "";
  const normalized =
    digits.length === 10 &&
    site.identity.location?.toLowerCase().includes("india")
      ? `91${digits}`
      : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(
    `Hi ${site.identity.displayName}, I saw your portfolio and would like to connect.`
  )}`;
}
