import mongoose from 'mongoose';

const workflowRunSchema = new mongoose.Schema({
  runId: { type: String, required: true, unique: true, index: true },
  actor: { type: String, required: true, default: 'Guest Demo' },
  title: { type: String, required: true },
  command: { type: String, required: true, maxlength: 500 },
  status: { type: String, enum: ['completed', 'failed'], required: true },
  startedAt: { type: Date, required: true },
  completedAt: { type: Date, required: true },
  steps: { type: [mongoose.Schema.Types.Mixed], default: [] },
  summary: { type: mongoose.Schema.Types.Mixed, default: {} },
  safety: { type: String, required: true }
}, { timestamps: true });

workflowRunSchema.index({ createdAt: -1 });

export default mongoose.models.WorkflowRun || mongoose.model('WorkflowRun', workflowRunSchema);
