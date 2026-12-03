const catalog = [
  {
    match: /failed transaction|failed payment|payment failure/i,
    title: 'Investigate failed transactions',
    summary: 'Review failed payment records, group common failure reasons, and prepare a summary.',
    actions: [
      ['fetch-failed-transactions', 'Fetch failed transactions', 'Read transaction records matching the requested time period.'],
      ['group-failure-reasons', 'Group failure reasons', 'Summarize failures by reason and identify common patterns.'],
      ['prepare-investigation-report', 'Prepare investigation report', 'Create a report preview from retrieved results.']
    ]
  },
  {
    match: /sales report|sales performance/i,
    title: 'Generate sales report',
    summary: 'Collect sales data, calculate key totals, and prepare a report.',
    actions: [
      ['fetch-sales-data', 'Fetch sales data', 'Read sales records for the requested period.'],
      ['calculate-sales-metrics', 'Calculate sales metrics', 'Calculate revenue, order count, and average order value.'],
      ['prepare-sales-report', 'Prepare sales report', 'Create a report preview from calculated metrics.']
    ]
  },
  {
    match: /pending orders|orders/i,
    title: 'Review orders',
    summary: 'Find relevant orders and prepare an actionable order list.',
    actions: [
      ['fetch-orders', 'Fetch matching orders', 'Read orders matching the requested filters.'],
      ['prioritize-orders', 'Prioritize orders', 'Sort orders by status and value.'],
      ['prepare-order-summary', 'Prepare order summary', 'Create a summary for review.']
    ]
  }
];

export function buildWorkflowPreview(command) {
  const selected = catalog.find(item => item.match.test(command)) ?? {
    title: 'Clarify objective',
    summary: 'The request needs clarification before a reliable workflow can be proposed.',
    actions: [
      ['identify-required-data', 'Identify required information', 'Determine which data sources and filters are needed.'],
      ['request-clarification', 'Request clarification', 'Ask the user to clarify the objective before execution.']
    ]
  };

  return {
    title: selected.title,
    summary: selected.summary,
    originalCommand: command,
    actions: selected.actions.map(([id, label, description]) => ({
      id, label, description
    })),
    executionAllowed: false
  };
}
