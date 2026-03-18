import React from 'react';
import { api } from '../../api/client';
import useAppStore from '../../store/useAppStore';

const PROVIDER_COLORS = { runway: '#e11d48', replicate: '#0ea5e9', fal: '#f59e0b' };

const styles = {
  card: {
    background: '#1a1a1a',
    border: '1px solid #2a2a2a',
    borderRadius: '10px',
    overflow: 'hidden'
  },
  video: { width: '100%', aspectRatio: '16/9', objectFit: 'cover', display: 'block', cursor: 'pointer' },
  body: { padding: '12px' },
  prompt: { fontSize: '12px', color: '#aaa', marginBottom: '8px', lineHeight: 1.4 },
  meta: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
  badge: (provider) => ({
    fontSize: '10px',
    padding: '2px 7px',
    borderRadius: '999px',
    background: PROVIDER_COLORS[provider] || '#555',
    color: '#fff'
  }),
  actions: { display: 'flex', gap: '8px', marginTop: '10px' },
  btn: (variant) => ({
    fontSize: '12px',
    padding: '5px 12px',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    background: variant === 'delete' ? '#2a1a1a' : '#1e1e2e',
    color: variant === 'delete' ? '#ef4444' : '#a78bfa'
  })
};

export default function VideoCard({ video }) {
  const removeVideo = useAppStore(s => s.removeVideo);
  const videoRef = React.useRef();

  function handleDelete() {
    if (!confirm('¿Eliminar este video?')) return;
    api.del(`/videos/${video.id}`).then(() => removeVideo(video.id)).catch(console.error);
  }

  return (
    <div style={styles.card}>
      <video
        ref={videoRef}
        style={styles.video}
        src={video.videoUrl}
        muted
        loop
        preload="metadata"
        onMouseEnter={() => videoRef.current?.play()}
        onMouseLeave={() => { videoRef.current?.pause(); videoRef.current.currentTime = 0; }}
      />
      <div style={styles.body}>
        <div style={styles.prompt}>{video.prompt?.slice(0, 80) || '(sin prompt)'}</div>
        <div style={styles.meta}>
          <span style={styles.badge(video.provider)}>{video.provider}</span>
          <span style={{ fontSize: '11px', color: '#555' }}>{video.type}</span>
        </div>
        <div style={styles.actions}>
          <a href={video.videoUrl} download style={{ ...styles.btn('download'), textDecoration: 'none' }}>
            ↓ Descargar
          </a>
          <button style={styles.btn('delete')} onClick={handleDelete}>Eliminar</button>
        </div>
      </div>
    </div>
  );
}
