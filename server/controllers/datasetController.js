import { createPaymentDataset } from '../services/datasetStore.js';

export function importPayments(req, res, next) {
  try {
    const result = createPaymentDataset(req.body?.name, req.body?.records);
    return res.status(201).json({ dataset: result, persistence: 'memory' });
  } catch (error) {
    return next(error);
  }
}
