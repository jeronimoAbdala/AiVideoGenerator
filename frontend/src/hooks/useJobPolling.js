import { useEffect, useRef } from 'react';
import { api } from '../api/client';
import useAppStore from '../store/useAppStore';

export function useJobPolling(jobId, { onComplete, onError, intervalMs = 3000 } = {}) {
  const updateJob = useAppStore(s => s.updateJob);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!jobId) return;

    async function poll() {
      try {
        const job = await api.get(`/jobs/${jobId}`);
        updateJob(job);

        if (job.status === 'completed') {
          clearInterval(timerRef.current);
          onComplete?.(job);
        } else if (job.status === 'failed') {
          clearInterval(timerRef.current);
          onError?.(job.error || 'Job failed');
        }
      } catch (err) {
        clearInterval(timerRef.current);
        onError?.(err.message);
      }
    }

    timerRef.current = setInterval(poll, intervalMs);
    return () => clearInterval(timerRef.current);
  }, [jobId, intervalMs]);
}
