import React, { useState } from 'react';
import { api, extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { REPORT_REASONS } from '../../utils/constants';
import { Modal } from '../ui';

export function ReportModal({
  open,
  onClose,
  targetType,
  targetId,
  targetLabel,
}: {
  open: boolean;
  onClose: () => void;
  targetType: 'user' | 'post' | 'comment' | 'message';
  targetId: string;
  targetLabel?: string;
}) {
  const { toast } = useToast();
  const [reason, setReason] = useState('harassment');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/reports', { targetType, targetId, reason, description });
      toast({
        title: 'Report submitted',
        description: 'Thank you for helping keep NITH Commons safe.',
        variant: 'success',
      });
      setDescription('');
      onClose();
    } catch (err) {
      toast({ title: 'Could not submit report', description: extractErrorMessage(err), variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={`Report ${targetType}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {targetLabel && (
          <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-white/5 rounded-xl px-3 py-2 truncate">
            Target: {targetLabel}
          </p>
        )}
        <div>
          <label className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-slate-300">
            Reason
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="input-field"
          >
            {REPORT_REASONS.map((r) => (
              <option key={r.value} value={r.value} className="bg-slate-900 text-white">
                {r.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5 text-slate-600 dark:text-slate-300">
            Additional details (optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="Describe why this violates community guidelines..."
            className="input-field resize-none"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-danger">
            {submitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
