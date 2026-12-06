import { Router } from 'express';
import { importPayments } from '../controllers/datasetController.js';

const router = Router();
router.post('/payments', importPayments);

export default router;
