import { SITE } from "@/data/site";

/**
 * Shared renderer for Ascent Hour Productions Terms & Conditions sections,
 * reused inside both TermsModal (Footer) and the dedicated /terms/ page.
 */
export default function TermsContent({ headingLevel = "h4" }) {
  const HeadingTag = headingLevel;

  return (
    <div className="space-y-6">
      {SITE.termsAndConditions.sections.map((sec) => (
        <section key={sec.heading} className="space-y-2.5">
          <HeadingTag className="text-sm sm:text-base font-medium tracking-wide text-grey-50">
            {sec.heading}
          </HeadingTag>

          {sec.paragraphs?.map((para, idx) => (
            <p
              key={`p-${idx}`}
              className="text-sm font-light leading-relaxed text-grey-300"
            >
              {para}
            </p>
          ))}

          {sec.bullets && sec.bullets.length > 0 && (
            <ul className="space-y-1.5 pl-5 list-disc text-sm font-light leading-relaxed text-grey-300 marker:text-grey-500">
              {sec.bullets.map((bullet, idx) => (
                <li key={`b-${idx}`}>{bullet}</li>
              ))}
            </ul>
          )}

          {sec.afterParagraphs?.map((para, idx) => (
            <p
              key={`ap-${idx}`}
              className="text-sm font-light leading-relaxed text-grey-300"
            >
              {para}
            </p>
          ))}
        </section>
      ))}
    </div>
  );
}
