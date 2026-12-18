"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/data/site";
import GlowButton from "@/components/GlowButton";
import WaveLayers from "@/components/WaveLayers";
import SectionFooter from "@/components/SectionFooter";

const FIELD_LIMITS = {
  name: 100,
  email: 254,
  company: 120,
  message: 2000,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const INITIAL_FORM = {
  name: "",
  email: "",
  company: "",
  projectType: "",
  message: "",
  botcheck: false,
};

const FIELD_IDS = {
  name: "enquiry-name",
  email: "enquiry-email",
  company: "enquiry-company",
  projectType: "enquiry-project-type",
  message: "enquiry-message",
};

const VALIDATION_ORDER = ["name", "email", "company", "projectType", "message"];

function validateField(field, rawValue) {
  const value = typeof rawValue === "string" ? rawValue : "";
  const trimmed = value.trim();

  switch (field) {
    case "name":
      if (!trimmed) return "Name is required.";
      if (value.length > FIELD_LIMITS.name) {
        return `Max ${FIELD_LIMITS.name} characters.`;
      }
      return "";
    case "email":
      if (!trimmed) return "Email is required.";
      if (value.length > FIELD_LIMITS.email) {
        return `Max ${FIELD_LIMITS.email} characters.`;
      }
      if (!EMAIL_PATTERN.test(trimmed)) return "Enter a valid email.";
      return "";
    case "company":
      if (value.length > FIELD_LIMITS.company) {
        return `Max ${FIELD_LIMITS.company} characters.`;
      }
      return "";
    case "projectType":
      if (!value || !SITE.contact.form.projectTypes.includes(value)) {
        return "Select a project type.";
      }
      return "";
    case "message":
      if (!trimmed) return "Enter your project brief.";
      if (value.length > FIELD_LIMITS.message) {
        return `Max ${FIELD_LIMITS.message} characters.`;
      }
      return "";
    default:
      return "";
  }
}

function controlStateClasses(hasError) {
  return hasError
    ? "border-grey-900 bg-white ring-2 ring-grey-900/20 shadow-[inset_0_0_0_1px_rgba(17,17,17,0.28)]"
    : "border-grey-400 bg-white/90";
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="flex items-center gap-1.5 text-xs font-medium leading-5 text-grey-950"
    >
      <span
        aria-hidden="true"
        className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border border-grey-900/45 text-[9px] font-semibold"
      >
        !
      </span>
      <span>{message}</span>
    </p>
  );
}

/**
 * Contact / Enquiry Section:
 * - Left: Email, Phone/WhatsApp with Click-to-Chat button, Instagram, Kochi location
 * - Right: Mockup-styled pale-grey glass card (#ECEFF0) with pill inputs,
 *   live validation, checkbox honeypot field, and Web3Forms / Formspree integration
 */
