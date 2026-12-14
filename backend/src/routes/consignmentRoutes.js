import { Router } from "express";
import {
  createConsignment,
  listConsignments,
  trackConsignment,
  getConsignmentHistory,
  updateConsignmentStatus,
  deleteConsignment,
} from "../controllers/consignmentController.js";

import { requireAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/", createConsignment);
router.get("/", listConsignments);
router.get("/track/:trackingId", trackConsignment);
router.get("/:trackingId/history", getConsignmentHistory);
router.patch("/:trackingId/status", requireAdmin, updateConsignmentStatus);
router.delete("/:trackingId", requireAdmin, deleteConsignment);

export default router;
