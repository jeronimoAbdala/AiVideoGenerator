import React, { useState } from 'react';
import { api } from '../api/client';
import useAppStore from '../store/useAppStore';
import ProviderSelector from '../components/provider/ProviderSelector';
import JobStatus from '../components/jobs/JobStatus';
import VideoUpload from '../components/upload/VideoUpload';

const styles = {
  page: { maxWidth: '720px' },
  title: { fontSize: '22px', fontWeight: '700', marginBottom: '24px', color: '#fff' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  label: { fontSize: '11px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' },
  textarea: {
    background: '#1e1e1e', border: '1px solid #333', color: '#e0e0e0',
    padding: '12px', borderRadius: '8px', fontSize: '14px', resize: 'vertical',
    minHeight: '100px', width: '100%', fontFamily: 'inherit'
  },
  btn: (disabled) => ({
    padding: '10px 24px', borderRadius: '8px', border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
    background: disabled ? '#2a2a2a' : '#7c3aed', color: disabled ? '#555' : '#fff',
    fontSize: '14px', fontWeight: '600'
  }),
  result: { marginTop: '24px' },
  video: { width: '100%', borderRadius: '10px', marginTop: '16px' },
  note: { fontSize: '12px', color: '#666', padding: '10px', background: '#1a1a1a', borderRadius: '6px', borderLeft: '3px solid #7c3aed' }
};

export default function VideoEdit() {
  const [videoFile, setVideoFile] = useState(null);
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
    if (!videoFile || !prompt.trim()) return;
    setLoading(true);
    setError(null);
    setCompletedJob(null);
    setJobId(null);
    try {
      const job = await api.post('/jobs', {
        type: 'video-edit', provider, model, prompt,
        videoFileId: videoFile.fileId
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
      appendVideo({ id: job.videoId, jobId: job.id, provider, model, type: 'video-edit', prompt, videoUrl: job.videoUrl, createdAt: new Date().toISOString() });
    }
  }

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Editar Video con IA</h1>
      <div style={{ ...styles.note, marginBottom: '16px' }}>
        Solo Replicate soporta edición de video. Describe los cambios como: "hazlo en blanco y negro", "añade niebla", "estilo anime"
      </div>
      <form style={styles.form} onSubmit={handleSubmit}>
        <div>
          <div style={styles.label}>Video a editar</div>
          <VideoUpload
            onUploaded={setVideoFile}
            onClear={() => setVideoFile(null)}
          />
        </div>
        <div>
          <div style={styles.label}>Instrucción de edición</div>
          <textarea
            style={styles.textarea}
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder='Ej: "aplica estilo de pintura al óleo", "añade lluvia", "convierte a blanco y negro"'
          />
        </div>
        <ProviderSelector
          provider={provider}
          model={model}
          taskType="videoEdit"
          onProviderChange={setProvider}
          onModelChange={setModel}
        />
        <button style={styles.btn(loading || !videoFile || !prompt.trim())} disabled={loading || !videoFile || !prompt.trim()}>
          {loading ? 'Enviando...' : 'Editar Video'}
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