export default function ContactSection() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [status, setStatus] = useState("idle"); // "idle" | "submitting" | "validation" | "error" | "success"
  const [statusMsg, setStatusMsg] = useState("");
  const [canRetry, setCanRetry] = useState(false);
  const [focusRequest, setFocusRequest] = useState(null);
  const submittingRef = useRef(false);
  const cardRef = useRef(null);
  const successPanelRef = useRef(null);

  const web3Key = process.env.NEXT_PUBLIC_WEB3FORMS_KEY?.trim() || "";
  const formspreeId = process.env.NEXT_PUBLIC_FORMSPREE_ID?.trim() || "";
  const hasDeliveryProvider = Boolean(web3Key || formspreeId);

  const scrollElementClearOfHeader = (targetEl) => {
    if (!targetEl) return;
    const headerEl = document.querySelector("header");
    const headerHeight = headerEl
      ? headerEl.getBoundingClientRect().height
      : window.innerWidth >= 640
      ? 78
      : 68;

    const topSafeOffset = headerHeight + 28;
    const bottomSafeLimit = window.innerHeight - 24;
    const rect = targetEl.getBoundingClientRect();

    if (rect.top < topSafeOffset || rect.bottom > bottomSafeLimit) {
      const targetTop = Math.max(
        0,
        Math.round(window.scrollY + rect.top - topSafeOffset)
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
  };

  useEffect(() => {
    if (!focusRequest?.key) return;

    const rafId = window.requestAnimationFrame(() => {
      const fieldEl = document.getElementById(FIELD_IDS[focusRequest.key]);
      if (!fieldEl) return;

      const groupEl = fieldEl.closest("[data-field-group]") || fieldEl;
      fieldEl.focus({ preventScroll: true });
      scrollElementClearOfHeader(groupEl);
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [focusRequest]);

  useEffect(() => {
    if (status !== "success") return;

    const rafId = window.requestAnimationFrame(() => {
      if (successPanelRef.current) {
        successPanelRef.current.focus({ preventScroll: true });
      }
      if (cardRef.current) {
        const headerHeight =
          document.querySelector("header")?.getBoundingClientRect().height || 78;
        if (cardRef.current.getBoundingClientRect().top < headerHeight + 20) {
          scrollElementClearOfHeader(cardRef.current);
        }
      }
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [status]);

  const validateAll = (currentForm = form) => {
    const nextErrors = {};
    for (const field of VALIDATION_ORDER) {
      const msg = validateField(field, currentForm[field]);
      if (msg) {
        nextErrors[field] = msg;
      }
    }
    return nextErrors;
  };

  const syncValidationState = (field, nextValue, forceValidate = false) => {
    const shouldValidate =
      forceValidate || submittedOnce || Boolean(errors[field]) || Boolean(touched[field]);

    if (!shouldValidate) return;

    const fieldError = validateField(field, nextValue);
    setErrors((prev) => {
      const next = { ...prev };
      if (fieldError) {
        next[field] = fieldError;
      } else {
        delete next[field];
      }
      return next;
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    if (status === "success" || status === "error") {
      setStatus("idle");
      setStatusMsg("");
      setCanRetry(false);
    }

    syncValidationState(name, value, false);
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const hasContent = typeof value === "string" && value.length > 0;
    if (!hasContent && !submittedOnce && !errors[name]) return;

    setTouched((prev) => ({ ...prev, [name]: true }));
    syncValidationState(name, value, true);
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

    setSubmittedOnce(true);
    const validationErrors = validateAll(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus("validation");
      setCanRetry(false);
      setStatusMsg("Please complete the highlighted required fields.");
      const firstInvalidKey = VALIDATION_ORDER.find((k) => validationErrors[k]);
      if (firstInvalidKey) {
        setFocusRequest((prev) => ({
          key: firstInvalidKey,
          seq: (prev?.seq || 0) + 1,
        }));
      }
      return;
    }

    if (!hasDeliveryProvider) {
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
      setTouched({});
      setSubmittedOnce(false);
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

  const handleResetEnquiry = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setTouched({});
    setSubmittedOnce(false);
    setStatus("idle");
    setStatusMsg("");
    setCanRetry(false);
    setFocusRequest((prev) => ({
      key: "name",
      seq: (prev?.seq || 0) + 1,
    }));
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
            <div
              ref={cardRef}
              className="glass-card-light scroll-mt-[96px] sm:scroll-mt-[106px] rounded-[2rem] p-7 sm:p-10 lg:p-12 text-grey-950"
            >
              <h3 className="text-center text-xs sm:text-sm font-medium uppercase tracking-[0.34em] text-grey-800">
                {SITE.contact.form.cardTitle}
              </h3>

              {status === "success" ? (
                <div
                  id="enquiry-confirmation"
                  ref={successPanelRef}
                  tabIndex={-1}
                  role="status"
                  aria-live="polite"
                  className="enquiry-confirm-panel mt-8 flex min-h-[420px] sm:min-h-[500px] flex-col items-center justify-center rounded-3xl border border-grey-300/80 bg-white/55 px-6 py-12 text-center focus:outline-none sm:px-10"
                >
                  <div
                    aria-hidden="true"
                    className="flex h-14 w-14 items-center justify-center rounded-full border border-grey-900/20 bg-white/90 text-grey-950 shadow-[0_8px_22px_-10px_rgba(0,0,0,0.22)]"
                  >
                    <svg
                      className="h-6 w-6"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  </div>

                  <h4 className="mt-6 font-display font-normal text-3xl sm:text-4xl leading-[1.08] tracking-[-0.015em] text-grey-950">
                    Enquiry Received
                  </h4>

                  <p className="mt-4 max-w-md text-sm sm:text-[15px] font-light leading-relaxed text-grey-700">
                    Thank you for reaching out to Ascent Hour Productions. Our team will review your project requirements and get back to you shortly.
                  </p>

                  <div aria-hidden="true" className="my-7 h-px w-12 bg-grey-400/60" />

                  <button
                    type="button"
                    onClick={handleResetEnquiry}
                    className="cursor-pointer rounded-full border border-grey-900/30 bg-white/80 px-7 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-grey-950 transition-all duration-300 hover:border-grey-950 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-grey-950 focus-visible:ring-offset-2 focus-visible:ring-offset-[#ECEFF0]"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              ) : (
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
                      aria-required="true"
                      autoComplete="name"
                      inputMode="text"
                      autoCapitalize="words"
                      enterKeyHint="next"
                      maxLength={FIELD_LIMITS.name}
                      value={form.name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="YOUR NAME"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "enquiry-name-error" : undefined}
                      className={`scroll-mt-[96px] sm:scroll-mt-[106px] w-full rounded-full border px-5 py-3.5 text-sm text-grey-950 transition-colors placeholder:text-[11px] placeholder:tracking-[0.14em] placeholder:text-grey-600 focus:border-grey-950 focus:outline-none focus:ring-2 focus:ring-grey-900/20 ${controlStateClasses(
                        errors.name
                      )}`}
                    />
                    <div className="mt-1.5 flex min-h-[20px] items-center pl-4">
                      <FieldError id="enquiry-name-error" message={errors.name} />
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
                      aria-required="true"
                      autoComplete="email"
                      inputMode="email"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      enterKeyHint="next"
                      maxLength={FIELD_LIMITS.email}
                      value={form.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="YOUR EMAIL"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "enquiry-email-error" : undefined}
                      className={`scroll-mt-[96px] sm:scroll-mt-[106px] w-full rounded-full border px-5 py-3.5 text-sm text-grey-950 transition-colors placeholder:text-[11px] placeholder:tracking-[0.14em] placeholder:text-grey-600 focus:border-grey-950 focus:outline-none focus:ring-2 focus:ring-grey-900/20 ${controlStateClasses(
                        errors.email
                      )}`}
                    />
                    <div className="mt-1.5 flex min-h-[20px] items-center pl-4">
                      <FieldError id="enquiry-email-error" message={errors.email} />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2">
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
                      inputMode="text"
                      autoCapitalize="words"
                      enterKeyHint="next"
                      maxLength={FIELD_LIMITS.company}
                      value={form.company}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="BRAND / COMPANY"
                      aria-invalid={Boolean(errors.company)}
                      aria-describedby={errors.company ? "enquiry-company-error" : undefined}
                      className={`scroll-mt-[96px] sm:scroll-mt-[106px] w-full rounded-full border px-5 py-3.5 text-sm text-grey-950 transition-colors placeholder:text-[11px] placeholder:tracking-[0.14em] placeholder:text-grey-600 focus:border-grey-950 focus:outline-none focus:ring-2 focus:ring-grey-900/20 ${controlStateClasses(
                        errors.company
                      )}`}
                    />
                    <div className="mt-1.5 flex min-h-[20px] items-center pl-4">
                      <FieldError id="enquiry-company-error" message={errors.company} />
                    </div>
                  </div>

                  {/* Project Type */}
                  <div data-field-group="projectType" className="scroll-mt-[96px] sm:scroll-mt-[106px]">
                    <label
                      htmlFor="enquiry-project-type"
                      className="mb-1.5 block pl-4 text-[10px] font-medium uppercase tracking-[0.22em] text-grey-700"
                    >
                      Project Type *
                    </label>
                    <div className="relative">
                      <select
                        id="enquiry-project-type"
                        name="projectType"
                        required
                        aria-required="true"
                        value={form.projectType}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        aria-invalid={Boolean(errors.projectType)}
                        aria-describedby={errors.projectType ? "enquiry-project-type-error" : undefined}
                        className={`scroll-mt-[96px] sm:scroll-mt-[106px] w-full appearance-none rounded-full border px-5 py-3.5 pr-10 text-sm transition-colors focus:border-grey-950 focus:outline-none focus:ring-2 focus:ring-grey-900/20 ${
                          form.projectType === "" ? "text-grey-600" : "text-grey-950"
                        } ${controlStateClasses(errors.projectType)}`}
                      >
                        <option value="">Select Project Type</option>
                        {SITE.contact.form.projectTypes.map((type) => (
                          <option key={type} value={type} className="text-grey-950">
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
                    <div className="mt-1.5 flex min-h-[20px] items-center pl-4">
                      <FieldError id="enquiry-project-type-error" message={errors.projectType} />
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
                    aria-required="true"
                    inputMode="text"
                    autoCapitalize="sentences"
                    maxLength={FIELD_LIMITS.message}
                    value={form.message}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="TELL US ABOUT YOUR PROJECT, TIMELINE & VISION"
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? "enquiry-message-error enquiry-message-count" : "enquiry-message-count"}
                    className={`scroll-mt-[96px] sm:scroll-mt-[106px] w-full rounded-3xl border px-5 py-4 text-sm text-grey-950 transition-colors placeholder:text-[11px] placeholder:tracking-[0.12em] placeholder:text-grey-600 focus:border-grey-950 focus:outline-none focus:ring-2 focus:ring-grey-900/20 resize-y ${controlStateClasses(
                      errors.message
                    )}`}
                  />
                  <div className="mt-1.5 flex min-h-[20px] items-center justify-between gap-3 px-4">
                    <div>
                      <FieldError id="enquiry-message-error" message={errors.message} />
                    </div>
                    <span
                      id="enquiry-message-count"
                      className={`text-[10px] tracking-[0.12em] tabular-nums ${
                        form.message.length >= FIELD_LIMITS.message - 100
                          ? "font-medium text-grey-950"
                          : "font-light text-grey-600"
                      }`}
                    >
                      {form.message.length} / {FIELD_LIMITS.message}
                    </span>
                  </div>
                </div>

                {/* Submit Row */}
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-4 pt-1">
                  <GlowButton
                    type="submit"
                    variant="gradient"
                    disabled={status === "submitting"}
                    className="px-9 py-3.5 text-xs font-medium uppercase tracking-[0.22em] text-white disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-grey-950 focus-visible:ring-offset-2 focus-visible:ring-offset-[#ECEFF0]"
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
                  {statusMsg &&
                    !(status === "validation" && Object.keys(errors).length === 0) && (
                      <div
                        id="enquiry-form-status"
                        role={status === "error" || status === "validation" ? "alert" : "status"}
                        aria-live="polite"
                        className={`rounded-2xl border px-4 py-3 text-xs leading-snug sm:leading-relaxed ${
                          status === "error" || status === "validation"
                            ? "border-grey-800 bg-grey-900 text-grey-50"
                            : "border-grey-500/40 bg-white/80 text-grey-900"
                        }`}
                      >
                        <p>{statusMsg}</p>
                        {status === "error" && (canRetry || !hasDeliveryProvider) && (
                          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/15 pt-2.5 text-[11px]">
                            {canRetry && (
                              <button
                                type="button"
                                onClick={submitEnquiry}
                                disabled={status === "submitting"}
                                className="cursor-pointer rounded-full border border-white/35 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50"
                              >
                                Retry Send
                              </button>
                            )}
                            <a
                              href={SITE.contact.emailHref}
                              className="underline decoration-white/35 underline-offset-4 transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                            >
                              Email {SITE.contact.email}
                            </a>
                            <a
                              href={SITE.contact.whatsappHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline decoration-white/35 underline-offset-4 transition-colors hover:text-white focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                            >
                              WhatsApp Studio
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                </div>
              </form>
              )}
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
