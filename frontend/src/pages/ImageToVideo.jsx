import React, { useState } from 'react';
import { api } from '../api/client';
import useAppStore from '../store/useAppStore';
import ProviderSelector from '../components/provider/ProviderSelector';
import JobStatus from '../components/jobs/JobStatus';
import ImageUpload from '../components/upload/ImageUpload';

const styles = {
  page: { maxWidth: '720px' },
  title: { fontSize: '22px', fontWeight: '700', marginBottom: '24px', color: '#fff' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  label: { fontSize: '11px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' },
  textarea: {
    background: '#1e1e1e', border: '1px solid #333', color: '#e0e0e0',
    padding: '12px', borderRadius: '8px', fontSize: '14px', resize: 'vertical',
    minHeight: '80px', width: '100%', fontFamily: 'inherit'
  },
  btn: (disabled) => ({
    padding: '10px 24px', borderRadius: '8px', border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
    background: disabled ? '#2a2a2a' : '#7c3aed', color: disabled ? '#555' : '#fff',
    fontSize: '14px', fontWeight: '600'
  }),
  result: { marginTop: '24px' },
  video: { width: '100%', borderRadius: '10px', marginTop: '16px' }
};

export default function ImageToVideo() {
  const [imageFile, setImageFile] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [provider, setProvider] = useState('google');
  const [model, setModel] = useState('veo-2.0-generate-001');
  const [jobId, setJobId] = useState(null);
  const [completedJob, setCompletedJob] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { addJob, appendVideo } = useAppStore(s => ({ addJob: s.addJob, appendVideo: s.appendVideo }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (!imageFile) return;
    setLoading(true);
    setError(null);
    setCompletedJob(null);
    setJobId(null);
    try {
      const job = await api.post('/jobs', {
        type: 'image-to-video', provider, model, prompt,
        imageFileId: imageFile.fileId
      });
      addJob(job);
      setJobId(job.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleComplete(job) {
    setCompletedJob(job);
    if (job.videoUrl) {
      appendVideo({ id: job.videoId, jobId: job.id, provider, model, type: 'image-to-video', prompt, videoUrl: job.videoUrl, createdAt: new Date().toISOString() });
    }
  }

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Imagen → Video</h1>
      <form style={styles.form} onSubmit={handleSubmit}>
        <div>
          <div style={styles.label}>Imagen de entrada</div>
          <ImageUpload
            onUploaded={setImageFile}
            onClear={() => setImageFile(null)}
          />
        </div>
        <div>
          <div style={styles.label}>Prompt de movimiento (opcional)</div>
          <textarea
            style={styles.textarea}
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="Describe el movimiento o animación..."
          />
        </div>
        <ProviderSelector
          provider={provider}
          model={model}
          taskType="imageToVideo"
          onProviderChange={setProvider}
          onModelChange={setModel}
        />
        <button style={styles.btn(loading || !imageFile)} disabled={loading || !imageFile}>
          {loading ? 'Enviando...' : 'Animar Imagen'}
        </button>
      </form>

      {error && <div style={{ color: '#ef4444', marginTop: '12px', fontSize: '13px' }}>{error}</div>}

      {jobId && (
        <div style={styles.result}>
          <JobStatus jobId={jobId} onComplete={handleComplete} onError={setError} />
          {completedJob?.videoUrl && (
            <video style={styles.video} src={completedJob.videoUrl} controls autoPlay muted loop />
          )}
        </div>
      )}
    </div>
  );
}
