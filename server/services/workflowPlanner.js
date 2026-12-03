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


const demoPayments = [
  { id:'PAY-10482', customer:'Aarav Mehta', email:'aarav.mehta@example.com', amount:2499, method:'UPI', reason:'Insufficient funds', provider:'Razorpay', reference:'rzp_8K2M10482', hoursAgo:3 },
  { id:'PAY-10479', customer:'Priya Sharma', email:'priya.sharma@example.com', amount:5999, method:'Credit Card', reason:'Card declined by issuer', provider:'Stripe', reference:'pi_3N7P10479', hoursAgo:8 },
  { id:'PAY-10473', customer:'Rahul Verma', email:'rahul.verma@example.com', amount:1299, method:'UPI', reason:'Bank server unavailable', provider:'Razorpay', reference:'rzp_5B1Q10473', hoursAgo:15 },
  { id:'PAY-10468', customer:'Ananya Singh', email:'ananya.singh@example.com', amount:8499, method:'Debit Card', reason:'Incorrect CVV', provider:'Stripe', reference:'pi_9X4L10468', hoursAgo:22 },
  { id:'PAY-10461', customer:'Kabir Joshi', email:'kabir.joshi@example.com', amount:3499, method:'Net Banking', reason:'Payment timed out', provider:'PayU', reference:'payu_2F6A10461', hoursAgo:31 },
  { id:'PAY-10454', customer:'Isha Gupta', email:'isha.gupta@example.com', amount:1799, method:'UPI', reason:'Insufficient funds', provider:'Razorpay', reference:'rzp_7D3C10454', hoursAgo:39 },
  { id:'PAY-10448', customer:'Dev Malhotra', email:'dev.malhotra@example.com', amount:10999, method:'Credit Card', reason:'Card expired', provider:'Stripe', reference:'pi_6H8R10448', hoursAgo:47 },
  { id:'PAY-10442', customer:'Meera Nair', email:'meera.nair@example.com', amount:2799, method:'UPI', reason:'Bank server unavailable', provider:'Razorpay', reference:'rzp_1W5E10442', hoursAgo:54 },
  { id:'PAY-10435', customer:'Arjun Kapoor', email:'arjun.kapoor@example.com', amount:4599, method:'Debit Card', reason:'Card declined by issuer', provider:'PayU', reference:'payu_4J9T10435', hoursAgo:61 },
  { id:'PAY-10429', customer:'Sana Khan', email:'sana.khan@example.com', amount:699, method:'UPI', reason:'Payment timed out', provider:'Razorpay', reference:'rzp_3C2V10429', hoursAgo:69 },
  { id:'PAY-10418', customer:'Vivaan Rao', email:'vivaan.rao@example.com', amount:7999, method:'Credit Card', reason:'Insufficient funds', provider:'Stripe', reference:'pi_7A1D10418', hoursAgo:91 },
  { id:'PAY-10407', customer:'Diya Patel', email:'diya.patel@example.com', amount:2199, method:'UPI', reason:'Bank server unavailable', provider:'Razorpay', reference:'rzp_6P8K10407', hoursAgo:118 }
];

function getRequestedDays(command) {
  const match = command.match(/last\\s+(\\d+)\\s+days?/i);
  return match ? Math.min(Math.max(Number(match[1]), 1), 90) : 3;
}

export function getIntentResults(command) {
  if (!/failed\\s+(?:transactions?|payments?)|payment\\s+failures?/i.test(command)) return null;

  const days = getRequestedDays(command);
  const now = Date.now();
  const cutoff = now - days * 24 * 60 * 60 * 1000;
  const records = demoPayments
    .map(({hoursAgo, ...payment}) => ({...payment, createdAt:new Date(now - hoursAgo * 60 * 60 * 1000).toISOString(), status:'Failed'}))
    .filter(payment => new Date(payment.createdAt).getTime() >= cutoff)
    .sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));

  const reasonCounts = records.reduce((acc, payment) => {
    acc[payment.reason] = (acc[payment.reason] || 0) + 1;
    return acc;
  }, {});

  return {
    source:'DEMO DATASET',
    periodLabel:`Last ${days} days`,
    generatedAt:new Date(now).toISOString(),
    totalCount:records.length,
    totalAmount:records.reduce((sum,payment)=>sum+payment.amount,0),
    averageAmount:records.length ? Math.round(records.reduce((sum,payment)=>sum+payment.amount,0)/records.length) : 0,
    reasonBreakdown:Object.entries(reasonCounts).map(([reason,count])=>({reason,count})).sort((a,b)=>b.count-a.count),
    records
  };
}
