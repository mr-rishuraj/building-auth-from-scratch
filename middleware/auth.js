import { findUserByToken } from "../session.js";

export function authenticate(req, res, next) {
    const token = req.cookies.session;

    if (typeof (token) !== "string") {
        res.status(401).json({ error: "Not Logged In" });
        return;
    }
    const user = findUserByToken(token);

    if (!user) {
        res.status(401).json({ error: "Not Logged In" });
        return;
    }

    req.user = user;
    next();
}

export function requireRole(role) {
    return (req, res, next) => {
        if (req.user.role !== role) {
            res.status(403).json({
                error: "Forbidden access"
            });
            return;
        }
        next();
    }
}