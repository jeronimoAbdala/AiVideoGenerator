import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../core/api/client';

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = {
  page:    { display: 'flex', gap: '24px', minHeight: '0' },
  left:    { flex: '1 1 0', minWidth: 0 },
  right:   { width: '340px', flexShrink: 0 },

  title:   { fontSize: '18px', fontWeight: '700', color: '#fff', marginBottom: '4px' },
  genBadge:(status) => {
    const map = { COMPLETED: '#22c55e', PROCESSING: '#60a5fa', PENDING: '#a8a29e', FAILED: '#ef4444' };
    return { color: map[status] || '#888', fontSize: '12px', marginBottom: '16px', display: 'block' };
  },

  // Video player
  videoBox: { background: '#111', borderRadius: '10px', overflow: 'hidden', marginBottom: '16px', aspectRatio: '16/9', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  video:    { width: '100%', height: '100%', objectFit: 'contain' },
  processing: { textAlign: 'center', color: '#555' },
  processingDot: { fontSize: '28px', marginBottom: '12px' },
  processingText: { fontSize: '14px', color: '#666' },

  // Generation history
  genRow:  { display: 'flex', gap: '8px', marginBottom: '16px', overflowX: 'auto', paddingBottom: '4px' },
  genChip: (active) => ({
    padding: '6px 12px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', flexShrink: 0, border: 'none',
    background: active ? '#7c3aed' : '#1a1a1a', color: active ? '#fff' : '#888'
  }),

  // Panel
  panel:   { background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '10px', padding: '20px', marginBottom: '16px' },
  panelTitle: { fontSize: '13px', fontWeight: '600', color: '#fff', marginBottom: '14px' },

  // Observation form
  obsInput: { background: '#0f0f0f', border: '1px solid #333', color: '#e0e0e0', padding: '8px 12px', borderRadius: '6px', fontSize: '13px', width: '100%', boxSizing: 'border-box', marginBottom: '8px' },
  obsRow:   { display: 'flex', gap: '8px', marginBottom: '8px' },
  addBtn:   { padding: '8px 14px', background: '#7c3aed', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', flexShrink: 0 },
  timeInput:{ background: '#0f0f0f', border: '1px solid #333', color: '#e0e0e0', padding: '8px 10px', borderRadius: '6px', fontSize: '13px', width: '80px', boxSizing: 'border-box' },

  // Observation items
  obsList:  { marginTop: '8px' },
  obsItem:  { display: 'flex', gap: '8px', alignItems: 'flex-start', padding: '8px 0', borderBottom: '1px solid #222' },
  obsTime:  { fontSize: '11px', color: '#7c3aed', fontFamily: 'monospace', flexShrink: 0, paddingTop: '2px' },
  obsText:  { fontSize: '13px', color: '#ccc', flex: 1 },
  obsDelete:{ background: 'transparent', border: 'none', color: '#444', cursor: 'pointer', fontSize: '14px', padding: '0', flexShrink: 0 },

  // Regenerate
  regenBtn: { width: '100%', padding: '12px', background: '#059669', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
  regenHint:{ fontSize: '12px', color: '#555', textAlign: 'center', marginTop: '8px' },

  backLink: { fontSize: '13px', color: '#555', cursor: 'pointer', marginBottom: '16px', display: 'inline-block' }
};

function formatMs(ms) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60).toString().padStart(1, '0');
  const sec = (s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
}

function parseTimeToMs(str) {
  const [m, s] = str.split(':').map(Number);
  return ((m || 0) * 60 + (s || 0)) * 1000;
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function EditorPage() {
  const { generationId } = useParams();
  const navigate = useNavigate();

  const [generation, setGeneration]       = useState(null);
  const [presentation, setPresentation]   = useState(null);
  const [allGenerations, setAllGenerations] = useState([]);
  const [observations, setObservations]   = useState([]);
  const [obsText, setObsText]             = useState('');
  const [obsTime, setObsTime]             = useState('0:00');
  const [loading, setLoading]             = useState(true);
  const [regenerating, setRegenerating]   = useState(false);
  const videoRef = useRef(null);
  const pollRef  = useRef(null);

  const fetchGeneration = useCallback(async () => {
    try {
      const data = await api.get(`/generations/${generationId}/status`);
      setGeneration(data);
      setObservations(data.observations || []);
      if (data.status === 'COMPLETED' || data.status === 'FAILED') {
        clearInterval(pollRef.current);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [generationId]);

  async function fetchPresentation(presentationId) {
    const p = await api.get(`/presentations/${presentationId}`);
    setPresentation(p);
    setAllGenerations(p.generations || []);
  }

  useEffect(() => {
    fetchGeneration();
    pollRef.current = setInterval(fetchGeneration, 5000);
    return () => clearInterval(pollRef.current);
  }, [fetchGeneration]);

  useEffect(() => {
    if (generation?.status === 'PROCESSING' || generation?.status === 'PENDING') {
      // keep polling
    }
    if (generation && !presentation) {
      // load full presentation once
      api.get(`/generations/${generationId}/status`).then(g => {
        if (g.presentationId) fetchPresentation(g.presentationId).catch(console.error);
      });
    }
  }, [generation]);

  async function handleAddObservation(e) {
    e.preventDefault();
    if (!obsText.trim()) return;
    const timestampMs = videoRef.current
      ? Math.floor(videoRef.current.currentTime * 1000)
      : parseTimeToMs(obsTime);

    try {
      const obs = await api.post(`/generations/${generationId}/observations`, {
        timestampMs,
        text: obsText.trim()
      });
      setObservations(prev => [...prev, obs].sort((a, b) => a.timestampMs - b.timestampMs));
      setObsText('');
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDeleteObservation(id) {
    await api.del(`/observations/${id}`);
    setObservations(prev => prev.filter(o => o.id !== id));
  }

  async function handleRegenerate() {
    if (!confirm('Generate a new version with all observations applied?')) return;
    setRegenerating(true);
    try {
      const newGen = await api.post(`/generations/${generationId}/regenerate`, {});
      navigate(`/editor/${newGen.id}`);
    } catch (err) {
      alert(err.message);
      setRegenerating(false);
    }
  }

  // Capture current video time for observation
  function captureTime() {
    if (videoRef.current) {
      const t = videoRef.current.currentTime;
      const m = Math.floor(t / 60);
      const s = Math.floor(t % 60).toString().padStart(2, '0');
      setObsTime(`${m}:${s}`);
    }
  }

  if (loading) return <div style={{ color: '#555', padding: '20px' }}>Loading…</div>;
  if (!generation) return <div style={{ color: '#ef4444', padding: '20px' }}>Generation not found.</div>;

  const isProcessing = generation.status === 'PENDING' || generation.status === 'PROCESSING';
  const isFailed     = generation.status === 'FAILED';

  return (
    <div>
      <div style={s.backLink} onClick={() => navigate('/')}>← Dashboard</div>

      <div style={s.page}>
        {/* ── Left: video + generations ── */}
        <div style={s.left}>
          {presentation && <div style={s.title}>{presentation.title}</div>}
          <span style={s.genBadge(generation.status)}>
            Generation #{generation.generationNumber} · {generation.status.charAt(0) + generation.status.slice(1).toLowerCase()}
            {isProcessing && ' — checking every 5s…'}
          </span>

          {/* Generation history tabs */}
          {allGenerations.length > 1 && (
            <div style={s.genRow}>
              {allGenerations.map(g => (
                <button
                  key={g.id}
                  style={s.genChip(g.id === generationId)}
                  onClick={() => navigate(`/editor/${g.id}`)}
                >
                  v{g.generationNumber}
                </button>
              ))}
            </div>
          )}

          {/* Video player */}
          <div style={s.videoBox}>
            {generation.videoUrl ? (
              <video
                ref={videoRef}
                style={s.video}
                src={generation.videoUrl}
                controls
                onClick={captureTime}
              />
            ) : isProcessing ? (
              <div style={s.processing}>
                <div style={s.processingDot}>⟳</div>
                <div style={s.processingText}>Veo is generating your video…</div>
                <div style={{ fontSize: '12px', color: '#444', marginTop: '8px' }}>Usually takes 2–3 minutes</div>
              </div>
            ) : isFailed ? (
              <div style={s.processing}>
                <div style={{ ...s.processingDot, color: '#ef4444' }}>✕</div>
                <div style={{ ...s.processingText, color: '#ef4444' }}>Generation failed</div>
                <div style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>{generation.errorMessage}</div>
              </div>
            ) : null}
          </div>
        </div>

        {/* ── Right: observations + regenerate ── */}
        <div style={s.right}>

          {/* Add observation */}
          <div style={s.panel}>
            <div style={s.panelTitle}>Add Observation</div>
            <form onSubmit={handleAddObservation}>
              <div style={s.obsRow}>
                <input
                  style={s.timeInput}
                  value={obsTime}
                  onChange={e => setObsTime(e.target.value)}
                  placeholder="0:00"
                  title="Time (m:ss) — or click the video to capture"
                />
                <button type="button" style={{ ...s.addBtn, background: '#333', flex: 1, fontSize: '11px' }} onClick={captureTime}>
                  📍 Capture time
                </button>
              </div>
              <input
                style={s.obsInput}
                value={obsText}
                onChange={e => setObsText(e.target.value)}
                placeholder="What should change at this moment?"
              />
              <button type="submit" style={{ ...s.addBtn, width: '100%' }}>Add observation</button>
            </form>
          </div>

          {/* Observations list */}
          <div style={s.panel}>
            <div style={s.panelTitle}>
              Observations ({observations.length})
            </div>
            {observations.length === 0 ? (
              <div style={{ color: '#444', fontSize: '13px' }}>
                No observations yet. Watch the video and add notes at specific timestamps.
              </div>
            ) : (
              <div style={s.obsList}>
                {observations.map(o => (
                  <div key={o.id} style={s.obsItem}>
                    <span style={s.obsTime}>{formatMs(o.timestampMs)}</span>
                    <span style={s.obsText}>{o.text}</span>
                    <button style={s.obsDelete} onClick={() => handleDeleteObservation(o.id)}>✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Regenerate */}
          <button
            style={{ ...s.regenBtn, opacity: regenerating ? 0.6 : 1 }}
            onClick={handleRegenerate}
            disabled={regenerating || isProcessing}
          >
            {regenerating ? 'Submitting…' : observations.length > 0 ? `Regenerate with ${observations.length} observation${observations.length > 1 ? 's' : ''}` : 'Regenerate'}
          </button>
          <div style={s.regenHint}>
            {observations.length > 0
              ? 'Veo will generate a new version applying all observations.'
              : 'Add observations first, or regenerate without changes.'}
          </div>
        </div>
      </div>
    </div>
  );
}
