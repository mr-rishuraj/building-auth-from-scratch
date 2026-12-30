import { Router } from "express";
import jwt from "jsonwebtoken";
import { checkLogin } from "./auth.js";
import { rateLimit } from "../middleware/security.js";

const SECRET = process.env.JWT_SECRET;

if (!SECRET) throw new Error("JWT_SECRET is not set");

export const tokenRouter = Router();

tokenRouter.post("/login", rateLimit({windowMs: 60_000, max: 10}), async (req, res) => {
    const user = await checkLogin(req.body);
    if (!user) {
        res.status(401).json({error : "Invalid Email or Password"});
        return;
    }

    const token = jwt.sign({ role: user.role }, SECRET, {
        algorithm: "HS256",
        subject: String(user.id),
        expiresIn: "15m",
    });

    res.status(200).json({token : token});
})

export function authenticateJwt(req, res, next) {
    const header = req.get("Authorization") ?? "";
    const [scheme, token] = header.split(" ");

    if (scheme !== "Bearer" || !token) {
        res.status(401).json({ error: "Missing token" });
        return;
    }

    try {
        const payload = jwt.verify(token, SECRET, { algorithms: ["HS256"] });
        req.user = { id: Number(payload.sub), role: payload.role };
    } catch {
        res.status(401).json({ error: "Invalid or expired token" });
        return;
    }

    next();
}

tokenRouter.get("/me", authenticateJwt, (req, res) => {
    res.status(200).json(req.user);
});
