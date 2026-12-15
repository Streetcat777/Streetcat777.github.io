import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import { SITE } from "@/data/site";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(SITE.seo.siteUrl),
  title: SITE.seo.title,
  description: SITE.seo.description,
  keywords: SITE.seo.keywords,
  authors: [{ name: SITE.brand.fullName }],
  creator: SITE.brand.fullName,
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE.seo.siteUrl.replace(/\/$/, "")}/`,
    siteName: SITE.brand.fullName,
    title: SITE.seo.title,
    description: SITE.seo.description,
    images: [
      {
        url: SITE.seo.ogImage,
        width: SITE.seo.ogImageWidth,
        height: SITE.seo.ogImageHeight,
        type: "image/png",
        alt: `${SITE.brand.fullName} — ${SITE.brand.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.seo.title,
    description: SITE.seo.description,
    images: [SITE.seo.ogImage],
  },
  robots: {
    index: true,
    follow: true,
  },
  other: {
    "contact:email": SITE.contact.email,
    "contact:phone_number": SITE.contact.telephoneE164,
    "business:contact_data:locality": "Kochi",
    "business:contact_data:region": "Kerala",
    "business:contact_data:country_name": "India",
    "business:contact_data:email": SITE.contact.email,
    "business:contact_data:phone_number": SITE.contact.telephoneE164,
  },
};

export const viewport = {
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE.seo.siteUrl}/#organization`,
    name: SITE.brand.fullName,
    alternateName: SITE.brand.name,
    description: SITE.seo.description,
    url: SITE.seo.siteUrl,
    image: `${SITE.seo.siteUrl}${SITE.seo.ogImage}`,
    email: SITE.contact.email,
    telephone: SITE.contact.telephoneE164,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: SITE.contact.telephoneE164,
      email: SITE.contact.email,
      contactType: "customer service",
      areaServed: "IN",
      availableLanguage: ["English", "Malayalam"],
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Kochi",
      addressRegion: "Kerala",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: SITE.seo.coordinates.latitude,
      longitude: SITE.seo.coordinates.longitude,
    },
    areaServed: ["Kochi", "Kerala", "India"],
    sameAs: [SITE.contact.instagramHref],
    knowsAbout: SITE.services.items.map((service) => service.title),
  };

  const prePaintScript = `try{if(sessionStorage.getItem(${JSON.stringify(
    SITE.intro.sessionStorageKey
  )})==='1'){document.documentElement.dataset.introSeen='1';}}catch(e){}`;

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${playfair.variable} ${inter.variable}`}
    >
      <head>
        <link
          rel="preload"
          as="font"
          href="/fonts/Vellane.otf"
          type="font/otf"
          crossOrigin="anonymous"
        />
        <link rel="preload" as="image" href={SITE.intro.image} />
        <link rel="preload" as="image" href={SITE.intro.imageSoft} />
        <link rel="preload" as="image" href={SITE.intro.logo} />
        <script dangerouslySetInnerHTML={{ __html: prePaintScript }} />
      </head>
      <body className="bg-[#0a0a0a] text-grey-50 font-sans antialiased selection:bg-white/20 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
