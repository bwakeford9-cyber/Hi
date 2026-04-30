# Bug Report — Contact Form Submission Crash

## Symptom

Users reported the React app **crashing** when they tried to submit the contact form: clicking *Send* unmounted the form and showed an error overlay in development.

## Root cause

The original `ContactForm` had three compounding problems:

1. **Uncontrolled inputs without `name` attributes** — the submit handler tried to read `event.target.email.value`, but because the inputs lacked `name` attributes, `event.target.email` was `undefined`, throwing `TypeError: Cannot read properties of undefined (reading 'value')`.
2. **No client-side validation** — empty submissions hit the API every time, returning 4xx that the form did not handle.
3. **Unhandled promise rejection** — fetch errors propagated up and were swallowed by an ancestor error boundary, which is what caused the visible crash.

## Fix

`src/components/ContactForm.tsx` was rewritten with:

- **Controlled inputs** (`useState`) so values come from React state, not DOM scraping.
- **Synchronous validation** in `validate()` with inline `aria-describedby` error messages and `aria-invalid` flags.
- **`try/catch` around `onSubmit`** with errors surfaced via state in a live `role="alert"` region. The form never throws.
- **Optimistic clear-on-success** + `role="status"` confirmation banner.

## Tests

`src/components/ContactForm.test.tsx` covers:

1. Empty submit → no API call, all field errors visible.
2. Invalid email format flagged inline.
3. Valid submit → callback receives trimmed payload and success banner appears.
4. Server error during submit → caught and shown in alert region (the bug regression test).

Run with `npm test`.
