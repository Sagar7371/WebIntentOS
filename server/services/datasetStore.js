const datasets = new Map();
const MAX_ROWS = 5000;
const VALID_STATUSES = new Set(['Successful','Failed','Pending','Refunded','Cancelled']);

export function createPaymentDataset(name, records) {
  if (!Array.isArray(records) || records.length === 0) {
    const error = new Error('Upload must contain at least one payment record.');
    error.status = 400;
    throw error;
  }
  if (records.length > MAX_ROWS) {
    const error = new Error(`A maximum of ${MAX_ROWS} rows can be imported at once.`);
    error.status = 413;
    throw error;
  }

  const normalized = records.map((record, index) => {
    const amount = Number(record.amount);
    const status = String(record.status || '').trim();
    const createdAt = record.createdAt ? new Date(record.createdAt) : new Date();
    if (!Number.isFinite(amount) || amount < 0) {
      const error = new Error(`Row ${index + 1}: amount must be a non-negative number.`);
      error.status = 400;
      throw error;
    }
    if (!VALID_STATUSES.has(status)) {
      const error = new Error(`Row ${index + 1}: unsupported payment status.`);
      error.status = 400;
      throw error;
    }
    if (Number.isNaN(createdAt.getTime())) {
      const error = new Error(`Row ${index + 1}: invalid transaction date.`);
      error.status = 400;
      throw error;
    }
    return {
      id: String(record.id || `UPLOAD-${index + 1}`).slice(0, 100),
      customer: String(record.customer || 'Unknown customer').slice(0, 160),
      email: String(record.email || '').slice(0, 254),
      amount,
      status,
      method: String(record.method || 'Not specified').slice(0, 80),
      provider: String(record.provider || 'Not specified').slice(0, 80),
      reason: String(record.reason || (status === 'Failed' ? 'Not provided' : '—')).slice(0, 240),
      reference: String(record.reference || '').slice(0, 120),
      createdAt: createdAt.toISOString()
    };
  });

  const datasetId = `ds_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const dataset = {
    datasetId,
    name: String(name || 'Payment import').slice(0, 160),
    records: normalized,
    createdAt: new Date().toISOString()
  };
  datasets.set(datasetId, dataset);
  while (datasets.size > 10) datasets.delete(datasets.keys().next().value);
  return { datasetId, name: dataset.name, recordCount: normalized.length, createdAt: dataset.createdAt };
}

export function getPaymentDataset(datasetId) {
  return datasetId ? datasets.get(datasetId) || null : null;
}
