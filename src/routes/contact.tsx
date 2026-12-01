import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { CheckCircle2, Mail, Phone, MapPin, Star } from "lucide-react";
import { triggerBackgroundSync } from "../lib/business-store";
import { sendContactConfirmationEmail } from "../lib/email";
import { toast } from "sonner";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Surat Support" },
      { name: "description", content: "Get in touch with Surat Support — find verified contacts, make queries, or reach out to us." },
      { property: "og:title", content: "Contact — Surat Support" },
      { property: "og:description", content: "Reach out to the Surat Support team." },
    ],
  }),
  component: ContactPage,
});

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit phone number"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").min(1, "Email is required to receive confirmation"),
  message: z.string().trim().min(5, "Please enter your message (at least 5 characters)").max(1000),
});

const feedbackSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").min(1, "Email is required to receive confirmation"),
  rating: z.number().min(1, "Please choose a rating").max(5),
  feedback: z.string().trim().min(5, "Please enter your feedback (at least 5 characters)").max(1000),
});

type FormState = {
  name: string;
  phone: string;
  email: string;
  message: string;
};

type FeedbackState = {
  name: string;
  email: string;
  rating: number;
  feedback: string;
};

const initial: FormState = {
  name: "",
  phone: "",
  email: "",
  message: "",
};

const initialFeedback: FeedbackState = {
  name: "",
  email: "",
  rating: 5,
  feedback: "",
};

