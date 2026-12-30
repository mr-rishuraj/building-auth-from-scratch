import { useEffect, useState } from "react";
import { api } from "./api.js";

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [editingId, setEditingId] = useState(null); // null means we're adding a new note
  const [error, setError] = useState("");

  useEffect(() => {
    api("/notes")
      .then(setNotes)
      .catch((err) => setError(err.message));
  }, []);

  function resetForm() {
    setTitle("");
    setBody("");
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      if (editingId) {
        const updated = await api(`/notes/${editingId}`, { method: "PATCH", body: { title, body } });
        setNotes((old) => old.map((n) => (n.id === updated.id ? updated : n)));
      } else {
        const created = await api("/notes", { method: "POST", body: { title, body } });
        setNotes((old) => [...old, created]);
      }
      resetForm();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    setError("");
    try {
      await api(`/notes/${id}`, { method: "DELETE" });
      setNotes((old) => old.filter((n) => n.id !== id));
      if (id === editingId) resetForm();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(note) {
    setEditingId(note.id);
    setTitle(note.title);
    setBody(note.body);
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="mb-6 space-y-3 rounded border border-gray-200 bg-white p-4">
        <input
          required
          aria-label="Title"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
        <textarea
          rows={3}
          aria-label="Note"
          placeholder="Write a note..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
        <div className="flex items-center gap-4">
          <button className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
            {editingId ? "Save" : "Add note"}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-sm text-gray-600 hover:underline">
              Cancel
            </button>
          )}
        </div>
      </form>

      {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}
      {notes.length === 0 && !error && <p className="text-gray-500">No notes yet.</p>}

      <ul className="space-y-3">
        {notes.map((note) => (
          <li key={note.id} className="rounded border border-gray-200 bg-white p-4">
            <h3 className="font-semibold break-words">{note.title}</h3>
            <p className="mt-1 break-words whitespace-pre-wrap text-gray-700">{note.body}</p>
            <div className="mt-3 flex gap-4 text-sm">
              <button className="text-blue-600 hover:underline" onClick={() => startEdit(note)}>
                Edit
              </button>
              <button className="text-red-600 hover:underline" onClick={() => handleDelete(note.id)}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
