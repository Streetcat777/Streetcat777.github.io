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
    src: "/brand/ascent-hour-logo.png",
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
    image: "/media/intro/ocean-wave-blur.jpg",
    imageSoft: "/media/intro/ocean-wave-soft.jpg",
    logo: "/brand/ascent-hour-logo.png",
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

  hero: {
    /** Two-line display lockup: "Ascent Hour" on line 1, "Productions" underneath */
    titleLines: ["Ascent Hour", "Productions"],
    eyebrow: "KOCHI  ✧  KERALA  ✧  INDIA",
    subtitle: "Every brand has a story worth bringing to life.",
    primaryCta: {
      label: "View Our Work",
      href: "#work",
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
        poster: "/media/intro/ocean-wave-soft.jpg",
        videoMaxOpacity: 1,
      },
    ],
  },

  about: {
    eyebrow: "ABOUT THE STUDIO",
    heading: "Motion With Precision & Purpose",
    /**
     * Broken into rhythmic lines that reveal smoothly on scroll.
     * Lightly paced from your studio statement.
     */
    lines: [
      "At Ascent Hour Productions, we believe every brand has a story worth bringing to life.",
      "Through our passion for cinematic videography and creative production, we transform ideas, identities and visions into compelling visual experiences.",
      "With an eye for detail and a passion for the art of filmmaking, we capture the essence of every subject through thoughtful composition, movement and perspective.",
      "From the smallest details to the bigger picture, we approach every project with creativity, precision and purpose.",
      "Whether showcasing a brand, capturing a product or creating a commercial experience, our aim is to craft visuals that capture attention and communicate with purpose.",
      "Together, we turn concepts into captivating imagery and bring ideas to life through the power of motion.",
    ],
    media: {
      still: "/media/about/studio-still.jpg",
      alt: "Ascent Hour Productions studio frame placeholder in monochrome tones",
      caption: "KOCHI PRODUCTION UNIT  ✧  PHASE 1 PLACEHOLDER",
    },
    stats: [
      { value: "[XX]+", label: "Projects", note: "Commercial & Brand Films" },
      { value: "[XX]+", label: "Brands", note: "Regional & National Partners" },
      { value: "[XX]", label: "Years", note: "Craft in Motion" },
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
};
