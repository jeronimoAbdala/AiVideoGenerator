import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import useAppStore from '../store/useAppStore';
import VideoCard from '../components/video/VideoCard';

const styles = {
  page: {},
  header: { display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' },
  title: { fontSize: '22px', fontWeight: '700', color: '#fff', flex: 1 },
  filter: {
    background: '#1e1e1e', border: '1px solid #333', color: '#e0e0e0',
    padding: '6px 10px', borderRadius: '6px', fontSize: '13px', cursor: 'pointer'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '16px'
  },
  empty: { textAlign: 'center', color: '#555', padding: '60px 0', fontSize: '14px' }
};

export default function Gallery() {
  const { videos, setVideos } = useAppStore(s => ({ videos: s.videos, setVideos: s.setVideos }));
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get('/videos').then(setVideos).catch(console.error).finally(() => setLoading(false));
  }, []);

  const displayed = filter === 'all' ? videos : videos.filter(v => v.provider === filter);
  const providers = [...new Set(videos.map(v => v.provider))];

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>Galería</h1>
        <select style={styles.filter} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">Todos los proveedores</option>
          {providers.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {loading && <div style={styles.empty}>Cargando...</div>}

      {!loading && displayed.length === 0 && (
        <div style={styles.empty}>
          No hay videos todavía.<br />
          Genera uno desde Texto → Video o Imagen → Video.
        </div>
      )}

      <div style={styles.grid}>
        {displayed.map(video => (
          <VideoCard key={video.id} video={video} />
        ))}
      </div>
    </div>
  );
}
