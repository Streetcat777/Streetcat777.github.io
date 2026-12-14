import { SITE } from "@/data/site";

export const dynamic = "force-static";

export default function robots() {
  const baseUrl = SITE.seo.siteUrl.replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
