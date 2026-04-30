import { useState, type FormEvent } from "react";
import { useAuth } from "../hooks/useAuth";

export default function RegisterPage() {
  const { register, loading, error, user, logout } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    try {
      await register(email, password, name);
    } catch {
      /* error surfaced via context */
    }
  };

  if (user) {
    return (
      <section
        aria-labelledby="welcome"
        data-testid="welcome"
        className="rounded-2xl border border-slate-200 bg-white p-6"
      >
        <h2 id="welcome" className="text-2xl font-bold">
          Welcome, {user.name}!
        </h2>
        <p className="mt-1 text-slate-500">{user.email}</p>
        <button
          type="button"
          onClick={logout}
          className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:border-rose-400 hover:text-rose-600"
        >
          Log out
        </button>
      </section>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mx-auto w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
    >
      <h2 className="text-2xl font-bold">Create your account</h2>

      <label className="block">
        <span className="text-sm font-medium text-slate-700">Name</span>
        <input
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
        />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-slate-700">Email</span>
        <input
          name="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
        />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-slate-700">Password</span>
        <input
          name="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
        />
      </label>

      {submitted && error && (
        <p role="alert" className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow disabled:opacity-60"
      >
        {loading ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
