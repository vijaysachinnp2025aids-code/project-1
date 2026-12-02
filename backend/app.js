import cors from "cors";
import express from "express";
import helmet from "helmet";
import tasksRouter from "./routes/tasks.js";
import usersRouter from "./routes/users.js";
import { errorHandler } from "./middleware/error-handler.js";

const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    const error = new Error("Origin is not allowed by CORS.");
    error.statusCode = 403;
    callback(error);
  },
}));
app.use(express.json({ limit: "16kb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/tasks", tasksRouter);
app.use("/api/users", usersRouter);
app.use((_req, _res, next) => {
  const error = new Error("Route not found.");
  error.statusCode = 404;
  next(error);
});
app.use(errorHandler);

export default app;
