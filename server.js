import express from "express";
import cookieParser from "cookie-parser";
import { authRouter } from "./routes/auth.js";
import { notesRouter } from "./routes/notes.js";
import { adminRouter } from "./routes/admin.js";
import { tokenRouter } from "./routes/token.js";
import { checkOrigin } from "./middleware/security.js";
import { deleteExpiredSessions } from "./session.js";

const PORT = 7777;
const FRONTEND_ORIGIN = "http://localhost:5173"; // the React app

const app = express();
app.disable("x-powered-by");
app.use(checkOrigin(FRONTEND_ORIGIN));
app.use(express.json());
app.use(cookieParser())
app.use("/auth", authRouter)
app.use("/notes", notesRouter)
app.use("/admin", adminRouter)
app.use("/token", tokenRouter)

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

// Error handler: needs all 4 parameters and must come after the routes
app.use((err, req, res, next) => {
    const isClientError = err.status >= 400 && err.status < 500;

    if (isClientError) {
        res.status(err.status).json({ error: "Bad request" });
        return;
    }

    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
});

deleteExpiredSessions();

app.listen(PORT, () => console.log(`Backend is Running at ${PORT}`))