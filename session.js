import {randomBytes, createHash} from "node:crypto";
import { db } from "./db.js";

export const SESSION_MS = 7*24*60*60*1000;

export function hashToken(token){
    return createHash("sha256").update(token).digest("hex");
}

export function createSession(userId){
    const token = randomBytes(32).toString("hex");
    db.prepare("INSERT INTO sessions (id_hash, user_id, expires_at) VALUES (?, ?, ?)").run(hashToken(token), userId, Date.now() + SESSION_MS);
    return token;
}

export function findUserByToken(token) {
  return db.prepare(`
    SELECT users.id, users.email, users.role
    FROM sessions
    JOIN users ON users.id = sessions.user_id
    WHERE sessions.id_hash = ? AND sessions.expires_at > ?
  `).get(hashToken(token), Date.now());
}

export function deleteSession(token){
    const hashedToken = hashToken(token);
    return db.prepare(
        `
        DELETE FROM sessions WHERE id_hash = ?
        `
    ).run(hashedToken)
}

export function deleteExpiredSessions() {
    db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(Date.now());
}
