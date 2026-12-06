import { buildWorkflowPreview, getIntentResults, interpretIntent } from '../services/workflowPlanner.js';
import { executeWorkflow, getWorkflowAudit } from '../services/workflowExecutor.js';
import { getPaymentDataset } from '../services/datasetStore.js';

function validateCommand(command, res) {
  if (typeof command !== 'string' || !command.trim()) {
    res.status(400).json({ error: 'A non-empty command is required.' });
    return null;
  }
  if (command.length > 500) {
    res.status(400).json({ error: 'Command must be 500 characters or fewer.' });
    return null;
  }
  return command.trim();
}

export function previewWorkflow(req, res) {
  const command = validateCommand(req.body?.command, res);
  if (!command) return;
  const datasetId = req.body?.datasetId;
  const dataset = datasetId ? getPaymentDataset(datasetId) : null;
  if (datasetId && !dataset) return res.status(404).json({ error: 'Imported dataset expired. Please import the file again.' });
  return res.json({
    intent: interpretIntent(command),
    workflow: buildWorkflowPreview(command),
    results: getIntentResults(command, dataset?.records || null)
  });
}

export async function runWorkflow(req, res, next) {
  const command = validateCommand(req.body?.command, res);
  if (!command) return;
  try {
    const result = await executeWorkflow(command, req.user?.email || 'Guest Demo', req.body?.datasetId);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

export async function workflowAudit(req, res, next) {
  const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
  try {
    return res.json(await getWorkflowAudit(limit));
  } catch (error) {
    return next(error);
  }
}
