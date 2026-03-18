import React from 'react';
import { useJobPolling } from '../../hooks/useJobPolling';

const STATUS_COLORS = {
  pending: '#888',
  processing: '#7c3aed',
  completed: '#22c55e',
  failed: '#ef4444'
};

const STATUS_LABELS = {
  pending: 'En cola...',
  processing: 'Generando...',
  completed: 'Completado',
  failed: 'Error'
};

const styles = {
  container: { padding: '16px', background: '#1a1a1a', borderRadius: '8px', border: '1px solid #2a2a2a' },
  row: { display: 'flex', alignItems: 'center', gap: '10px' },
  dot: (status) => ({
    width: '8px', height: '8px', borderRadius: '50%',
    background: STATUS_COLORS[status] || '#888',
    animation: status === 'processing' ? 'pulse 1.2s ease-in-out infinite' : 'none'
  }),
  label: (status) => ({ fontSize: '13px', color: STATUS_COLORS[status] || '#888' }),
  error: { marginTop: '8px', fontSize: '12px', color: '#ef4444' }
};

export default function JobStatus({ jobId, onComplete, onError }) {
  const [job, setJob] = React.useState(null);

  useJobPolling(jobId, {
    onComplete: (j) => { setJob(j); onComplete?.(j); },
    onError: (err) => { onError?.(err); }
  });

  // Initial load
  React.useEffect(() => {
    if (!jobId) return;
    fetch(`/api/jobs/${jobId}`).then(r => r.json()).then(setJob).catch(console.error);
  }, [jobId]);

  if (!job) return null;

  return (
    <div style={styles.container}>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }`}</style>
      <div style={styles.row}>
        <div style={styles.dot(job.status)} />
        <span style={styles.label(job.status)}>{STATUS_LABELS[job.status] || job.status}</span>
      </div>
      {job.error && <div style={styles.error}>{job.error}</div>}
    </div>
  );
}
