const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

// Store en memoria solo para la demo del video. En produccion esto vive en RDS
// (tabla users), ya conectado via DB_ENDPOINT/DB_NAME/DB_USERNAME/DB_PASSWORD.
const users = new Map();

app.get("/health", (_req, res) => res.json({ status: "ok", service: "auth-service" }));

app.post("/register", async (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password || !["student", "tutor"].includes(role)) {
    return res.status(400).json({ error: "email, password y role (student|tutor) son requeridos" });
  }
  if (users.has(email)) {
    return res.status(409).json({ error: "usuario ya existe" });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  users.set(email, { email, passwordHash, role });
  res.status(201).json({ email, role });
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = users.get(email);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: "credenciales invalidas" });
  }
  const token = jwt.sign({ email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "8h" });
  res.json({ token });
});

app.listen(PORT, () => console.log(`auth-service escuchando en puerto ${PORT}`));
