"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/data/site";
import GlowButton from "@/components/GlowButton";
import WaveLayers from "@/components/WaveLayers";
import SectionFooter from "@/components/SectionFooter";

const INITIAL_FORM = {
  name: "",
  email: "",
  company: "",
  projectType: SITE.contact.form.projectTypes[0],
  message: "",
  botcheck: false,
};

const FIELD_IDS = {
  name: "enquiry-name",
  email: "enquiry-email",
  message: "enquiry-message",
};

/**
 * Contact / Enquiry Section:
 * - Left: Email, Phone/WhatsApp with Click-to-Chat button, Instagram, Kochi location
 * - Right: Mockup-styled pale-grey glass card (#ECEFF0) with pill inputs,
 *   validation, checkbox honeypot field, and Web3Forms / Formspree integration
 */
export default function ContactSection() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // "idle" | "submitting" | "success" | "error"
  const [statusMsg, setStatusMsg] = useState("");
  const [canRetry, setCanRetry] = useState(false);
  const [focusRequest, setFocusRequest] = useState(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (!focusRequest?.key) return;

    const rafId = window.requestAnimationFrame(() => {
      const fieldEl = document.getElementById(FIELD_IDS[focusRequest.key]);
      if (!fieldEl) return;

      const groupEl = fieldEl.closest("[data-field-group]") || fieldEl;
      const headerEl = document.querySelector("header");
      const headerHeight = headerEl
        ? headerEl.getBoundingClientRect().height
        : window.innerWidth >= 640
        ? 78
        : 68;

      const topSafeOffset = headerHeight + 28;
      const bottomSafeLimit = window.innerHeight - 24;
      const groupRect = groupEl.getBoundingClientRect();

      const needsScroll =
        groupRect.top < topSafeOffset || groupRect.bottom > bottomSafeLimit;

      fieldEl.focus({ preventScroll: true });

      if (needsScroll) {
        const targetTop = Math.max(
          0,
          Math.round(window.scrollY + groupRect.top - topSafeOffset)
        );
        const reducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;

        if (window.__ascentLenis && !reducedMotion) {
          window.__ascentLenis.scrollTo(targetTop, { duration: 0.55 });
        } else {
          window.scrollTo({
            top: targetTop,
            behavior: reducedMotion ? "auto" : "smooth",
          });
        }
      }
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [focusRequest]);

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = "Name is required.";
    }
    if (!form.email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email.";
    }
    if (!form.message.trim()) {
      nextErrors.message = "Enter your project brief.";
    }
    return nextErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (status === "success" || status === "error") {
      setStatus("idle");
      setStatusMsg("");
      setCanRetry(false);
    }
  };

  const submitEnquiry = async () => {
    if (submittingRef.current || status === "submitting") return;

    // Silent honeypot reject for automated bots
    if (form.botcheck) {
      setStatus("success");
      setCanRetry(false);
      setStatusMsg(SITE.contact.form.successMessage);
      return;
    }

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus("error");
      setCanRetry(false);
      setStatusMsg("Please complete the highlighted required fields.");
      const firstInvalidKey = ["name", "email", "message"].find((k) => validationErrors[k]);
      if (firstInvalidKey) {
        setFocusRequest((prev) => ({
          key: firstInvalidKey,
          seq: (prev?.seq || 0) + 1,
        }));
      }
      return;
    }

    const web3Key = process.env.NEXT_PUBLIC_WEB3FORMS_KEY?.trim();
    const formspreeId = process.env.NEXT_PUBLIC_FORMSPREE_ID?.trim();

    if (!web3Key && !formspreeId) {
      setStatus("error");
      setCanRetry(false);
      setStatusMsg(
        "Enquiry delivery is temporarily unavailable. Please reach us directly via email or WhatsApp below."
      );
      return;
    }

    submittingRef.current = true;
    setStatus("submitting");
    setCanRetry(false);
    setStatusMsg("");

    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedCompany = form.company.trim() || "Not specified";
    const trimmedMessage = form.message.trim();

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);

    try {
      if (web3Key) {
        // Use FormData (multipart/form-data) so browsers issue a CORS-safelisted
        // simple POST without an extra preflight OPTIONS request.
        const payload = new FormData();
        payload.append("access_key", web3Key);
        payload.append("subject", "New Project Enquiry | Ascent Hour Productions");
        payload.append("from_name", SITE.brand.fullName);
        payload.append("replyto", trimmedEmail);
        payload.append("name", trimmedName);
        payload.append("email", trimmedEmail);
        payload.append("company", trimmedCompany);
        payload.append("project_type", form.projectType);
        payload.append("message", trimmedMessage);

        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { Accept: "application/json" },
          body: payload,
          signal: controller.signal,
        });

        let data = {};
        try {
          data = await res.json();
        } catch {
          data = {};
        }
        if (!res.ok || data?.success !== true) {
          const reason =
            typeof data?.message === "string" && data.message.trim()
              ? data.message.trim()
              : `HTTP ${res.status || "error"}`;
          throw new Error(reason);
        }
      } else if (formspreeId) {
        const endpoint = formspreeId.startsWith("http")
          ? formspreeId
          : `https://formspree.io/f/${formspreeId}`;
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            _subject: "New Project Enquiry | Ascent Hour Productions",
            _replyto: trimmedEmail,
            name: trimmedName,
            email: trimmedEmail,
            company: trimmedCompany,
            projectType: form.projectType,
            message: trimmedMessage,
          }),
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
      }

      setStatus("success");
      setCanRetry(false);
      setStatusMsg(SITE.contact.form.successMessage);
      setErrors({});
      setForm(INITIAL_FORM);
    } catch (err) {
      setStatus("error");
      setCanRetry(true);
      if (err?.name === "AbortError") {
        setStatusMsg("The request timed out before confirmation was received.");
      } else {
        const rawMsg = typeof err?.message === "string" ? err.message.trim() : "";
        const isNetworkErr =
          !rawMsg ||
          /failed to fetch|networkerror|load failed|fetch/i.test(rawMsg);
        const isSensitive = /key|token|secret|uuid/i.test(rawMsg);
        const detail = isNetworkErr
          ? "network or browser connection blocked"
          : isSensitive
          ? "service configuration issue"
          : rawMsg;
        setStatusMsg(`Unable to send your enquiry (${detail}).`);
      }
    } finally {
      window.clearTimeout(timeoutId);
      submittingRef.current = false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitEnquiry();
  };

  return (
    <section
      id="contact"
      aria-label="Contact and project enquiry"
      className="relative overflow-hidden bg-grey-950 py-28 sm:py-36"
      style={{
        background: "linear-gradient(180deg, #141414 0%, #262626 48%, #0E0E0E 100%)",
      }}
    >
      <WaveLayers variant="contact" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Direct Studio Contact Details */}
          <div className="lg:col-span-5">
            <p className="mb-4 text-[10px] sm:text-[11px] font-light uppercase tracking-[0.28em] text-grey-300">
              {SITE.contact.eyebrow} <span aria-hidden="true">✧</span>
            </p>

            <h2 className="font-display font-normal text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-[-0.015em] chrome-text">
              {SITE.contact.heading}
            </h2>

            <p className="mt-5 max-w-md text-sm sm:text-base font-light leading-relaxed text-grey-200">
              {SITE.contact.blurb}
            </p>

            <dl className="mt-10 space-y-6 border-t border-white/12 pt-8 text-sm">
              <div>
                <dt className="text-[10px] font-light uppercase tracking-[0.26em] text-grey-400">
                  Email
                </dt>
                <dd className="mt-1">
                  <a
                    href={SITE.contact.emailHref}
                    className="text-base font-light text-grey-50 transition-colors hover:text-white underline decoration-white/25 underline-offset-4"
                  >
                    {SITE.contact.email}
                  </a>
                </dd>
              </div>

              <div>
                <dt className="text-[10px] font-light uppercase tracking-[0.26em] text-grey-400">
                  Phone / WhatsApp
                </dt>
                <dd className="mt-1 flex flex-wrap items-center gap-4">
                  <a
                    href={SITE.contact.phoneHref}
                    className="text-base font-light text-grey-50 transition-colors hover:text-white"
                  >
                    {SITE.contact.phone}
                  </a>
                </dd>
                <div className="mt-3">
                  <GlowButton
                    as="a"
                    href={SITE.contact.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 text-[11px] font-light uppercase tracking-[0.2em] text-grey-50"
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                    </svg>
                    <span>{SITE.contact.whatsappLabel}</span>
                  </GlowButton>
                </div>
              </div>

              <div>
                <dt className="text-[10px] font-light uppercase tracking-[0.26em] text-grey-400">
                  Instagram
                </dt>
                <dd className="mt-1">
                  <a
                    href={SITE.contact.instagramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-base font-light text-grey-50 transition-colors hover:text-white underline decoration-white/25 underline-offset-4"
                  >
                    {SITE.contact.instagramLabel}
                  </a>
                </dd>
              </div>

              <div>
                <dt className="text-[10px] font-light uppercase tracking-[0.26em] text-grey-400">
                  Location
                </dt>
                <dd className="mt-1 text-base font-light text-grey-100">
                  {SITE.contact.location}
                </dd>
              </div>
            </dl>

            {/* Decorative Dot Indicator Echo from Mockup */}
            <div aria-hidden="true" className="mt-10 flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full border border-grey-300" />
              <span className="h-2.5 w-2.5 rounded-full border border-grey-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-grey-50" />
              <span className="h-2.5 w-2.5 rounded-full border border-grey-300" />
              <span className="h-2.5 w-2.5 rounded-full border border-grey-300" />
            </div>
          </div>

          {/* Right Column: Mockup-Styled Pale Grey (#ECEFF0) Glass Card */}
          <div className="lg:col-span-7">
            <div className="glass-card-light rounded-[2rem] p-7 sm:p-10 lg:p-12 text-grey-950">
              <h3 className="text-center text-xs sm:text-sm font-medium uppercase tracking-[0.34em] text-grey-800">
                {SITE.contact.form.cardTitle}
              </h3>

              <form
                onSubmit={handleSubmit}
                noValidate
                aria-busy={status === "submitting"}
                className="mt-8 space-y-3"
              >
                {/* Anti-spam Honeypot */}
                <input
                  type="checkbox"
                  name="botcheck"
                  checked={form.botcheck}
                  onChange={(e) => setForm((prev) => ({ ...prev, botcheck: e.target.checked }))}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                  style={{ display: "none" }}
                />

                <div className="grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2">
                  {/* Name */}
                  <div data-field-group="name" className="scroll-mt-[96px] sm:scroll-mt-[106px]">
                    <label
                      htmlFor="enquiry-name"
                      className="mb-1.5 block pl-4 text-[10px] font-medium uppercase tracking-[0.22em] text-grey-700"
                    >
                      Name *
                    </label>
                    <input
                      id="enquiry-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="YOUR NAME"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "enquiry-name-error" : undefined}
                      className={`scroll-mt-[96px] sm:scroll-mt-[106px] w-full rounded-full border bg-white/90 px-5 py-3.5 text-sm text-grey-950 placeholder:text-[11px] placeholder:tracking-[0.14em] placeholder:text-grey-600 focus:border-grey-950 focus:outline-none focus:ring-2 focus:ring-grey-900/20 ${
                        errors.name
                          ? "border-grey-950 ring-1 ring-grey-950/35"
                          : "border-grey-400"
                      }`}
                    />
                    <div className="mt-1.5 min-h-[20px] pl-4">
                      {errors.name && (
                        <p
                          id="enquiry-name-error"
                          role="alert"
                          className="text-xs font-medium leading-5 text-grey-950"
                        >
                          {errors.name}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Email */}
                  <div data-field-group="email" className="scroll-mt-[96px] sm:scroll-mt-[106px]">
                    <label
                      htmlFor="enquiry-email"
                      className="mb-1.5 block pl-4 text-[10px] font-medium uppercase tracking-[0.22em] text-grey-700"
                    >
                      Email *
                    </label>
                    <input
                      id="enquiry-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="YOUR EMAIL"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "enquiry-email-error" : undefined}
                      className={`scroll-mt-[96px] sm:scroll-mt-[106px] w-full rounded-full border bg-white/90 px-5 py-3.5 text-sm text-grey-950 placeholder:text-[11px] placeholder:tracking-[0.14em] placeholder:text-grey-600 focus:border-grey-950 focus:outline-none focus:ring-2 focus:ring-grey-900/20 ${
                        errors.email
                          ? "border-grey-950 ring-1 ring-grey-950/35"
                          : "border-grey-400"
                      }`}
                    />
                    <div className="mt-1.5 min-h-[20px] pl-4">
                      {errors.email && (
                        <p
                          id="enquiry-email-error"
                          role="alert"
                          className="text-xs font-medium leading-5 text-grey-950"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-x-5 gap-y-5 pb-2 sm:grid-cols-2">
                  {/* Company */}
                  <div data-field-group="company" className="scroll-mt-[96px] sm:scroll-mt-[106px]">
                    <label
                      htmlFor="enquiry-company"
                      className="mb-1.5 block pl-4 text-[10px] font-medium uppercase tracking-[0.22em] text-grey-700"
                    >
                      Company
                    </label>
                    <input
                      id="enquiry-company"
                      name="company"
                      type="text"
                      autoComplete="organization"
                      value={form.company}
                      onChange={handleChange}
                      placeholder="BRAND / COMPANY"
                      className="scroll-mt-[96px] sm:scroll-mt-[106px] w-full rounded-full border border-grey-400 bg-white/90 px-5 py-3.5 text-sm text-grey-950 placeholder:text-[11px] placeholder:tracking-[0.14em] placeholder:text-grey-600 focus:border-grey-950 focus:outline-none focus:ring-2 focus:ring-grey-900/20"
                    />
                  </div>

                  {/* Project Type */}
                  <div data-field-group="projectType" className="scroll-mt-[96px] sm:scroll-mt-[106px]">
                    <label
                      htmlFor="enquiry-project-type"
                      className="mb-1.5 block pl-4 text-[10px] font-medium uppercase tracking-[0.22em] text-grey-700"
                    >
                      Project Type
                    </label>
                    <div className="relative">
                      <select
                        id="enquiry-project-type"
                        name="projectType"
                        value={form.projectType}
                        onChange={handleChange}
                        className="scroll-mt-[96px] sm:scroll-mt-[106px] w-full appearance-none rounded-full border border-grey-400 bg-white/90 px-5 py-3.5 pr-10 text-sm text-grey-950 focus:border-grey-950 focus:outline-none focus:ring-2 focus:ring-grey-900/20"
                      >
                        {SITE.contact.form.projectTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-grey-700"
                      >
                        ▾
                      </span>
                    </div>
                  </div>
                </div>

                {/* Message */}
                <div data-field-group="message" className="scroll-mt-[96px] sm:scroll-mt-[106px]">
                  <label
                    htmlFor="enquiry-message"
                    className="mb-1.5 block pl-4 text-[10px] font-medium uppercase tracking-[0.22em] text-grey-700"
                  >
                    Message *
                  </label>
                  <textarea
                    id="enquiry-message"
                    name="message"
                    rows={4}
                    required
                    value={form.message}
                    onChange={handleChange}
                    placeholder="TELL US ABOUT YOUR PROJECT, TIMELINE & VISION"
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? "enquiry-message-error" : undefined}
                    className={`scroll-mt-[96px] sm:scroll-mt-[106px] w-full rounded-3xl border bg-white/90 px-5 py-4 text-sm text-grey-950 placeholder:text-[11px] placeholder:tracking-[0.12em] placeholder:text-grey-600 focus:border-grey-950 focus:outline-none focus:ring-2 focus:ring-grey-900/20 resize-y ${
                      errors.message
                        ? "border-grey-950 ring-1 ring-grey-950/35"
                        : "border-grey-400"
                    }`}
                  />
                  <div className="mt-1.5 min-h-[20px] pl-4">
                    {errors.message && (
                      <p
                        id="enquiry-message-error"
                        role="alert"
                        className="text-xs font-medium leading-5 text-grey-950"
                      >
                        {errors.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Submit Row */}
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-4 pt-1">
                  <GlowButton
                    type="submit"
                    variant="gradient"
                    disabled={status === "submitting"}
                    className="px-9 py-3.5 text-xs font-medium uppercase tracking-[0.22em] text-white disabled:opacity-65"
                  >
                    <span className="whitespace-nowrap">
                      {status === "submitting" ? "Sending..." : SITE.contact.form.submitLabel}
                    </span>
                  </GlowButton>

                  <span className="text-[11px] font-light text-grey-700">
                    Kochi, Kerala · Typically replies within 24 hrs
                  </span>
                </div>

                {/* Fixed-Height Live Region Feedback (prevents vertical layout jumps) */}
                <div className="min-h-[72px] sm:min-h-[54px]">
                  {statusMsg && (
                    <div
                      id="enquiry-form-status"
                      role={status === "error" ? "alert" : "status"}
                      aria-live="polite"
                      className={`rounded-2xl border px-4 py-3 text-xs leading-snug sm:leading-relaxed ${
                        status === "error"
                          ? "border-grey-800 bg-grey-900 text-grey-50"
                          : "border-grey-500/40 bg-white/80 text-grey-900"
                      }`}
                    >
                      <p>{statusMsg}</p>
                      {status === "error" && (canRetry || (!process.env.NEXT_PUBLIC_WEB3FORMS_KEY?.trim() && !process.env.NEXT_PUBLIC_FORMSPREE_ID?.trim())) && Object.keys(errors).length === 0 && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/15 pt-2.5 text-[11px]">
                          {canRetry && (
                            <button
                              type="button"
                              onClick={submitEnquiry}
                              disabled={status === "submitting"}
                              className="cursor-pointer rounded-full border border-white/35 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-white/15 disabled:opacity-50"
                            >
                              Retry Send
                            </button>
                          )}
                          <a
                            href={SITE.contact.emailHref}
                            className="underline decoration-white/35 underline-offset-4 transition-colors hover:text-white"
                          >
                            Email {SITE.contact.email}
                          </a>
                          <a
                            href={SITE.contact.whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline decoration-white/35 underline-offset-4 transition-colors hover:text-white"
                          >
                            WhatsApp Studio
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>

        <SectionFooter
          pageNumber="06"
          sectionName="CONTACT"
          backToTop
          nextTargetId="hero"
          labelClassName="text-grey-300"
          className="mt-14 sm:mt-16"
        />
      </div>
    </section>
  );
}
