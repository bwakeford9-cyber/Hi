import { useState, type FormEvent } from "react";

/**
 * BUG_REPORT.md describes the original bug:
 *   - Submit handler called `event.target.email.value` but the `name` attribute
 *     was missing from inputs, so the form crashed with `Cannot read properties
 *     of undefined (reading 'value')`.
 *   - There was no validation: empty submissions hit the API.
 *   - Errors thrown during submission were unhandled → React error boundary
 *     unmounted the form.
 *
 * This rewrite fixes all three:
 *   1. Controlled inputs (state-based, no DOM scraping).
 *   2. Synchronous validation with inline error messages.
 *   3. try/catch around submit; surface API errors via state, never throw.
 */

export interface ContactPayload {
  name: string;
  email: string;
  message: string;
}

export interface ContactFormProps {
  onSubmit?: (payload: ContactPayload) => Promise<void>;
}

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

function validate({ name, email, message }: ContactPayload): FieldErrors {
  const errors: FieldErrors = {};
  if (!name.trim()) errors.name = "Please enter your name.";
  else if (name.trim().length < 2) errors.name = "Name must be at least 2 characters.";

  if (!email.trim()) errors.email = "Please enter your email.";
  else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
    errors.email = "Please enter a valid email address.";

  if (!message.trim()) errors.message = "Please enter a message.";
  else if (message.trim().length < 10)
    errors.message = "Message must be at least 10 characters.";

  return errors;
}

const defaultSubmit = async (payload: ContactPayload) => {
  const res = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Server error (${res.status})`);
};

export default function ContactForm({ onSubmit = defaultSubmit }: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);
    setSuccess(false);

    const payload: ContactPayload = {
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
    };

    const v = validate(payload);
    setErrors(v);
    if (Object.keys(v).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit(payload);
      setSuccess(true);
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      // Bug fix: catch and display, never let it propagate.
      setServerError(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="contact-heading"
      className="mx-auto w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 id="contact-heading" className="text-2xl font-bold text-slate-900">
        Contact us
      </h2>

      <Field
        label="Name"
        name="name"
        value={name}
        onChange={setName}
        error={errors.name}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        value={email}
        onChange={setEmail}
        error={errors.email}
      />

      <label className="block">
        <span className="text-sm font-medium text-slate-700">Message</span>
        <textarea
          name="message"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "err-message" : undefined}
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200"
        />
        {errors.message && (
          <p id="err-message" className="mt-1 text-sm text-rose-600">
            {errors.message}
          </p>
        )}
      </label>

      {serverError && (
        <p role="alert" className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {serverError}
        </p>
      )}
      {success && (
        <p role="status" className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          Thanks — your message has been sent.
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow transition hover:bg-indigo-700 disabled:opacity-60"
      >
        {submitting ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

interface FieldProps {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}

function Field({ label, name, type = "text", value, onChange, error }: FieldProps) {
  const errId = error ? `err-${name}` : undefined;
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input
        type={type}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={errId}
        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200"
      />
      {error && (
        <p id={errId} className="mt-1 text-sm text-rose-600">
          {error}
        </p>
      )}
    </label>
  );
}
