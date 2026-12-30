import { useEffect, useState } from "react";
import { api } from "./api.js";

// Hiding this page from normal users is only for looks.
// The backend's requireRole("admin") is what actually protects it.
export default function Admin({ me }) {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/admin/users")
      .then((data) => setUsers(data.users))
      .catch((err) => setError(err.message));
  }, []);

  async function handleDelete(user) {
    if (!window.confirm(`Delete ${user.email} and all their notes?`)) return;
    setError("");
    try {
      await api(`/admin/users/${user.id}`, { method: "DELETE" });
      setUsers((old) => old.filter((u) => u.id !== user.id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h2 className="mb-3 text-lg font-semibold">Users</h2>
      {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}
      <ul className="divide-y divide-gray-200 rounded border border-gray-200 bg-white">
        {users.map((user) => (
          <li key={user.id} className="flex items-center justify-between gap-4 p-4">
            <span className="min-w-0 break-words">
              {user.email} <span className="text-sm text-gray-500">({user.role})</span>
            </span>
            {user.id !== me.id && (
              <button className="text-sm text-red-600 hover:underline" onClick={() => handleDelete(user)}>
                Delete
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
