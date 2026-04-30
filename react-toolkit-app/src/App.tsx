import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { AuthProvider } from "./hooks/useAuth";
import ContactForm from "./components/ContactForm";
import Dashboard, { type User } from "./components/Dashboard";
import PostsList from "./components/PostsList";
import RegisterPage from "./pages/RegisterPage";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

const seedUsers: User[] = [
  { id: "u1", name: "Alice Anderson", email: "alice@example.com", role: "admin", active: true },
  { id: "u2", name: "Bob Brown", email: "bob@example.com", role: "member", active: true },
  { id: "u3", name: "Carol Chen", email: "carol@example.com", role: "member", active: false },
  { id: "u4", name: "Dan Davis", email: "dan@example.com", role: "admin", active: true },
  { id: "u5", name: "Eve Edwards", email: "eve@example.com", role: "member", active: true },
];

type Tab = "register" | "contact" | "dashboard" | "posts";

export default function App() {
  const [tab, setTab] = useState<Tab>("register");

  const tabBtn = (key: Tab, label: string) => (
    <button
      type="button"
      onClick={() => setTab(key)}
      aria-pressed={tab === key}
      data-testid={`tab-${key}`}
      className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
        tab === key
          ? "bg-indigo-600 text-white"
          : "text-slate-700 hover:bg-slate-100"
      }`}
    >
      {label}
    </button>
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <div className="min-h-full bg-slate-50">
          <header className="border-b border-slate-200 bg-white">
            <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
              <h1 className="text-xl font-extrabold tracking-tight">React Toolkit</h1>
              <nav className="flex flex-wrap gap-1">
                {tabBtn("register", "Register")}
                {tabBtn("contact", "Contact")}
                {tabBtn("dashboard", "Dashboard")}
                {tabBtn("posts", "Posts")}
              </nav>
            </div>
          </header>

          <main className="mx-auto max-w-4xl space-y-8 px-4 py-8">
            {tab === "register" && <RegisterPage />}
            {tab === "contact" && <ContactForm />}
            {tab === "dashboard" && <Dashboard users={seedUsers} />}
            {tab === "posts" && <PostsList />}
          </main>
        </div>
      </AuthProvider>
    </QueryClientProvider>
  );
}
