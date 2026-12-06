import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWorkflowPreview, getIntentResults, interpretIntent } from '../services/workflowPlanner.js';

test('failed payment intent returns filtered payment data and failure analysis', () => {
  const command = 'Find failed transactions today and summarize the main reasons.';
  const intent = interpretIntent(command);
  const results = getIntentResults(command);
  const preview = buildWorkflowPreview(command);

  assert.equal(intent.domain, 'payments');
  assert.equal(intent.filters.status, 'Failed');
  assert.equal(preview.title, 'Investigate failed transactions');
  assert.ok(results.records.length > 0);
  assert.equal(results.selectedStatus, 'Failed');
  assert.ok(results.failureAnalysis);
});

test('sales report intent returns sales metrics data', () => {
  const command = 'Generate a sales report for last month.';
  const preview = buildWorkflowPreview(command);
  const results = getIntentResults(command);

  assert.equal(preview.title, 'Generate sales report');
  assert.equal(results.domain, 'sales');
  assert.ok(results.totalCount > 0);
  assert.ok(results.records.every(record => record.product && record.amount > 0));
});

test('pending orders intent applies status and minimum amount filters', () => {
  const command = 'Show pending orders above ₹5,000.';
  const intent = interpretIntent(command);
  const preview = buildWorkflowPreview(command);
  const results = getIntentResults(command);

  assert.equal(intent.domain, 'orders');
  assert.equal(preview.title, 'Review orders');
  assert.ok(results.records.length > 0);
  assert.ok(results.records.every(record => record.status === 'Pending' && record.amount >= 5000));
});

test('unknown objectives request clarification instead of guessing', () => {
  const preview = buildWorkflowPreview('Do something useful for my business');
  const intent = interpretIntent('Do something useful for my business');

  assert.equal(preview.title, 'Clarify objective');
  assert.equal(intent.needsClarification, true);
  assert.equal(getIntentResults('Do something useful for my business'), null);
});
