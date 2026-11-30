import { useAuth } from "./context/AuthContext";

function App() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <p className="bg-red-900">Loading...</p>;
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center">
      <h1 className="text-4xl font-bold text-emerald-400">
        Tailwind v4 is working!
      </h1>
      <h2 className="min-h-screen bg-slate-900 flex">
        {JSON.stringify(user, null, 2)}
      </h2>
    </div>
  );
}

export default App;