function ContactPage() {
  const [activeTab, setActiveTab] = useState<"contact" | "feedback">("contact");

  // Contact form state
  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submittedRefId, setSubmittedRefId] = useState("");

  // Feedback form state
  const [feedbackForm, setFeedbackForm] = useState<FeedbackState>(initialFeedback);
  const [feedbackErrors, setFeedbackErrors] = useState<Record<string, string>>({});
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [feedbackRefId, setFeedbackRefId] = useState("");

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function updateFeedback<K extends keyof FeedbackState>(key: K, value: FeedbackState[K]) {
    setFeedbackForm((f) => ({ ...f, [key]: value }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = contactSchema.safeParse(form);
    if (!result.success) {
      const errs: Record<string, string> = {};
      for (const issue of result.error.issues) {
        errs[issue.path[0] as string] = issue.message;
      }
      setErrors(errs);
      toast.error("Please fill in all required fields.");
      return;
    }

    const inqRefId = `INQ-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      const inquiries = JSON.parse(localStorage.getItem("dahej_directory_inquiries") || "[]");
      inquiries.push({
        ...form,
        id: inqRefId,
        timestamp: Date.now(),
      });
      localStorage.setItem("dahej_directory_inquiries", JSON.stringify(inquiries));
      triggerBackgroundSync();

      // Dispatch confirmation email to the user
      sendContactConfirmationEmail({
        data: {
          type: "inquiry",
          name: form.name,
          email: form.email.trim().toLowerCase(),
          phone: form.phone,
          message: form.message,
          referenceId: inqRefId,
        },
      })
        .then((res) => {
          if (res?.success) {
            toast.success(`Confirmation email sent to ${form.email}!`);
          }
        })
        .catch((err) => {
          console.error("Failed to send inquiry confirmation email:", err);
        });
    } catch (err) {
      console.error("Failed to save contact inquiry", err);
    }

    setErrors({});
    setSubmittedRefId(inqRefId);
    setSubmitted(true);
    setForm(initial);
  }

  function onSubmitFeedback(e: React.FormEvent) {
    e.preventDefault();
    const result = feedbackSchema.safeParse(feedbackForm);
    if (!result.success) {
      const errs: Record<string, string> = {};
      for (const issue of result.error.issues) {
        errs[issue.path[0] as string] = issue.message;
      }
      setFeedbackErrors(errs);
      toast.error("Please fill in all required feedback fields.");
      return;
    }

    const fbRefId = `FB-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      const feedbacks = JSON.parse(localStorage.getItem("dahej_directory_feedbacks") || "[]");
      feedbacks.push({
        ...feedbackForm,
        id: fbRefId,
        timestamp: Date.now(),
      });
      localStorage.setItem("dahej_directory_feedbacks", JSON.stringify(feedbacks));
      triggerBackgroundSync();

      // Dispatch feedback confirmation email to the user
      sendContactConfirmationEmail({
        data: {
          type: "feedback",
          name: feedbackForm.name,
          email: feedbackForm.email.trim().toLowerCase(),
          rating: feedbackForm.rating,
          message: feedbackForm.feedback,
          referenceId: fbRefId,
        },
      })
        .then((res) => {
          if (res?.success) {
            toast.success(`Confirmation email sent to ${feedbackForm.email}!`);
          }
        })
        .catch((err) => {
          console.error("Failed to send feedback confirmation email:", err);
        });
    } catch (err) {
      console.error("Failed to save feedback", err);
    }

    setFeedbackErrors({});
    setFeedbackRefId(fbRefId);
    setFeedbackSubmitted(true);
    setFeedbackForm(initialFeedback);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        {/* Info column */}
        <div>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-secondary-foreground">
            Get in touch
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl text-foreground">
            Contact & Support
          </h1>
          <p className="mt-3 text-muted-foreground text-sm sm:text-base leading-relaxed">
            Have a question, feedback, or need help finding a specific supplier? Send us a message or leave your feedback. Our team is here to support you.
          </p>

          <div className="mt-6 sm:mt-8 space-y-3 sm:space-y-4">
            <InfoRow icon={MapPin} title="Location" body="Dahej GIDC, Bharuch, Gujarat 392130" />
            <InfoRow icon={Phone} title="Phone" body="+91 96015 74966" />
            <InfoRow icon={Mail} title="Email" body="official@dahejsupport.com" />
          </div>
        </div>

        {/* Form column */}
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-8 shadow-lg" style={{ boxShadow: "var(--shadow-card)" }}>
          {/* Tab Switcher */}
          <div className="flex border-b border-border mb-6">
            <button
              onClick={() => setActiveTab("contact")}
              className={`flex-1 pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === "contact"
                  ? "border-accent text-accent"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              General Enquiry
            </button>
            <button
              onClick={() => setActiveTab("feedback")}
              className={`flex-1 pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === "feedback"
                  ? "border-accent text-accent"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Feedback & Review
            </button>
          </div>

          {activeTab === "contact" ? (
            submitted ? (
              <div className="flex flex-col items-center justify-center py-8 sm:py-12 text-center">
                <CheckCircle2 className="h-14 w-14 text-emerald-500 animate-bounce" />
                <h2 className="mt-4 text-2xl font-bold text-foreground">Your Inquiry is Successfully Received!</h2>
                
                <div className="mt-4 max-w-md rounded-xl border border-border bg-secondary/50 p-4 text-left">
                  <div className="flex justify-between items-center text-xs font-semibold text-muted-foreground mb-1">
                    <span>Reference ID:</span>
                    <span className="font-mono font-bold text-accent">{submittedRefId}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed mt-2">
                    A confirmation email has been sent to your email address. Our customer support desk will review your message and contact you within <strong>24–48 hours</strong>.
                  </p>
                </div>

                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-6 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-md transition-transform active:scale-95 cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-5" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Your Name *" error={errors.name}>
                    <Input 
                      value={form.name} 
                      onChange={(v) => update("name", v.replace(/[^a-zA-Z\s.]/g, ""))} 
                      placeholder="Ramesh Patel" 
                    />
                  </Field>
                  <Field label="Phone Number *" error={errors.phone}>
                    <Input 
                      value={form.phone} 
                      onChange={(v) => update("phone", v.replace(/\D/g, ""))} 
                      placeholder="10-digit Mobile Number" 
                      type="tel"
                      maxLength={10}
                    />
                  </Field>
                </div>

                <Field label="Email Address * (for confirmation)" error={errors.email}>
                  <Input 
                    value={form.email} 
                    onChange={(v) => update("email", v)} 
                    placeholder="you@example.com" 
                    type="email" 
                  />
                </Field>

                <Field label="Message *" error={errors.message}>
                  <textarea
                    value={form.message}
                    onChange={(e) => update("message", e.target.value)}
                    rows={5}
                    maxLength={1000}
                    placeholder="What can we help you with?"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/40"
                  />
                </Field>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-accent px-6 py-3 text-sm font-bold text-white shadow-md transition-transform hover:scale-[1.01] active:scale-95 sm:w-auto cursor-pointer"
                >
                  Submit Inquiry
                </button>
              </form>
            )
          ) : (
            feedbackSubmitted ? (
              <div className="flex flex-col items-center justify-center py-8 sm:py-12 text-center">
                <CheckCircle2 className="h-14 w-14 text-emerald-500 animate-bounce" />
                <h2 className="mt-4 text-2xl font-bold text-foreground">Thank You for Your Feedback!</h2>
                
                <div className="mt-4 max-w-md rounded-xl border border-border bg-secondary/50 p-4 text-left">
                  <div className="flex justify-between items-center text-xs font-semibold text-muted-foreground mb-1">
                    <span>Reference ID:</span>
                    <span className="font-mono font-bold text-accent">{feedbackRefId}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed mt-2">
                    A confirmation email has been dispatched to your email address. Your rating and suggestions help us improve Surat Support for the entire Surat industrial community!
                  </p>
                </div>

                <button
                  onClick={() => setFeedbackSubmitted(false)}
                  className="mt-6 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-md transition-transform active:scale-95 cursor-pointer"
                >
                  Submit More Feedback
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmitFeedback} className="space-y-5" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Your Name *" error={feedbackErrors.name}>
                    <Input 
                      value={feedbackForm.name} 
                      onChange={(v) => updateFeedback("name", v.replace(/[^a-zA-Z\s.]/g, ""))} 
                      placeholder="Ramesh Patel" 
                    />
                  </Field>
                  <Field label="Email Address * (for confirmation)" error={feedbackErrors.email}>
                    <Input 
                      value={feedbackForm.email} 
                      onChange={(v) => updateFeedback("email", v)} 
                      placeholder="you@example.com" 
                      type="email" 
                    />
                  </Field>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-sm font-semibold text-foreground">Rating *</span>
                  <StarRating 
                    rating={feedbackForm.rating} 
                    onChange={(r) => updateFeedback("rating", r)} 
                  />
                  {feedbackErrors.rating && (
                    <span className="text-xs font-medium text-destructive mt-1">{feedbackErrors.rating}</span>
                  )}
                </div>

                <Field label="Feedback & Review Details *" error={feedbackErrors.feedback}>
                  <textarea
                    value={feedbackForm.feedback}
                    onChange={(e) => updateFeedback("feedback", e.target.value)}
                    rows={4}
                    maxLength={1000}
                    placeholder="Tell us what you like or how we can improve our services..."
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/40"
                  />
                </Field>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-accent px-6 py-3 text-sm font-bold text-white shadow-md transition-transform hover:scale-[1.01] active:scale-95 sm:w-auto cursor-pointer"
                >
                  Submit Feedback
                </button>
              </form>
            )
          )}
        </div>
      </div>
    </div>
  );
}

function StarRating({ rating, onChange }: { rating: number; onChange: (r: number) => void }) {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  return (
    <div className="flex items-center gap-1.5 mt-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const active = (hoverRating !== null ? star <= hoverRating : star <= rating);
        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(null)}
            className="focus:outline-none transition-transform hover:scale-110 cursor-pointer"
            aria-label={`Rate ${star} stars`}
          >
            <Star
              className={`h-7 w-7 transition-colors duration-150 ${
                active 
                  ? "fill-amber-400 text-amber-400" 
                  : "text-muted-foreground/30 fill-transparent hover:text-amber-300"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

function InfoRow({ icon: Icon, title, body }: { icon: React.ComponentType<{ className?: string }>; title: string; body: string }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-secondary text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</div>
        <div className="text-sm font-medium">{body}</div>
      </div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs font-medium text-destructive">{error}</span>}
    </label>
  );
}

function Input({
  value,
  onChange,
  placeholder,
  type = "text",
  maxLength,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  maxLength?: number;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={maxLength}
      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/40"
    />
  );
}