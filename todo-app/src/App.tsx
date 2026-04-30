import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./auth/AuthContext";
import { useAuth } from "./auth/useAuth";
import AuthForm from "./components/AuthForm";
import TodoApp from "./components/TodoApp";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, refetchOnWindowFocus: false },
  },
});

function Root() {
  const { user } = useAuth();
  return user ? <TodoApp /> : <AuthForm />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Root />
      </AuthProvider>
    </QueryClientProvider>
  );
}
