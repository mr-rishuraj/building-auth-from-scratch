import { useEffect, useState } from "react";
import { api } from "./api.js";
import AuthForm from "./AuthForm.jsx";
import Notes from "./Notes.jsx";
import Admin from "./Admin.jsx";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState("notes");
  const [error, setError] = useState("");

  // JavaScript can't read the httpOnly cookie, so ask the backend who we are
  async function loadUser() {
    try {
      setUser(await api("/auth/me"));
      setError("");
    } catch (err) {
      setUser(null);
      if (err.status !== 401) setError(err.message);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadUser();
  }, []);

  async function logout() {
    try {
      await api("/auth/logout", { method: "POST" });
    } catch (err) {
      // 401 means the session had already ended
      if (err.status !== 401) {
        setError(err.message);
        return;
      }
    }
    setUser(null);
    setPage("notes");
    setError("");
  }

  if (loading) return <p className="p-8 text-center text-gray-500">Loading...</p>;

  return (
    <div className="mx-auto max-w-xl p-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Notes</h1>
        {user && (
          <div className="flex items-center gap-4 text-sm">
            <span className="text-gray-500">{user.email}</span>
            {user.role === "admin" && (
              <button
                className="text-blue-600 hover:underline"
                onClick={() => setPage(page === "notes" ? "admin" : "notes")}
              >
                {page === "notes" ? "Users" : "My notes"}
              </button>
            )}
            <button className="text-blue-600 hover:underline" onClick={logout}>
              Log out
            </button>
          </div>
        )}
      </header>

      {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}

      {!user && <AuthForm onLogin={loadUser} />}
      {user && page === "notes" && <Notes />}
      {user && page === "admin" && <Admin me={user} />}
    </div>
  );
}
