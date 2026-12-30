import { Router } from "express";
import { db } from "../db.js";
import { hashPassword, verifyPassword } from "../password.js";
import { createSession, deleteSession, SESSION_MS } from "../session.js";
import { authenticate } from "../middleware/auth.js";
import { rateLimit  } from "../middleware/security.js";
export const authRouter = Router();

const DUMMY_HASH = await hashPassword("not-a-real-password");

authRouter.post("/signup", rateLimit({windowMs: 60_000, max: 10}), async (req, res) => {
    const email = req.body?.email;
    const password = req.body?.password;

    if (typeof (email) !== "string" || typeof (password) !== "string" || password.length < 8 || password.length > 128) {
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

authRouter.post("/login", rateLimit({windowMs: 60_000, max: 10}), async (req, res) => {
    const user = await checkLogin(req.body);

    if (!user) {
        res.status(401).json({ error: "Invalid Email or Password" });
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

export async function checkLogin(body) {
    const email = body?.email;
    const password = body?.password;

    if (typeof (email) !== "string" || typeof (password) !== "string" || password.length < 8 || password.length > 128) {
        return undefined;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes("@")) {
        return undefined;
    }

    const findByEmail = db.prepare("SELECT * FROM users WHERE email = ?");

    const user = findByEmail.get(cleanEmail);

    const isValid = await verifyPassword(password, user?.password_hash ?? DUMMY_HASH);

    if (!user || !isValid) {
        return undefined;
    }

    return user;
}
