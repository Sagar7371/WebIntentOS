import mongoose from 'mongoose';

const auditEventSchema = new mongoose.Schema({
  runId: { type: String, required: true, index: true },
  actor: { type: String, required: true, default: 'Guest Demo' },
  actionId: { type: String, required: true },
  action: { type: String, required: true },
  status: { type: String, enum: ['completed', 'failed'], required: true },
  timestamp: { type: Date, required: true, default: Date.now },
  detail: { type: String, default: '' }
}, { timestamps: true });

auditEventSchema.index({ timestamp: -1 });

export default mongoose.models.AuditEvent || mongoose.model('AuditEvent', auditEventSchema);
