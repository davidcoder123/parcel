import { Router } from 'express';
import { getPricingConfig, updatePricingConfig } from '../controllers/pricingController.js';

const router = Router();

router.get('/', getPricingConfig);
router.put('/', updatePricingConfig);

export default router;