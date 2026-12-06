import { buildWorkflowPreview, getIntentResults, interpretIntent } from '../services/workflowPlanner.js';

export function previewWorkflow(req, res) {
  const { command } = req.body ?? {};

  if (typeof command !== 'string' || !command.trim()) {
    return res.status(400).json({ error: 'A non-empty command is required.' });
  }
  if (command.length > 500) {
    return res.status(400).json({ error: 'Command must be 500 characters or fewer.' });
  }

  const normalizedCommand = command.trim();
  return res.json({
    intent: interpretIntent(normalizedCommand),
    workflow: buildWorkflowPreview(normalizedCommand),
    results: getIntentResults(normalizedCommand)
  });
}
