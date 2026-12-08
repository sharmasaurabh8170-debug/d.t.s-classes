
import classBatchRoutes from "./routes/classBatchRoutes.js";

import studentRoutes from "./routes/studentRoutes.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import authRoutes from "./routes/authRoutes.js";
import userManagementRoutes from "./routes/userManagementRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import teacherRoutes from "./routes/teacherRoutes.js";


const app = express();
app.use(helmet());
app.use(cors({
  origin: env.CLIENT_URL,
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
if (env.NODE_ENV !== "test") app.use(morgan("dev"));

app.use("/api/v1/auth", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false
}));

app.use("/api/v1/health", healthRoutes);
app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/users", userManagementRoutes);
app.use("/api/v1/students", studentRoutes);
app.use("/api/v1/class-batches", classBatchRoutes);
app.use("/api/v1/teachers", teacherRoutes);

app.use("/api/v1/dashboard", dashboardRoutes);


app.use(notFound);
app.use(errorHandler);

export default app;
