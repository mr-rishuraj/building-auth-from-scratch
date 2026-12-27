import { Router } from "express";
import { db } from "../db.js";
import { authenticate, requireRole } from "../middleware/auth.js";

export const adminRouter = Router();

adminRouter.use(authenticate, requireRole("admin"));


adminRouter.get("/users", (req, res) => {
    const users = db.prepare("SELECT id, email, role, created_at FROM users").all();
    // send users with status 200
    res.status(200).json({users : users})
})

adminRouter.delete("/users/:id", (req, res) => {
    // values from the address are text, so convert before comparing
    if (Number(req.params.id) === req.user.id) {
        res.status(400).json({ error: "You cannot delete yourself" });
        return;
    }

    const result = db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);

    if (result.changes === 0) {
        res.status(404).json({ error: "User not found" });
        return;
    }

    res.status(204).end();
})
