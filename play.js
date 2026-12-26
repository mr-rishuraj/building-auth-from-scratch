import { db } from "./db.js";

const insert = db.prepare("INSERT INTO notes (user_id, title) VALUES (?, ?)");
insert.run("999", "This is Rishu");

// Step 3: find one user by email
const findByEmail = db.prepare("SELECT * FROM users WHERE email = ?");
console.log("known email:", findByEmail.get("07rishuraj@gmail.com"));
console.log("unknown email:", findByEmail.get("nobody@test.com"));

// Step 4: SQL injection
const input = "' OR '1'='1";

// UNSAFE: input is glued into the SQL text
const unsafeSql = `SELECT * FROM users WHERE email = '${input}'`;
console.log("unsafe SQL:", unsafeSql);
console.log("unsafe:", db.prepare(unsafeSql).all());

// SAFE: input is passed separately, as a value
console.log("safe:", findByEmail.all(input));
console.log(db.prepare("SELECT * FROM notes").all());