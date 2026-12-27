import { Router } from "express";
import { db } from "../db.js";
import { authenticate } from "../middleware/auth.js";

export const notesRouter = Router();
notesRouter.use(authenticate);

notesRouter.post("/", (req,res) => {
    const title = req.body?.title;
    const body = req.body?.body ?? "";

    if (typeof(title) !== "string" || title.trim() === "" || typeof(body) !== "string"){
        res.status(400).json({ error : "The title or body is not valid, enter something valid"});
        return;
    }

    const insert = db.prepare("INSERT INTO notes (user_id, title, body) VALUES(?, ?, ?) RETURNING *");
    const note = insert.get(req.user.id, title, body)

    res.status(201).json(note);
})

notesRouter.get("/", (req, res) => {
    const notes = db.prepare("SELECT * FROM notes WHERE user_id = ?").all(req.user.id);
    res.status(200).json(notes);
})

notesRouter.get("/:id", (req, res) => {
    const note = db.prepare("SELECT * FROM notes WHERE id = ? AND user_id = ?").get(req.params.id, req.user.id);

    if (!note) {
        res.status(404).json({ error: "Note not found" });
        return;
    }

    res.status(200).json(note);
})

notesRouter.delete("/:id", (req, res) => {
    const result = db.prepare("DELETE FROM notes WHERE id = ? AND user_id = ?").run(req.params.id, req.user.id);

    if (result.changes === 0) {
        // 404 "Note not found" and return
        res.status(404).json({
            error : "Note not found"
        });
        return;
    }

    res.status(204).end();
})

notesRouter.patch("/:id", (req, res) => {
    const title = req.body?.title;
    const body = req.body?.body;

    const badTitle = title !== undefined && (typeof title !== "string" || title.trim() === "");
    const badBody = body !== undefined && typeof body !== "string";
    const nothingSent = title === undefined && body === undefined;

    if (badTitle || badBody || nothingSent) {
        res.status(400).json({ error: "Send a valid title or body" });
        return;
    }

    const note = db.prepare(`
        UPDATE notes
        SET title = COALESCE(?, title), body = COALESCE(?, body)
        WHERE id = ? AND user_id = ?
        RETURNING *
    `).get(title ?? null, body ?? null, req.params.id, req.user.id);

    if (!note) {
        res.status(404).json({ error: "Note not found" });
        return;
    }

    res.status(200).json(note);
})
