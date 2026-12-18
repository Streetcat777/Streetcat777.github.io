/**
 * ============================================================================
 * ASCENT HOUR PRODUCTIONS — MASTER SITE CONFIGURATION (/data/site.js)
 * ============================================================================
 * Edit all brand copy, contact details, media paths, services, stats, and
 * palette metadata from this single file. No component hard-codes media URLs.
 */

export const SITE = {
  brand: {
    name: "Ascent Hour",
    fullName: "Ascent Hour Productions",
    descriptor: "Video Production Studio",
    location: "Kochi, Kerala, India",
    tagline: "Every brand has a story worth bringing to life.",
    copyright: "© 2026 Ascent Hour Productions. All rights reserved.",
  },

  /**
   * Brand Logo Configuration
   * Replace /public/brand/ascent-hour-logo.png (or set src to a transparent
   * /brand/ascent-hour-logo.svg). Keeping hasBlackBackground: true applies
   * CSS mix-blend-mode: screen so pure black backgrounds disappear over media.
   */
  brandLogo: {
    src: "/brand/ascent-hour-logo.webp",
    markSrc: "/brand/ah-mark.png",
    alt: "Ascent Hour Productions",
    width: 1068,
    height: 332,
  },

  /**
   * Opening Intro / Loader Sequence Configuration
   * Uses pre-rendered blurred + soft wave copies (zero live blur animation).
   */
  intro: {
    enabled: true,
    sessionStorageKey: "ascent_hour_intro_seen_v1",
    durationMs: 3600,
    reducedMotionDurationMs: 1200,
    scaleStart: 1.08,
    scaleEnd: 1.0,
    image: "/media/intro/ocean-wave-blur.webp",
    imageSoft: "/media/intro/ocean-wave-soft.webp",
    logo: "/brand/ascent-hour-logo.webp",
    useSplitReveal: true,
    allowSkip: true,
  },

  /**
   * Typography configuration (see /app/globals.css & /public/fonts/)
   * To swap the demo Vellane font for a commercial license copy:
   * replace /public/fonts/Vellane.otf and /public/fonts/Vellane.ttf.
   * Playfair Display is automatically wired as the Google Fonts fallback.
   */
  typography: {
    displayFontName: "Vellane",
    fallbackDisplayFont: "Playfair Display, Georgia, serif",
    bodyFont: "Inter, system-ui, sans-serif",
  },

  /**
   * Monochrome Grey / Silver Theme Tokens (Base #A6A6A6)
   * Mirrored in /app/globals.css CSS variables & Tailwind @theme tokens.
   */
  theme: {
    baseHex: "#A6A6A6",
    scale: {
      50: "#F2F2F2",
      100: "#E6E6E6",
      200: "#D9D9D9",
      300: "#C2C2C2",
      400: "#A6A6A6",
      500: "#8C8C8C",
      600: "#737373",
      700: "#595959",
      800: "#404040",
      900: "#262626",
      950: "#111111",
      980: "#0A0A0A",
    },
    paleCardSurface: "#ECEFF0",
  },

  navigation: [
    { label: "Home", href: "/#hero", index: "01" },
    { label: "Work", href: "/#g-rigs", index: "02" },
    { label: "Services", href: "/#services", index: "03" },
    { label: "About", href: "/#about", index: "04" },
    { label: "Contact", href: "/#contact", index: "05" },
  ],

  /**
   * Minimalist Editorial Footer Configuration
   * Leave optional unpublished/unverified links empty so no broken or dummy links render.
   */
  footer: {
    cta: {
      eyebrow: "YOUR VISION. OUR CRAFT.",
      headline: "Let’s Create Something Remarkable.",
      buttonLabel: "Start a Project",
      href: "/#contact",
    },
    exploreLinks: [
      { label: "Our Work", href: "/#work" },
      { label: "Services", href: "/#services" },
      { label: "The Studio", href: "/#about" },
    ],
    journalHref: "",
    linkedinHref: "",
    companyProfileHref: "",
  },

  hero: {
    eyebrow: "EVERY BRAND HAS A STORY WORTH BRINGING TO LIFE.",
    titleLines: ["Beyond the Ordinary.", "Into the Extraordinary."],
    subtitle: "Commercial. Corporate. Cinematic.",
    locationLabel: "KOCHI — KERALA — INDIA",
    primaryCta: {
      label: "Explore Our Work",
      href: "#work",
    },
    secondaryCta: {
      label: "Start a Project",
      href: "#contact",
    },
    scrollPrompt: "Featured Projects",
    /**
     * Multi-scene hero background reels (crossfades automatically every 7s,
     * and can also be switched manually using the indicator dots).
     * Swap files inside /public/media/hero/ for Phase 2.
     */
    /**
     * Hold on the ocean wave image (~1.2s) after hand-off before dissolving
     * into the infinite seamless cloud loop behind the Hero.
     */
    sceneSwitchIntervalMs: 7500,
    videoFadeDelayMs: 1200,
    scenes: [
      {
        id: "cloud-reel",
        label: "Infinite Cloud Timelapse",
        video: "/media/hero/hero.mp4",
        poster: "/media/intro/ocean-wave-soft.webp",
        videoMaxOpacity: 1,
      },
    ],
  },

  about: {
    eyebrow: "ABOUT THE STUDIO",
    heading: "Motion With Precision & Purpose",
    /**
     * Studio narrative displayed line-by-line in the About section.
     */
    lines: [
      "At Ascent Hour Productions, we bring together creative direction, cinematic execution and thoughtful post-production to create distinctive visual experiences.",
      "Based in Kochi, our work spans commercial productions, corporate narratives, fashion, lifestyle and technology. We approach each project with a clear understanding of its identity, audience and creative objectives.",
      "From concept development to final delivery, our focus remains on visual precision, consistency and purposeful execution.",
    ],
  },

  services: {
    eyebrow: "WHAT WE CRAFT",
    heading: "Production Capabilities",
    intro:
      "End-to-end visual production tailored for brands, agencies, and creative founders across Kerala and beyond.",
    items: [
      {
        id: "brand-films",
        icon: "aperture",
        title: "Brand Films",
        description:
          "Narrative-led films that articulate your identity, culture, and long-term vision.",
      },
      {
        id: "commercial-ad-films",
        icon: "cinema",
        title: "Commercial & Ad Films",
        description:
          "High-impact campaign spots built for broadcast, cinema halls, and digital launches.",
      },
      {
        id: "product-videography",
        icon: "lens",
        title: "Product Videography",
        description:
          "Precision tabletop lighting, macro motion control, and tactile surface storytelling.",
      },
      {
        id: "corporate-promotional",
        icon: "frame",
        title: "Corporate & Promotional Videos",
        description:
          "Executive profiles, facility showcases, and launch films with clean editorial polish.",
      },
      {
        id: "social-media-reels",
        icon: "motion",
        title: "Social Media Reels",
        description:
          "Vertical and square cutdowns engineered for pacing, retention, and visual authority.",
      },
      {
        id: "post-production",
        icon: "waveform",
        title: "Post-Production",
        description:
          "Editorial cutting, monochrome and cinema colour grading, sound design, and mastering.",
      },
    ],
  },

  contact: {
    eyebrow: "START A PROJECT",
    heading: "Let's Frame Your Next Film",
    blurb:
      "Share your brief, timeline, or campaign vision. Based in Kochi, working across Kerala and India.",
    /**
     * Studio contact details — wired across Contact section, Full-Screen Menu,
     * Footer, SEO metadata, and JSON-LD LocalBusiness schema.
     */
    email: "ascenthourmedia@gmail.com",
    emailHref: "mailto:ascenthourmedia@gmail.com",
    phone: "+91 75588 43239",
    phoneHref: "tel:+917558843239",
    telephoneE164: "+917558843239",
    whatsappHref:
      "https://wa.me/917558843239?text=Hello%20Ascent%20Hour%20Productions%2C%20I%20would%20like%20to%20discuss%20a%20video%20project.",
    whatsappLabel: "Chat on WhatsApp",
    instagramLabel: "@ascenthour",
    instagramHref:
      "https://www.instagram.com/ascenthour?cnvx=MWE1NnluMWtpMzFjNw%3D%3D&utm_source=qr",
    location: "Kochi, Kerala, India",
    form: {
      cardTitle: "PROJECT ENQUIRY",
      projectTypes: [
        "Brand Film",
        "Commercial",
        "Product Video",
        "Corporate Video",
        "Social Content",
        "Other",
      ],
      submitLabel: "Send Enquiry",
      successMessage:
        "Thank you — your enquiry has been received. Our Kochi production team will respond shortly.",
      missingKeyMessage:
        "Form validation passed! Configure NEXT_PUBLIC_WEB3FORMS_KEY or NEXT_PUBLIC_FORMSPREE_ID in .env.local to receive live submissions.",
    },
  },

  seo: {
    title: "Ascent Hour Productions | Cinematic Video Production Studio in Kochi, Kerala",
    description:
      "Ascent Hour Productions is a cinematic video production studio in Kochi, Kerala, India crafting brand films, commercials, product videography, and visual stories.",
    keywords: [
      "Ascent Hour Productions",
      "Video Production Kochi",
      "Commercial Film Production Kerala",
      "Brand Films India",
      "Product Videography Kochi",
      "Ad Film Makers Kerala",
    ],
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://ascenthour.in",
    ogImage: "/brand/og-image.png",
    ogImageWidth: 1200,
    ogImageHeight: 630,
    coordinates: {
      latitude: 9.9312,
      longitude: 76.2673,
    },
  },

  privacyPolicy: {
    title: "Privacy Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Information We Collect",
        body: "When you submit an enquiry through our contact form, we collect your name, email address, optional company name, project category, and project brief solely to respond to your production inquiry.",
      },
      {
        heading: "2. How We Use Information",
        body: "Your details are used strictly for project communication, scheduling consultations, and preparing production estimates. We never sell, rent, or distribute your contact details to third parties.",
      },
      {
        heading: "3. Third-Party Form Processing",
        body: "Enquiries are transmitted securely via our configured form provider (Web3Forms or Formspree). Essential technical logs may be retained temporarily for spam prevention and delivery reliability.",
      },
      {
        heading: "4. Contact & Deletion Requests",
        body: "You may request deletion or correction of any inquiry data at any time by contacting Ascent Hour Productions in Kochi, Kerala via our studio email listed on this website.",
      },
    ],
  },

  termsAndConditions: {
    title: "Terms & Conditions",
    subtitle: "Ascent Hour Productions",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Introduction",
        paragraphs: [
          "This website, https://ascenthour.in/, is operated by Ascent Hour Productions, an independent creative production studio based in Kochi, Kerala, India.",
          "Throughout this website, the terms “we”, “us” and “our” refer to Ascent Hour Productions.",
          "By accessing our website or engaging our services, you agree to these Terms & Conditions, where applicable, together with any separately agreed project quotation or service agreement.",
        ],
      },
      {
        heading: "2. Scope of Services",
        paragraphs: [
          "Ascent Hour Productions provides creative and professional production services, including:",
        ],
        bullets: [
          "Commercial and cinematic videography",
          "Corporate and documentary content",
          "Fashion and lifestyle productions",
          "Product photography and videography",
          "Social media content production",
          "Creative direction",
          "Editing and post-production",
        ],
        afterParagraphs: [
          "The scope, deliverables, pricing and production requirements of each project shall be established through a mutually approved quotation or service agreement.",
        ],
      },
      {
        heading: "3. Bookings and Payments",
        paragraphs: [
          "Project bookings are subject to availability and written confirmation.",
          "Unless otherwise agreed in writing:",
        ],
        bullets: [
          "A 50% advance payment is required to confirm a production booking.",
          "The remaining 50% shall be payable before the release of final deliverables.",
          "Additional services outside the agreed project scope may incur additional charges.",
          "Travel, accommodation, equipment rentals, location charges and other production-related expenses shall be communicated to the client where applicable.",
          "Applicable taxes shall be charged in accordance with prevailing regulations.",
        ],
        afterParagraphs: [
          "Production dates shall be considered confirmed upon receipt of the agreed advance payment and written approval of the project terms.",
        ],
      },
      {
        heading: "4. Pricing and Quotations",
        paragraphs: [
          "All quotations are based on the specific requirements, production complexity, duration and deliverables of the project.",
          "Changes to an approved project brief may require a revised quotation.",
          "Ascent Hour Productions reserves the right to revise its general service pricing. Such revisions shall not affect previously confirmed projects unless mutually agreed.",
        ],
      },
      {
        heading: "5. Cancellations and Rescheduling",
        paragraphs: [
          "Clients requesting cancellation or rescheduling must communicate their request in writing.",
          "Unless otherwise specified in the project agreement, the following cancellation charges shall apply:",
        ],
        bullets: [
          "More than 14 days before the confirmed production date: 25% of the agreed project value.",
          "Between 7 and 14 days before the confirmed production date: 50% of the agreed project value.",
          "Less than 7 days before the confirmed production date: 75% of the agreed project value.",
          "On the production date or after production has commenced: up to 100% of the agreed project value, depending on work completed and commitments incurred.",
        ],
        afterParagraphs: [
          "Cancellation charges shall be reasonable and proportionate to work performed, resources committed and losses incurred, subject to applicable law.",
          "Any advance payment received shall be adjusted against the applicable cancellation charges. Non-recoverable third-party expenses may also be payable where previously agreed, without double recovery.",
          "Rescheduling is subject to availability and may involve additional production expenses.",
        ],
      },
      {
        heading: "6. Refund Policy",
        paragraphs: [
          "Where a refund is applicable, the amount shall be determined based on the agreed project terms, completed work and reasonable non-recoverable expenses.",
          "Approved refunds shall ordinarily be processed within 7–14 business days.",
          "Where Ascent Hour Productions cancels a project and cannot provide a mutually acceptable alternative, payments relating to services not delivered shall be refunded, subject to applicable law.",
          "Nothing in this policy limits any mandatory statutory consumer rights.",
        ],
      },
      {
        heading: "7. Revisions and Additional Work",
        paragraphs: [
          "Unless otherwise agreed, each project includes up to two rounds of reasonable revisions within the approved creative brief.",
          "Additional revisions, substantial changes to the original concept, reshoots or new deliverables may incur additional charges.",
          "Clients are responsible for providing clear and consolidated feedback within the agreed review period.",
        ],
      },
      {
        heading: "8. Project Delivery",
        paragraphs: [
          "Estimated delivery timelines shall be communicated during project confirmation.",
          "Delivery schedules may be affected by changes in project scope, delayed client feedback, outstanding payments, unforeseen circumstances or third-party dependencies.",
          "Final deliverables shall be provided digitally in the formats and resolutions agreed upon before production.",
        ],
      },
      {
        heading: "9. Intellectual Property and Usage Rights",
        paragraphs: [
          "Ownership, licensing and usage rights relating to final productions shall be determined by the applicable project agreement.",
          "Unless expressly agreed otherwise in writing, Ascent Hour Productions retains its rights in original production materials, editing project files, creative assets and raw footage, subject to applicable law and third-party rights.",
          "The client shall receive the agreed usage rights for final deliverables upon completion of payment.",
          "Music, stock footage, fonts and other third-party assets remain subject to their respective licensing conditions.",
        ],
      },
      {
        heading: "10. Raw Footage and Project Files",
        paragraphs: [
          "Raw footage, unedited photographs, editing project files and working production assets are not included in standard project deliverables unless expressly specified in the quotation.",
          "Requests for such materials may be subject to additional charges, availability and applicable licensing restrictions.",
        ],
      },
      {
        heading: "11. Portfolio and Promotional Usage",
        paragraphs: [
          "Subject to client approval, confidentiality obligations and applicable rights, Ascent Hour Productions may showcase completed productions on its website, social media platforms, showreels and promotional materials.",
          "Confidential, unreleased or restricted client content shall not be publicly disclosed without appropriate authorisation.",
        ],
      },
      {
        heading: "12. Client Responsibilities",
        paragraphs: ["Clients are responsible for:"],
        bullets: [
          "Providing accurate project information and requirements.",
          "Obtaining necessary permissions for locations, participants and materials under their control.",
          "Providing timely approvals and feedback.",
          "Ensuring that materials supplied for production do not infringe third-party rights.",
          "Completing payments in accordance with agreed terms.",
        ],
      },
      {
        heading: "13. Confidentiality",
        paragraphs: [
          "Ascent Hour Productions respects the confidentiality of client information, unpublished campaigns, internal communications and sensitive production materials.",
          "Confidential information shall not be disclosed to unauthorised parties except where necessary for project execution, with appropriate safeguards, or where required by law.",
          "Additional confidentiality requirements may be established through a separate non-disclosure agreement.",
        ],
      },
      {
        heading: "14. Force Majeure",
        paragraphs: [
          "Neither party shall be responsible for delays or inability to perform obligations caused by circumstances reasonably beyond its control, including natural disasters, severe weather, government restrictions, emergencies and significant infrastructure disruptions.",
          "Both parties shall make reasonable efforts to arrange alternative production dates or appropriate settlements.",
        ],
      },
      {
        heading: "15. Website Content and Copyright",
        paragraphs: [
          "All original branding, logos, graphics, photographs, videos, written content and other materials displayed on this website are owned by or licensed to Ascent Hour Productions or their respective rights holders.",
          "Unauthorised reproduction, distribution, commercial exploitation or modification of protected website content is prohibited, except where permitted by law.",
        ],
      },
      {
        heading: "16. Prohibited Use",
        paragraphs: ["Users must not use this website to:"],
        bullets: [
          "Engage in unlawful or fraudulent activities.",
          "Infringe intellectual property rights.",
          "Submit false or misleading information.",
          "Distribute malicious software or harmful content.",
          "Collect personal information without authorisation.",
          "Interfere with website security or functionality.",
        ],
      },
      {
        heading: "17. Third-Party Links",
        paragraphs: [
          "Our website may contain links to external websites, social media platforms and third-party services.",
          "Ascent Hour Productions is not responsible for the content, availability or privacy practices of independently operated third-party platforms.",
        ],
      },
      {
        heading: "18. Limitation of Liability",
        paragraphs: [
          "Ascent Hour Productions shall exercise reasonable professional care in delivering its services.",
          "To the extent permitted by applicable law, liability for claims arising from a specific project shall generally be limited to the fees paid for that project.",
          "Nothing in these Terms excludes liability that cannot lawfully be excluded, including applicable liability for fraud, wilful misconduct or mandatory statutory obligations.",
        ],
      },
      {
        heading: "19. Changes to These Terms",
        paragraphs: [
          "Ascent Hour Productions reserves the right to update these Terms & Conditions periodically.",
          "Updated terms shall apply prospectively upon publication. Previously confirmed projects shall remain governed by their agreed contractual terms unless otherwise mutually agreed.",
        ],
      },
      {
        heading: "20. Governing Law and Jurisdiction",
        paragraphs: [
          "These Terms & Conditions shall be governed by the applicable laws of India.",
          "The parties shall first attempt to resolve disputes through good-faith discussion.",
          "Unresolved disputes shall be subject to the jurisdiction of competent courts in Ernakulam, Kerala, without restricting any mandatory statutory remedies available to consumers.",
        ],
      },
      {
        heading: "21. Contact Information",
        paragraphs: [
          "For enquiries regarding these Terms & Conditions, please contact Ascent Hour Productions (Kochi, Kerala, India) via our official website enquiry form at https://ascenthour.in/ or Instagram (@ascenthour).",
        ],
      },
    ],
  },
};
