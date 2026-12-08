
import { Router } from "express";
import mongoose from "mongoose";

const router = Router();
router.get("/", (req, res) => {
  res.json({
    status: "ok",
    service: "D.T.S Classes API",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    timestamp: new Date().toISOString()
  });
});
export default router;
