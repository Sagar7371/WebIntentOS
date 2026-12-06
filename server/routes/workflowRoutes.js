import { Router } from 'express';
import { previewWorkflow } from '../controllers/workflowController.js';
const router = Router();
router.post('/preview', previewWorkflow);
export default router;
