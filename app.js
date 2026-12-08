import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import { dbConnection, dbStateName } from "./database/dbConnection.js";
import ErrorHandler, { errorMiddleware } from "./middlewares/error.js";
import userRouter from "./routes/userRouter.js";
import blogRouter from "./routes/blogRouter.js";
import fileUpload from "express-fileupload";

const app = express();
// Note: ES module imports are hoisted, so this runs after every import above has
// been evaluated. That is fine because no module reads process.env at import time
// (env is only read inside functions / after this line). On Render the variables
// come from the dashboard and this file simply does not exist.
dotenv.config({ path: "./config/config.env" });

// FRONTEND_URL may hold one origin or a comma-separated list. Trailing slashes are
// stripped because the browser's Origin header never has one.
const allowedOrigins = (process.env.FRONTEND_URL || "https://blog-app-cwv.netlify.app")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "/tmp/",
  })
);

// Health check: reports whether the API is up and whether MongoDB is connected.
app.get("/api/v1/health", (req, res) => {
  const dbState = mongoose.connection.readyState;
  res.status(dbState === 1 ? 200 : 503).json({
    success: dbState === 1,
    server: "up",
    database: dbStateName(dbState),
    uptime: Math.round(process.uptime()),
  });
});

// Fail fast with a clear message instead of letting queries buffer for 10s and
// return a confusing "buffering timed out" 500 when the database is unreachable.
// While a connection attempt is in progress (state 2) requests are allowed to
// buffer, so the first requests after a cold start still succeed.
app.use("/api/v1", (req, res, next) => {
  const dbState = mongoose.connection.readyState;
  if (dbState === 0 || dbState === 3) {
    return next(
      new ErrorHandler(
        "Database is not connected. Please try again in a moment.",
        503
      )
    );
  }
  next();
});

app.use("/api/v1/user", userRouter);
app.use("/api/v1/blog", blogRouter);

app.use((req, res, next) => {
  next(new ErrorHandler(`Route not found: ${req.method} ${req.originalUrl}`, 404));
});

dbConnection();

app.use(errorMiddleware);

export default app;
