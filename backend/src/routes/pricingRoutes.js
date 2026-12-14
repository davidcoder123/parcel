import { Router } from "express";
import {
  getPricingConfig,
  updatePricingConfig,
} from "../controllers/pricingController.js";
import { requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();

router.get("/", getPricingConfig);
router.put("/", requireAdmin, updatePricingConfig);

export default router;
