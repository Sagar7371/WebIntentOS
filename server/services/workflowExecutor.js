import { buildWorkflowPreview, getIntentResults, interpretIntent } from './workflowPlanner.js';
import { connectDatabase } from '../config/db.js';
import WorkflowRun from '../models/WorkflowRun.js';
import AuditEvent from '../models/AuditEvent.js';
import { getPaymentDataset } from './datasetStore.js';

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

function runAction(action, results) {
  if (!results) {
    const error = new Error('This workflow has no connected demo dataset yet. Payment workflows are currently executable.');
    error.status = 422;
    throw error;
  }

  switch (action.id) {
    case 'fetch-failed-payments':
    case 'fetch-failed-transactions':
    case 'fetch-payment-records':
      return {
        count: results.records.length,
        selectedStatus: results.selectedStatus,
        transactionIds: results.records.map(record => record.id),
        totalAmount: results.totalAmount
      };
    case 'analyze-failure-patterns':
    case 'group-failure-reasons':
      return {
        failedCount: results.failureAnalysis?.failedCount ?? results.records.filter(record => record.status === 'Failed').length,
        reasons: results.failureAnalysis?.reasons ?? results.reasonBreakdown,
        topReason: results.failureAnalysis?.topReason?.reason ?? results.reasonBreakdown[0]?.reason ?? null
      };
    case 'recommend-corrective-actions':
    case 'prepare-investigation-report':
      return {
        failedCount: results.failureAnalysis?.failedCount ?? 0,
        failedAmount: results.failureAnalysis?.failedAmount ?? 0,
        recommendations: results.failureAnalysis?.recommendations ?? [],
        reportStatus: 'prepared'
      };
    case 'scan-payment-patterns':
      return {
        flaggedCount: results.anomalyAnalysis?.totalFlagged ?? 0,
        summary: results.anomalyAnalysis?.summary ?? [],
        medianAmount: results.anomalyAnalysis?.medianAmount ?? 0
      };
    case 'rank-anomalies':
      return {
        rankedAnomalies: (results.anomalyAnalysis?.anomalies ?? []).slice().sort((a, b) => (b.amount || 0) - (a.amount || 0)).slice(0, 5)
      };
    case 'prepare-risk-review':
      return {
        flaggedCount: results.anomalyAnalysis?.totalFlagged ?? 0,
        reviewItems: results.anomalyAnalysis?.anomalies ?? [],
        reviewStatus: 'prepared'
      };
    case 'calculate-payment-metrics':
      return {
        totalCount: results.totalCount,
        totalAmount: results.totalAmount,
        averageAmount: results.averageAmount,
        statusBreakdown: results.statusBreakdown
      };
    case 'prepare-payment-review':
      return {
        totalCount: results.totalCount,
        totalAmount: results.totalAmount,
        statusBreakdown: results.statusBreakdown,
        reviewStatus: 'prepared'
      };
    case 'fetch-sales-data':
      return {count:results.records.length,totalRevenue:results.totalAmount,productBreakdown:Object.entries(results.records.reduce((acc,record)=>{acc[record.product]=(acc[record.product]||0)+record.amount;return acc;},{})).map(([product,revenue])=>({product,revenue})).sort((a,b)=>b.revenue-a.revenue)};
    case 'calculate-sales-metrics':
      return {orderCount:results.totalCount,totalRevenue:results.totalAmount,averageOrderValue:results.averageAmount,categoryBreakdown:Object.entries(results.records.reduce((acc,record)=>{acc[record.category]=(acc[record.category]||0)+record.amount;return acc;},{})).map(([category,revenue])=>({category,revenue}))};
    case 'prepare-sales-report':
      return {reportStatus:'prepared',orderCount:results.totalCount,totalRevenue:results.totalAmount,topProducts:results.records.slice(0,5).map(record=>({product:record.product,revenue:record.amount}))};
    case 'fetch-orders':
      return {count:results.records.length,orderIds:results.records.map(record=>record.id),totalOrderValue:results.totalAmount};
    case 'prioritize-orders':
      return {prioritizedOrders:results.records.slice().sort((a,b)=>(b.amount||0)-(a.amount||0)).map(record=>({id:record.id,customer:record.customer,amount:record.amount,status:record.status,priority:record.priority}))};
    case 'prepare-order-summary':
      return {summaryStatus:'prepared',orderCount:results.totalCount,totalOrderValue:results.totalAmount,statusBreakdown:results.statusBreakdown};
    default: {
      const error = new Error(`No execution handler is registered for action: ${action.id}`);
      error.status = 422;
      throw error;
    }
  }
}

export async function executeWorkflow(command, actor = 'Guest Demo', datasetId = null) {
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

  const dataset = datasetId ? getPaymentDataset(datasetId) : null;
  if (datasetId && !dataset) {
    const error = new Error('Imported dataset expired. Please import the file again.');
    error.status = 404;
    throw error;
  }
  const results = getIntentResults(command, dataset?.records || null);
  const runId = `run_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const startedAt = new Date().toISOString();

  const steps = workflow.actions.map((action, index) => {
    const output = runAction(action, results);
    const event = {
      id: `${runId}_${index + 1}`,
      runId,
      actor,
      actionId: action.id,
      action: action.label,
      status: 'completed',
      timestamp: new Date().toISOString(),
      detail: JSON.stringify(output)
    };
    auditEvents.unshift(event);
    return { ...action, status: 'completed', output };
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
