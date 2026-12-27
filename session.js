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