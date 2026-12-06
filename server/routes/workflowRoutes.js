import { Router } from 'express';
import { previewWorkflow, runWorkflow, workflowAudit } from '../controllers/workflowController.js';

const router = Router();

router.post('/preview', previewWorkflow);
router.post('/execute', runWorkflow);
router.get('/audit', workflowAudit);

export default router;
