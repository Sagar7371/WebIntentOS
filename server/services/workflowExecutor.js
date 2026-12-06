import { buildWorkflowPreview, getIntentResults, interpretIntent } from './workflowPlanner.js';
import { connectDatabase } from '../config/db.js';
import WorkflowRun from '../models/WorkflowRun.js';
import AuditEvent from '../models/AuditEvent.js';

const ALLOWED_ACTIONS = new Set([
  'scan-payment-patterns', 'rank-anomalies', 'prepare-risk-review',
  'fetch-failed-payments', 'analyze-failure-patterns', 'recommend-corrective-actions',
  'fetch-failed-transactions', 'group-failure-reasons', 'prepare-investigation-report',
  'fetch-payment-records', 'calculate-payment-metrics', 'prepare-payment-review',
  'fetch-sales-data', 'calculate-sales-metrics', 'prepare-sales-report',
  'fetch-orders', 'prioritize-orders', 'prepare-order-summary',
  'identify-required-data', 'request-clarification'
]);

const auditEvents = [];
const workflowRuns = [];

function summarizeResults(results) {
  if (!results) return { message: 'No matching demo dataset was found for this request.' };
  return {
    source: results.source,
    period: results.periodLabel,
    selectedStatus: results.selectedStatus,
    totalCount: results.totalCount,
    totalAmount: results.totalAmount,
    failureCount: results.failureAnalysis?.failedCount ?? 0,
    flaggedAnomalies: results.anomalyAnalysis?.totalFlagged ?? 0
  };
}

export async function executeWorkflow(command, actor = 'Guest Demo') {
  const intent = interpretIntent(command);
  const workflow = buildWorkflowPreview(command);

  if (intent.needsClarification || workflow.title === 'Clarify objective') {
    const error = new Error('Please clarify the request before execution.');
    error.status = 422;
    throw error;
  }

  const invalidAction = workflow.actions.find(action => !ALLOWED_ACTIONS.has(action.id));
  if (invalidAction) {
    const error = new Error(`Action is not allowlisted: ${invalidAction.id}`);
    error.status = 403;
    throw error;
  }

  const results = getIntentResults(command);
  const runId = `run_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const startedAt = new Date().toISOString();

  const steps = workflow.actions.map((action, index) => {
    const event = {
      id: `${runId}_${index + 1}`,
      runId,
      actor,
      actionId: action.id,
      action: action.label,
      status: 'completed',
      timestamp: new Date().toISOString(),
      detail: action.description
    };
    auditEvents.unshift(event);
    return {
      ...action,
      status: 'completed',
      output: index === workflow.actions.length - 1
        ? summarizeResults(results)
        : { message: action.description }
    };
  });

  const run = {
    runId,
    actor,
    title: workflow.title,
    command,
    status: 'completed',
    startedAt,
    completedAt: new Date().toISOString(),
    steps,
    summary: summarizeResults(results),
    safety: 'Read-only demo execution. No payment, refund, cancellation, or external system changes were performed.'
  };

  let persistence = 'memory';
  if (process.env.MONGODB_URI) {
    await connectDatabase();
    await WorkflowRun.create(run);
    await AuditEvent.insertMany(auditEvents.filter(event => event.runId === runId));
    persistence = 'mongodb';
  }

  workflowRuns.unshift(run);
  workflowRuns.splice(100);
  auditEvents.splice(200);

  return {
    run,
    audit: auditEvents.filter(event => event.runId === runId),
    persistence
  };
}

export async function getWorkflowAudit(limit = 50) {
  if (process.env.MONGODB_URI) {
    await connectDatabase();
    const [runs, events] = await Promise.all([
      WorkflowRun.find().sort({ createdAt: -1 }).limit(limit).lean(),
      AuditEvent.find().sort({ timestamp: -1 }).limit(limit).lean()
    ]);
    return { runs, events, persistence: 'mongodb' };
  }
  return {
    runs: workflowRuns.slice(0, limit),
    events: auditEvents.slice(0, limit),
    persistence: 'memory'
  };
}
