import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import { authenticateJWT } from "./middleware/auth.js";
import swaggerUi from "swagger-ui-express";
import { parse } from "yaml";
import { readFileSync } from "node:fs";
import moduleRoutes from "./routes/modules.js";

import taskRoutes from "./routes/tasks.js";

const app = express();
app.use(cors());
app.use(express.json()); // lets the server read JSON bodies
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/modules", authenticateJWT, moduleRoutes);
app.use("/api/v1/tasks", authenticateJWT, taskRoutes);
const openapiDocument = parse(readFileSync("openapi.yaml", "utf8"));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openapiDocument));

app.get("/ping", (_req, res) => {
  res.json({ message: "pong" });
});

export default app; // exported so Supertest can use it