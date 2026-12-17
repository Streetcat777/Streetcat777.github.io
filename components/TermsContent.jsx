import { SITE } from "@/data/site";

/**
 * Generates deterministic, URL-safe anchor IDs for each Terms section heading
 * (e.g. "1. Introduction" -> "section-1").
 */
export function getTermSectionId(heading, index) {
  const numMatch = heading.match(/^(\d+)\./);
  return numMatch ? `section-${numMatch[1]}` : `section-${index + 1}`;
}

/**
 * Shared renderer for Ascent Hour Productions Terms & Conditions sections,
 * reused inside both TermsModal (Footer) and the dedicated /terms/ page.
 * Preserves exact legal copy from data/site.js with clean hierarchy & anchors.
 */
export default function TermsContent({ headingLevel = "h4", variant = "modal" }) {
  const HeadingTag = headingLevel;
  const isEditorial = variant === "editorial";

  return (
    <div className={isEditorial ? "divide-y divide-white/10" : "divide-y divide-white/8"}>
      {SITE.termsAndConditions.sections.map((sec, index) => {
        const sectionId = getTermSectionId(sec.heading, index);

        return (
          <section
            key={sec.heading}
            id={isEditorial ? sectionId : undefined}
            className={
              isEditorial
                ? "scroll-mt-28 py-7 first:pt-0 last:pb-0 space-y-3.5"
                : "py-5 first:pt-0 last:pb-0 space-y-3"
            }
          >
            <HeadingTag
              className={
                isEditorial
                  ? "text-base sm:text-[17px] font-medium tracking-[0.01em] text-grey-50"
                  : "text-sm sm:text-[15px] font-medium tracking-[0.01em] text-grey-50"
              }
            >
              {sec.heading}
            </HeadingTag>

            {sec.paragraphs?.map((para, idx) => (
              <p
                key={`p-${idx}`}
                className={
                  isEditorial
                    ? "text-[14.5px] sm:text-[15px] font-light leading-[1.78] text-grey-200/95"
                    : "text-sm font-light leading-[1.7] text-grey-200/90"
                }
              >
                {para}
              </p>
            ))}

            {sec.bullets && sec.bullets.length > 0 && (
              <ul
                className={`space-y-2 pl-5 list-disc font-light marker:text-grey-400 ${
                  isEditorial
                    ? "text-[14.5px] sm:text-[15px] leading-[1.75] text-grey-200/95"
                    : "text-sm leading-[1.68] text-grey-200/90"
                }`}
              >
                {sec.bullets.map((bullet, idx) => (
                  <li key={`b-${idx}`}>{bullet}</li>
                ))}
              </ul>
            )}

            {sec.afterParagraphs?.map((para, idx) => (
              <p
                key={`ap-${idx}`}
                className={
                  isEditorial
                    ? "text-[14.5px] sm:text-[15px] font-light leading-[1.78] text-grey-200/95"
                    : "text-sm font-light leading-[1.7] text-grey-200/90"
                }
              >
                {para}
              </p>
            ))}
          </section>
        );
      })}
    </div>
  );
}
