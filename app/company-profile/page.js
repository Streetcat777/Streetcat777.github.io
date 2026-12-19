import { SITE } from "@/data/site";
import { loadCompanyProfileAssets } from "@/lib/getCompanyProfileAssets";
import CompanyProfileViewer from "@/components/CompanyProfileViewer";

const PAGE_TITLE = `Company Profile | ${SITE.brand.fullName}`;
const PAGE_DESCRIPTION =
  "Explore Ascent Hour Productions, an independent creative production studio based in Kochi, Kerala, specialising in commercial videography, corporate content, fashion and post-production.";

export const metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "/company-profile/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE.seo.siteUrl.replace(/\/$/, "")}/company-profile/`,
    siteName: SITE.brand.fullName,
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [
      {
        url: SITE.seo.ogImage,
        width: SITE.seo.ogImageWidth,
        height: SITE.seo.ogImageHeight,
        type: "image/png",
        alt: `${SITE.brand.fullName} — Company Profile`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [SITE.seo.ogImage],
  },
};

export default function CompanyProfilePage() {
  const profile = loadCompanyProfileAssets();
  return <CompanyProfileViewer profile={profile} />;
}
