const catalog = [
  {
    match: /anomal(?:y|ies)|unusual payment|suspicious transaction|payment spike|abnormal payment/i,
    title: 'Detect unusual payment activity',
    summary: 'Inspect payment records for high-value outliers and unusual clusters by provider, method, or failure reason.',
    actions: [
      ['scan-payment-patterns', 'Scan payment patterns', 'Review the selected transaction window for unusual amounts and repeated patterns.'],
      ['rank-anomalies', 'Rank detected anomalies', 'Prioritize unusual records by amount and pattern frequency.'],
      ['prepare-risk-review', 'Prepare risk review', 'Present evidence and suggested investigation steps without changing payment records.']
    ]
  },
  {
    match: /why.*payments?.*(?:fail|declin)|analy[sz]e.*payment failures?|payment failure analysis|suggest.*payment.*solutions?/i,
    title: 'Analyze payment failures',
    summary: 'Group failed payments by reason, quantify the impact, and recommend practical next steps.',
    actions: [
      ['fetch-failed-payments', 'Fetch failed payments', 'Retrieve failed payment records for the requested period.'],
      ['analyze-failure-patterns', 'Analyze failure patterns', 'Rank failure reasons by transaction count and amount at risk.'],
      ['recommend-corrective-actions', 'Recommend corrective actions', 'Suggest next steps based on the observed failure reasons.']
    ]
  },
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
    match: /successful payment|pending payment|refunded payment|cancelled payment|all transactions|all payments/i,
    title: 'Review payment transactions',
    summary: 'Retrieve payment records by status, summarize totals, and prepare a transaction review.',
    actions: [
      ['fetch-payment-records', 'Fetch payment records', 'Read transactions matching the requested status and date range.'],
      ['calculate-payment-metrics', 'Calculate payment metrics', 'Summarize successful, failed, pending, refunded, and cancelled totals.'],
      ['prepare-payment-review', 'Prepare transaction review', 'Present matching payment records and status breakdown for review.']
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


export function interpretIntent(command) {
  const text = command.trim();
  const normalized = text.toLowerCase();
  const statusMatch = normalized.match(/\b(failed|failure|declined|pending|processing|successful|success|paid|refunded|refund|cancelled|canceled)\b/);
  const statusAliases = {failure:'Failed',declined:'Failed',success:'Successful',successful:'Successful',paid:'Successful',processing:'Pending',pending:'Pending',refund:'Refunded',refunded:'Refunded',cancelled:'Cancelled',canceled:'Cancelled',failed:'Failed'};
  const amountMatch = normalized.match(/(?:above|over|greater than|more than|at least|>=?)\s*₹?\s*([\d,]+(?:\.\d+)?)/i);
  const belowMatch = normalized.match(/(?:below|under|less than|up to|at most|<=?)\s*₹?\s*([\d,]+(?:\.\d+)?)/i);
  const minAmount = amountMatch ? Number(amountMatch[1].replace(/,/g,'')) : null;
  const maxAmount = belowMatch ? Number(belowMatch[1].replace(/,/g,'')) : null;
  const dateRange = /today|this day/.test(normalized) ? 'Today'
    : /yesterday/.test(normalized) ? 'Yesterday'
    : /last\s+week/.test(normalized) ? 'Last 7 days'
    : /last\s+month/.test(normalized) ? 'Last month'
    : (normalized.match(/last\s+(\d+)\s+days?/)?.[1] ? 'Last ' + normalized.match(/last\s+(\d+)\s+days?/)[1] + ' days' : null);
  const domain = /order/.test(normalized) ? 'orders'
    : /product/.test(normalized) ? 'products'
    : /sales|revenue|report/.test(normalized) ? 'reports'
    : /payment|transaction|txn/.test(normalized) ? 'payments' : 'unknown';
  const action = /compare/.test(normalized) ? 'compare'
    : /export|download/.test(normalized) ? 'export'
    : /report|summari[sz]e|overview/.test(normalized) ? 'summarize'
    : /why|reason|failure analysis|analy[sz]e/.test(normalized) ? 'analyze'
    : /find|show|list|search|get|display/.test(normalized) ? 'search'
    : 'unknown';
  const productNames = [...text.matchAll(/["“]([^"”]+)["”]/g)].map(match=>match[1]);
  const confidence = domain !== 'unknown' && action !== 'unknown' ? 0.94
    : domain !== 'unknown' || action !== 'unknown' ? 0.68 : 0.32;
  return {
    originalText: text,
    domain,
    action,
    filters: { status: statusMatch ? (statusAliases[statusMatch[1]] || 'Failed') : null, dateRange, minAmount, maxAmount },
    entities: { quotedTerms: productNames },
    expectedOutcome: action === 'unknown' || domain === 'unknown' ? null : action + ' ' + domain,
    confidence,
    needsClarification: confidence < 0.6,
    clarificationQuestion: confidence < 0.6 ? 'What would you like to do, and which data should I work with?' : null
  };
}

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
  const match = command.match(/last\s+(\d+)\s+days?/i);
  if (match) return Math.min(Math.max(Number(match[1]), 1), 90);
  if (/\btoday\b/i.test(command)) return 1;
  if (/\blast\s+week\b/i.test(command)) return 7;
  if (/\blast\s+month\b/i.test(command)) return 30;
  return 3;
}


const additionalPayments = [
  { id:'PAY-10501', customer:'Neha Kapoor', email:'neha.kapoor@example.com', amount:3299, method:'UPI', reason:'Payment completed', provider:'Razorpay', reference:'rzp_2N8P10501', status:'Successful', hoursAgo:2 },
  { id:'PAY-10502', customer:'Rohan Das', email:'rohan.das@example.com', amount:7499, method:'Credit Card', reason:'Payment completed', provider:'Stripe', reference:'pi_5T4K10502', status:'Successful', hoursAgo:6 },
  { id:'PAY-10503', customer:'Aditi Roy', email:'aditi.roy@example.com', amount:1599, method:'Debit Card', reason:'Payment completed', provider:'PayU', reference:'payu_8C3M10503', status:'Successful', hoursAgo:11 },
  { id:'PAY-10504', customer:'Karan Shah', email:'karan.shah@example.com', amount:5299, method:'UPI', reason:'Payment completed', provider:'Razorpay', reference:'rzp_4Q7B10504', status:'Successful', hoursAgo:19 },
  { id:'PAY-10505', customer:'Tara Bose', email:'tara.bose@example.com', amount:999, method:'Net Banking', reason:'Payment completed', provider:'PayU', reference:'payu_1A6D10505', status:'Successful', hoursAgo:28 },
  { id:'PAY-10506', customer:'Manav Jain', email:'manav.jain@example.com', amount:2199, method:'UPI', reason:'Awaiting bank confirmation', provider:'Razorpay', reference:'rzp_9L2E10506', status:'Pending', hoursAgo:1 },
  { id:'PAY-10507', customer:'Sara Ali', email:'sara.ali@example.com', amount:8999, method:'Credit Card', reason:'Awaiting payment gateway response', provider:'Stripe', reference:'pi_6V3H10507', status:'Pending', hoursAgo:5 },
  { id:'PAY-10508', customer:'Yash Arora', email:'yash.arora@example.com', amount:1899, method:'UPI', reason:'Payment processing', provider:'Razorpay', reference:'rzp_7M5J10508', status:'Pending', hoursAgo:14 },
  { id:'PAY-10509', customer:'Riya Sen', email:'riya.sen@example.com', amount:4199, method:'Net Banking', reason:'Awaiting bank confirmation', provider:'PayU', reference:'payu_3P8W10509', status:'Pending', hoursAgo:33 },
  { id:'PAY-10510', customer:'Advik Nair', email:'advik.nair@example.com', amount:6499, method:'Debit Card', reason:'Payment processing', provider:'Stripe', reference:'pi_2R9X10510', status:'Pending', hoursAgo:58 },
  { id:'PAY-10511', customer:'Mira Thomas', email:'mira.thomas@example.com', amount:2799, method:'UPI', reason:'Refund processed', provider:'Razorpay', reference:'rzp_8R2T10511', status:'Refunded', hoursAgo:20 },
  { id:'PAY-10512', customer:'Ibrahim Khan', email:'ibrahim.khan@example.com', amount:1199, method:'Credit Card', reason:'Refund initiated', provider:'Stripe', reference:'pi_4Y6N10512', status:'Refunded', hoursAgo:43 },
  { id:'PAY-10513', customer:'Pooja Iyer', email:'pooja.iyer@example.com', amount:3699, method:'Debit Card', reason:'Refund processed', provider:'PayU', reference:'payu_5D1G10513', status:'Refunded', hoursAgo:72 },
  { id:'PAY-10514', customer:'Om Prakash', email:'om.prakash@example.com', amount:899, method:'UPI', reason:'Payment cancelled by customer', provider:'Razorpay', reference:'rzp_3J7C10514', status:'Cancelled', hoursAgo:9 },
  { id:'PAY-10515', customer:'Kiara Paul', email:'kiara.paul@example.com', amount:5599, method:'Credit Card', reason:'Order cancelled before capture', provider:'Stripe', reference:'pi_7F2L10515', status:'Cancelled', hoursAgo:51 }
];

const demoSales = [
  {id:'SAL-2101',product:'Wireless Headphones',category:'Electronics',quantity:2,amount:4998,region:'North',hoursAgo:2},
  {id:'SAL-2102',product:'Running Shoes',category:'Fashion',quantity:1,amount:3299,region:'West',hoursAgo:5},
  {id:'SAL-2103',product:'Smart Watch',category:'Electronics',quantity:1,amount:6499,region:'South',hoursAgo:9},
  {id:'SAL-2104',product:'Office Chair',category:'Home',quantity:1,amount:8999,region:'North',hoursAgo:17},
  {id:'SAL-2105',product:'Water Bottle',category:'Home',quantity:3,amount:1497,region:'East',hoursAgo:26},
  {id:'SAL-2106',product:'Backpack',category:'Fashion',quantity:2,amount:2598,region:'West',hoursAgo:35},
  {id:'SAL-2107',product:'Bluetooth Speaker',category:'Electronics',quantity:1,amount:2799,region:'South',hoursAgo:49},
  {id:'SAL-2108',product:'Desk Lamp',category:'Home',quantity:2,amount:1798,region:'East',hoursAgo:63}
];
const demoOrders = [
  {id:'ORD-8101',customer:'Aarav Mehta',amount:7499,status:'Pending',items:2,priority:'High',region:'North',hoursAgo:1},
  {id:'ORD-8102',customer:'Priya Sharma',amount:1299,status:'Processing',items:1,priority:'Normal',region:'West',hoursAgo:4},
  {id:'ORD-8103',customer:'Rahul Verma',amount:12499,status:'Pending',items:3,priority:'High',region:'South',hoursAgo:8},
  {id:'ORD-8104',customer:'Ananya Singh',amount:3499,status:'Shipped',items:1,priority:'Normal',region:'East',hoursAgo:14},
  {id:'ORD-8105',customer:'Kabir Joshi',amount:899,status:'Delivered',items:1,priority:'Low',region:'North',hoursAgo:25},
  {id:'ORD-8106',customer:'Isha Gupta',amount:5999,status:'Pending',items:2,priority:'High',region:'West',hoursAgo:32},
  {id:'ORD-8107',customer:'Dev Malhotra',amount:2199,status:'Processing',items:1,priority:'Normal',region:'South',hoursAgo:45},
  {id:'ORD-8108',customer:'Meera Nair',amount:15999,status:'Pending',items:4,priority:'High',region:'East',hoursAgo:60}
];

function getOperationalResults(command, dataset, type) {
  const days = getRequestedDays(command);
  const normalized = command.toLowerCase();
  const now = Date.now();
  const cutoff = now - days * 24 * 60 * 60 * 1000;
  const minMatch = normalized.match(/(?:above|over|greater than|more than|at least|>=?)\s*₹?\s*([\d,]+(?:\.\d+)?)/i);
  const minAmount = minMatch ? Number(minMatch[1].replace(/,/g,'')) : null;
  let records = dataset.map(({hoursAgo,...record})=>({...record,createdAt:new Date(now-hoursAgo*60*60*1000).toISOString()}))
    .filter(record=>new Date(record.createdAt).getTime()>=cutoff);
  if (type==='orders') {
    if (/\bpending\b/.test(normalized)) records=records.filter(record=>record.status==='Pending');
    else if (/\bprocessing\b/.test(normalized)) records=records.filter(record=>record.status==='Processing');
  }
  if (minAmount!==null) records=records.filter(record=>record.amount>=minAmount);
  records.sort((a,b)=>b.amount-a.amount);
  const totalAmount=records.reduce((sum,record)=>sum+record.amount,0);
  const statusBreakdown=Object.entries(records.reduce((acc,record)=>{acc[record.status]=(acc[record.status]||0)+1;return acc;},{})).map(([status,count])=>({status,count}));
  return {source:'DEMO DATASET',domain:type,periodLabel:`Last ${days} days`,totalCount:records.length,totalAmount,averageAmount:records.length?Math.round(totalAmount/records.length):0,statusBreakdown,records,filters:{minAmount}};
}

export function getIntentResults(command, uploadedRecords = null) {
  if (/sales|revenue/i.test(command)) return getOperationalResults(command,demoSales,'sales');
  if (/orders?/i.test(command)) return getOperationalResults(command,demoOrders,'orders');
  if (!/payments?|transactions?|payment\s+(?:failures?|status|records?)/i.test(command)) return null;

  const days = getRequestedDays(command);
  const normalized = command.toLowerCase();
  const isAnomalyAnalysis = /anomal(?:y|ies)|unusual payment|suspicious transaction|payment spike|abnormal payment/i.test(command);
  let selectedStatus = 'All';
  if (/\bfailed\b|\bfailure\b|\bdeclined\b/.test(normalized)) selectedStatus = 'Failed';
  else if (/\bsuccess(?:ful)?\b|\bcompleted\b|\bpaid\b/.test(normalized)) selectedStatus = 'Successful';
  else if (/\bpending\b|\bprocessing\b|\bawaiting\b/.test(normalized)) selectedStatus = 'Pending';
  else if (/\brefund(?:ed)?\b/.test(normalized)) selectedStatus = 'Refunded';
  else if (/\bcancelled\b|\bcanceled\b/.test(normalized)) selectedStatus = 'Cancelled';
  const isFailureAnalysis = selectedStatus === 'Failed' || /why.*payments?.*(?:fail|declin)|analy[sz]e.*payment failures?|payment failure analysis|suggest.*payment.*solutions?/i.test(command);

  const now = Date.now();
  const cutoff = now - days * 24 * 60 * 60 * 1000;
  const allDemo = Array.isArray(uploadedRecords)
    ? uploadedRecords.map(payment => ({
        ...payment,
        hoursAgo: Math.max(0, (now - new Date(payment.createdAt).getTime()) / (60 * 60 * 1000))
      }))
    : [
        ...demoPayments.map(payment => ({...payment,status:'Failed'})),
        ...additionalPayments
      ];
  const records = allDemo
    .map(({hoursAgo, ...payment}) => ({...payment, createdAt:new Date(now - hoursAgo * 60 * 60 * 1000).toISOString()}))
    .filter(payment => new Date(payment.createdAt).getTime() >= cutoff)
    .filter(payment => selectedStatus === 'All' || payment.status === selectedStatus)
    .sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));

  const reasonCounts = records.reduce((acc, payment) => {
    acc[payment.reason] = (acc[payment.reason] || 0) + 1;
    return acc;
  }, {});

  const statusCounts = records.reduce((acc, payment) => {
    acc[payment.status] = (acc[payment.status] || 0) + 1;
    return acc;
  }, {});

  const failedRecords = records.filter(payment => payment.status === 'Failed');
  const failureReasons = Object.entries(failedRecords.reduce((acc, payment) => {
    const key = payment.reason;
    if (!acc[key]) acc[key] = { reason:key, count:0, amount:0, methods:{}, providers:{} };
    acc[key].count += 1;
    acc[key].amount += payment.amount;
    acc[key].methods[payment.method] = (acc[key].methods[payment.method] || 0) + 1;
    acc[key].providers[payment.provider] = (acc[key].providers[payment.provider] || 0) + 1;
    return acc;
  }, {})).map(([reason, item]) => ({
    ...item,
    topMethod:Object.entries(item.methods).sort((a,b)=>b[1]-a[1])[0]?.[0] || 'Not available',
    topProvider:Object.entries(item.providers).sort((a,b)=>b[1]-a[1])[0]?.[0] || 'Not available'
  })).sort((a,b)=>b.count-a.count);

  const amounts = records.map(payment=>payment.amount).sort((a,b)=>a-b);
  const medianAmount = amounts.length ? (amounts.length%2 ? amounts[(amounts.length-1)/2] : (amounts[amounts.length/2-1]+amounts[amounts.length/2])/2) : 0;
  const anomalyRecords = records.map(payment=>{
    const signals=[];
    if(medianAmount>0 && payment.amount>=medianAmount*2) signals.push({type:'High-value outlier',detail:`Amount is at least 2× the dataset median (${medianAmount}).`});
    const sameProviderFailures=records.filter(item=>item.provider===payment.provider && item.status==='Failed').length;
    if(payment.status==='Failed' && sameProviderFailures>=3) signals.push({type:'Provider failure cluster',detail:`${sameProviderFailures} failed payments appear for ${payment.provider} in this sample window.`});
    const sameReason=records.filter(item=>item.status==='Failed' && item.reason===payment.reason).length;
    if(payment.status==='Failed' && sameReason>=3) signals.push({type:'Repeated failure reason',detail:`${sameReason} records share the reason: ${payment.reason}.`});
    return signals.length ? {paymentId:payment.id,customer:payment.customer,amount:payment.amount,status:payment.status,provider:payment.provider,reason:payment.reason,createdAt:payment.createdAt,severity:signals.some(s=>s.type==='High-value outlier')?'Review':'Watch',signals} : null;
  }).filter(Boolean);
  const anomalySummary = [
    {label:'High-value outliers',count:anomalyRecords.filter(item=>item.signals.some(s=>s.type==='High-value outlier')).length},
    {label:'Provider failure clusters',count:anomalyRecords.filter(item=>item.signals.some(s=>s.type==='Provider failure cluster')).length},
    {label:'Repeated failure patterns',count:anomalyRecords.filter(item=>item.signals.some(s=>s.type==='Repeated failure reason')).length}
  ];

  const recommendationMap = {
    'Insufficient funds': { priority:'Customer action', recommendation:'Ask the customer to check their account balance or use another payment method.', action:'Offer an alternate payment method' },
    'Card declined by issuer': { priority:'Issuer review', recommendation:'Ask the customer to contact their card issuer or retry with a different card.', action:'Suggest another card or issuer confirmation' },
    'Bank server unavailable': { priority:'Provider / bank', recommendation:'Check bank and gateway status, then retry after the service is available.', action:'Review provider health and retry later' },
    'Incorrect CVV': { priority:'Customer action', recommendation:'Ask the customer to re-enter the card security code carefully.', action:'Prompt secure card-detail re-entry' },
    'Payment timed out': { priority:'Technical review', recommendation:'Inspect gateway response latency and timeout logs before retrying.', action:'Review gateway latency and timeout settings' },
    'Card expired': { priority:'Customer action', recommendation:'Ask the customer to use an unexpired card or another payment method.', action:'Request an updated payment method' }
  };
  const recommendations = failureReasons.map(item => ({
    reason:item.reason,
    count:item.count,
    amount:item.amount,
    ...(recommendationMap[item.reason] || {priority:'Investigation',recommendation:'Review the gateway response and transaction logs for this failure reason.',action:'Investigate gateway response details'})
  }));

  return {
    source:Array.isArray(uploadedRecords) ? 'UPLOADED DATASET' : 'DEMO DATASET',
    selectedStatus,
    title:selectedStatus === 'All' ? 'All transactions' : selectedStatus + ' payments',
    periodLabel:`Last ${days} days`,
    generatedAt:new Date(now).toISOString(),
    totalCount:records.length,
    totalAmount:records.reduce((sum,payment)=>sum+payment.amount,0),
    averageAmount:records.length ? Math.round(records.reduce((sum,payment)=>sum+payment.amount,0)/records.length) : 0,
    reasonBreakdown:Object.entries(reasonCounts).map(([reason,count])=>({reason,count})).sort((a,b)=>b.count-a.count),
    statusBreakdown:Object.entries(statusCounts).map(([status,count])=>({status,count})),
    isFailureAnalysis,
    isAnomalyAnalysis,
    anomalyAnalysis: isAnomalyAnalysis ? { totalFlagged:anomalyRecords.length, medianAmount, summary:anomalySummary, anomalies:anomalyRecords } : null,
    failureAnalysis: isFailureAnalysis ? {
      failedCount:failedRecords.length,
      failedAmount:failedRecords.reduce((sum,payment)=>sum+payment.amount,0),
      topReason:failureReasons[0] || null,
      reasons:failureReasons,
      recommendations
    } : null,
    records
  };
}
