import { Router } from "express";
import {
  createConsignment,
  listConsignments,
  trackConsignment,
  getConsignmentHistory,
  updateConsignmentStatus,
  deleteConsignment,
} from "../controllers/consignmentController.js";

const router = Router();

router.post("/", createConsignment);
router.get("/", listConsignments);
router.get("/track/:trackingId", trackConsignment);
router.get("/:trackingId/history", getConsignmentHistory);
router.patch("/:trackingId/status", updateConsignmentStatus);
router.delete("/:trackingId", deleteConsignment);

export default router;
