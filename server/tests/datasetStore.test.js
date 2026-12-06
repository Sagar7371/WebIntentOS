import test from 'node:test';
import assert from 'node:assert/strict';
import { createPaymentDataset, getPaymentDataset } from '../services/datasetStore.js';

test('payment dataset import normalizes records and can be retrieved', () => {
  const imported = createPaymentDataset('sample.csv', [
    {id:'TX-1',amount:'1250',status:'Successful',createdAt:'2026-12-01T10:00:00.000Z'},
    {id:'TX-2',amount:500,status:'Failed',reason:'Bank unavailable',createdAt:'2026-12-01T11:00:00.000Z'}
  ]);
  const dataset = getPaymentDataset(imported.datasetId);

  assert.equal(imported.name, 'sample.csv');
  assert.equal(imported.recordCount, 2);
  assert.equal(dataset.records[0].amount, 1250);
  assert.equal(dataset.records[1].status, 'Failed');
});

test('payment dataset import rejects unsupported statuses', () => {
  assert.throws(
    () => createPaymentDataset('invalid.csv', [{amount:100,status:'Unknown'}]),
    error => error.status === 400
  );
});

test('payment dataset import rejects oversized files', () => {
  assert.throws(
    () => createPaymentDataset('large.csv', Array.from({length:5001},()=>({amount:1,status:'Pending'}))),
    error => error.status === 413
  );
});
