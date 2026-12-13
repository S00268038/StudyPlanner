import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import { authenticateJWT } from "./middleware/auth.js";

import moduleRoutes from "./routes/modules.js";

import taskRoutes from "./routes/tasks.js";

const app = express();
app.use(cors());
app.use(express.json()); // lets the server read JSON bodies
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/modules", authenticateJWT, moduleRoutes);
app.use("/api/v1/tasks", authenticateJWT, taskRoutes);

app.get("/ping", (_req, res) => {
  res.json({ message: "pong" });
});

export default app; // exported so Supertest can use it