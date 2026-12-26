import express from "express";
import { db } from "./db.js";
import { hashPassword, verifyPassword } from "./password.js";

const PORT = 7777;

const app = express();
app.use(express.json());

app.get("/health", (req, res) => {
    res.status(200).json({ ok: true });
})

app.post("/echo", (req, res) => {
    const message = req.body?.message;

    if (!message) {
        res.status(400).json({ error: "Message is required" })
    }
    else {
        res.status(200).json({ message: message })
    }
})

app.post("/auth/signup", async (req, res) => {
    const email = req.body?.email;
    const password = req.body?.password;

    if (typeof (email) !== "string" || typeof (password) !== "string" || password.length < 8) {
        res.status(400).json({ error: "Enter Valid email and password" });
        return;
    }
    const cleanEmail = email.trim().toLocaleLowerCase();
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

app.post("/auth/login", async (req, res) => {
    const email = req.body?.email;
    const password = req.body?.password;

    if (typeof (email) !== "string" || typeof (password) !== "string" || password.length < 8) {
        res.status(400).json({ error: "Enter Valid email and password" });
        return;
    }

    const cleanEmail = email.trim().toLocaleLowerCase();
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
    res.status(200).json({ message: `Id: ${user.id}, Email:${user.email}` });

})

app.listen(PORT, () => console.log(`Backend is Running at ${PORT}`))