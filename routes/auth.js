import { Router } from "express";
import { db } from "../db.js";
import { hashPassword, verifyPassword } from "../password.js";
import { createSession, deleteSession, SESSION_MS } from "../session.js";
import { authenticate } from "../middleware/auth.js";
export const authRouter = Router();

authRouter.post("/signup", async (req, res) => {
    const email = req.body?.email;
    const password = req.body?.password;

    if (typeof (email) !== "string" || typeof (password) !== "string" || password.length < 8) {
        res.status(400).json({ error: "Enter Valid email and password" });
        return;
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes("@")) {
        res.status(400).json({
            error: "Enter a valid Email"
        });
        return;
    }
    const passwordHash = await hashPassword(password);

    const insert = db.prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)");
    try {
        insert.run(cleanEmail, passwordHash);
    } catch (err) {
        if (err.errcode === 2067) { // SQLite's code for a UNIQUE violation
            res.status(409).json({ error: "Email already registered" });
            return;
        }
        throw err; // anything else is a real server error
    }

    res.status(201).json({ message: "Account created" });

})

authRouter.post("/login", async (req, res) => {
    const email = req.body?.email;
    const password = req.body?.password;

    if (typeof (email) !== "string" || typeof (password) !== "string" || password.length < 8) {
        res.status(400).json({ error: "Enter Valid email and password" });
        return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes("@")) {
        res.status(400).json({
            error: "Enter a valid Email"
        });
        return;
    }

    const findByEmail = db.prepare("SELECT * FROM users WHERE email = ?");

    const user = findByEmail.get(cleanEmail);

    const isValid = user && await verifyPassword(password, user.password_hash);

    if (!isValid) {
        res.status(401).json({
            error: "Invalid Email or Password"
        });
        return;
    }

    const token = createSession(user.id);

    res.cookie("session", token, {
        httpOnly: true, 
        sameSite: "lax",
        secure: false,
        maxAge: SESSION_MS,
    })
    
    res.status(200).json({ id: user.id, email: user.email });

})

authRouter.get("/me", authenticate, (req, res) => {
    res.status(200).json(req.user);
});

authRouter.post("/logout", authenticate, (req, res) => {
  // call deleteSession with req.cookies.session
  deleteSession(req.cookies.session)

  res.clearCookie("session", { httpOnly: true, sameSite: "lax", secure: false });
  res.status(204).end();
});