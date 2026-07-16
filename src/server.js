// Deliberately vulnerable Express service — SAST scan target. Do not deploy.
const express = require("express");
const { exec } = require("child_process");
const jwt = require("jsonwebtoken");
const mysql = require("mysql2");

const app = express();
app.use(express.json());

// Hardcoded secret (Gitleaks / Semgrep: hardcoded credential).
const JWT_SECRET = "s3cr3t-do-not-use-in-prod-9f8b7a6c5d4e";

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "admin123", // hardcoded DB password
  database: "app",
});

// Command injection: user input concatenated into a shell command.
app.get("/ping", (req, res) => {
  exec("ping -c 1 " + req.query.host, (err, stdout) => {
    res.send(stdout || String(err));
  });
});

// SQL injection: user input concatenated into a query string.
app.get("/user/:id", (req, res) => {
  db.query("SELECT * FROM users WHERE id = " + req.params.id, (err, rows) => {
    res.json(rows || []);
  });
});

// Code injection via eval on request data.
app.post("/calc", (req, res) => {
  const result = eval(req.body.expr); // eslint-disable-line no-eval
  res.json({ result });
});

// Reflected XSS: unescaped user input echoed back.
app.get("/echo", (req, res) => {
  res.send("<div>" + req.query.msg + "</div>");
});

app.get("/token", (req, res) => {
  const token = jwt.sign({ user: req.query.user }, JWT_SECRET, { algorithm: "HS256" });
  res.json({ token });
});

app.listen(3000, () => console.log("listening on 3000"));
