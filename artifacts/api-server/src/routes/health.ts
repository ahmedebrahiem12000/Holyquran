import { Router, type IRouter } from "express";
import { HealthCheckResponse } from "@workspace/api-zod";
import { pool } from "@workspace/db";

const router: IRouter = Router();

/**
 * GET /api/healthz
 * Returns {"status":"ok"} when both the process and the database are healthy.
 * Returns HTTP 503 when the database is unreachable.
 */
router.get("/healthz", async (_req, res) => {
  try {
    // Lightweight DB liveness probe — verifies the connection pool is alive.
    await pool.query("SELECT 1");
    const data = HealthCheckResponse.parse({ status: "ok" });
    res.json(data);
  } catch (err) {
    res.status(503).json({ status: "error", message: "Database unreachable" });
  }
});

export default router;
