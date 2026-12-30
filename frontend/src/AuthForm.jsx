import { useState } from "react";
import { api } from "./api.js";

export default function AuthForm({ onLogin }) {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault(); // stop the browser from reloading the page
    setError("");
    setBusy(true);
    try {
      const body = { email, password };
      if (isSignup) await api("/auth/signup", { method: "POST", body });
      await api("/auth/login", { method: "POST", body });
      await onLogin();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded border border-gray-200 bg-white p-6">
      <h2 className="text-lg font-semibold">{isSignup ? "Create an account" : "Log in"}</h2>

      <label className="block text-sm">
        Email
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
        />
      </label>

      <label className="block text-sm">
        Password (at least 8 characters)
        <input
          type="password"
          required
          minLength={8}
          maxLength={128}
          autoComplete={isSignup ? "new-password" : "current-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
        />
      </label>

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

      <button
        disabled={busy}
        className="w-full rounded bg-blue-600 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {isSignup ? "Sign up" : "Log in"}
      </button>

      <button
        type="button"
        className="text-sm text-blue-600 hover:underline"
        onClick={() => {
          setIsSignup(!isSignup);
          setError("");
        }}
      >
        {isSignup ? "Have an account? Log in" : "New here? Create an account"}
      </button>
    </form>
  );
}
