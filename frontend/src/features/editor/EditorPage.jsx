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

  backLink: { fontSize: '13px', color: '#555', cursor: 'pointer', marginBottom: '16px', display: 'inline-block' },

  // ── Timeline ──────────────────────────────────────────────────────────────
  timeline:       { marginBottom: '20px' },
  timelineTitle:  { fontSize: '11px', color: '#555', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' },
  timelineTrack:  { display: 'flex', alignItems: 'flex-start', gap: '0', overflowX: 'auto', paddingBottom: '8px' },
  tlNode:         (active) => ({
    display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer',
    flexShrink: 0, position: 'relative'
  }),
  tlThumb:        (active) => ({
    width: '100px', height: '56px', borderRadius: '6px', overflow: 'hidden',
    border: `2px solid ${active ? '#7c3aed' : '#2a2a2a'}`,
    background: '#111', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'border-color 0.15s'
  }),
  tlThumbVideo:   { width: '100%', height: '100%', objectFit: 'cover' },
  tlThumbPlaceholder: (status) => {
    const map = { COMPLETED: '#22c55e22', PROCESSING: '#60a5fa22', PENDING: '#a8a29e22', FAILED: '#ef444422' };
    return { width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
             background: map[status] || '#111', fontSize: '20px' };
  },
  tlLabel:        (active) => ({
    fontSize: '11px', fontWeight: '600', color: active ? '#7c3aed' : '#555', marginTop: '5px'
  }),
  tlStatus:       (status) => {
    const map = { COMPLETED: '#22c55e', PROCESSING: '#60a5fa', PENDING: '#a8a29e', FAILED: '#ef4444' };
    return { fontSize: '9px', color: map[status] || '#555', marginTop: '2px', textTransform: 'uppercase' };
  },
  tlArrow:        { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start',
                    paddingTop: '18px', flexShrink: 0 },
  tlArrowLine:    { width: '24px', height: '2px', background: '#2a2a2a' },
  tlArrowHead:    { width: 0, height: 0, borderTop: '4px solid transparent', borderBottom: '4px solid transparent',
                    borderLeft: '6px solid #2a2a2a' },
  tlObsBadge:     { position: 'absolute', top: '-6px', right: '-6px', background: '#7c3aed', color: '#fff',
                    fontSize: '9px', fontWeight: '700', borderRadius: '8px', padding: '1px 4px', minWidth: '14px',
                    textAlign: 'center', lineHeight: '14px' },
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

// Thumbnail: shows first frame of a completed video, or an icon placeholder
function GenThumbnail({ gen, active }) {
  const statusIcon = { COMPLETED: '✓', PROCESSING: '⟳', PENDING: '◷', FAILED: '✕' };

  return (
    <div style={s.tlThumb(active)}>
      {gen.videoUrl ? (
        <video
          style={s.tlThumbVideo}
          src={gen.videoUrl}
          preload="metadata"
          muted
          playsInline
        />
      ) : (
        <div style={s.tlThumbPlaceholder(gen.status)}>
          <span style={{ fontSize: '16px', opacity: 0.6 }}>{statusIcon[gen.status] || '?'}</span>
        </div>
      )}
    </div>
  );
}

// Tooltip showing which observations triggered a version jump
function ObsTooltip({ observations }) {
  const [visible, setVisible] = useState(false);
  if (!observations?.length) return null;

  return (
    <div
      style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      <div style={{ ...s.tlArrowLine }} />
      <div style={{ position: 'absolute', top: '-4px' }}>
        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#7c3aed', cursor: 'pointer' }} />
      </div>
      {visible && (
        <div style={{
          position: 'absolute', top: '16px', left: '50%', transform: 'translateX(-50%)',
          background: '#111', border: '1px solid #333', borderRadius: '8px', padding: '10px',
          width: '220px', zIndex: 10, fontSize: '11px', color: '#aaa', lineHeight: '1.5'
        }}>
          <div style={{ fontWeight: '600', color: '#fff', marginBottom: '6px', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Applied observations
          </div>
          {observations.map(o => (
            <div key={o.id} style={{ marginBottom: '4px' }}>
              <span style={{ color: '#7c3aed', fontFamily: 'monospace', fontSize: '10px' }}>{formatMs(o.timestampMs)} </span>
              {o.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Full timeline component
function VersionTimeline({ allGenerations, currentId, navigate }) {
  if (allGenerations.length <= 1) return null;

  // Sort ascending
  const sorted = [...allGenerations].sort((a, b) => a.generationNumber - b.generationNumber);

  return (
    <div style={s.timeline}>
      <div style={s.timelineTitle}>Version history</div>
      <div style={s.timelineTrack}>
        {sorted.map((gen, idx) => {
          const isActive = gen.id === currentId;
          const isLast   = idx === sorted.length - 1;
          // observations that were applied going INTO this generation (from prev)
          // For gen > 1, the generation itself stores the enhancedPrompt but observations
          // belong to the *previous* generation. We show observations of prev gen as the "reason".
          const prevGen          = idx > 0 ? sorted[idx - 1] : null;
          const appliedObs       = prevGen?.observations || [];

          return (
            <React.Fragment key={gen.id}>
              {idx > 0 && (
                <div style={s.tlArrow}>
                  {appliedObs.length > 0
                    ? <ObsTooltip observations={appliedObs} />
                    : <><div style={s.tlArrowLine} /><div style={s.tlArrowHead} /></>
                  }
                  <div style={s.tlArrowHead} />
                </div>
              )}
              <div
                style={s.tlNode(isActive)}
                onClick={() => navigate(`/editor/${gen.id}`)}
                title={`v${gen.generationNumber} — ${gen.status}`}
              >
                <div style={{ position: 'relative' }}>
                  <GenThumbnail gen={gen} active={isActive} />
                  {gen.observations?.length > 0 && !isLast && (
                    <div style={s.tlObsBadge}>{gen.observations.length}</div>
                  )}
                </div>
                <div style={s.tlLabel(isActive)}>v{gen.generationNumber}</div>
                <div style={s.tlStatus(gen.status)}>
                  {gen.status.charAt(0) + gen.status.slice(1).toLowerCase()}
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function EditorPage() {
  const { generationId } = useParams();
  const navigate = useNavigate();

  const [generation, setGeneration]         = useState(null);
  const [presentation, setPresentation]     = useState(null);
  const [allGenerations, setAllGenerations] = useState([]);
  const [observations, setObservations]     = useState([]);
  const [obsText, setObsText]               = useState('');
  const [obsTime, setObsTime]               = useState('0:00');
  const [loading, setLoading]               = useState(true);
  const [regenerating, setRegenerating]     = useState(false);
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
    if (generation && generation.presentationId) {
      fetchPresentation(generation.presentationId).catch(console.error);
    }
  }, [generation?.presentationId]);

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
      // Refresh allGenerations so timeline obs badge updates
      if (generation?.presentationId) fetchPresentation(generation.presentationId).catch(() => {});
      setObsText('');
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDeleteObservation(id) {
    await api.del(`/observations/${id}`);
    setObservations(prev => prev.filter(o => o.id !== id));
    if (generation?.presentationId) fetchPresentation(generation.presentationId).catch(() => {});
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

  function captureTime() {
    if (videoRef.current) {
      const t = videoRef.current.currentTime;
      const m = Math.floor(t / 60);
      const sec = Math.floor(t % 60).toString().padStart(2, '0');
      setObsTime(`${m}:${sec}`);
    }
  }

  if (loading) return <div style={{ color: '#555', padding: '20px' }}>Loading…</div>;
  if (!generation) return <div style={{ color: '#ef4444', padding: '20px' }}>Generation not found.</div>;

  const isProcessing = generation.status === 'PENDING' || generation.status === 'PROCESSING';
  const isFailed     = generation.status === 'FAILED';

  // Merge live observations into allGenerations for badge accuracy
  const generationsForTimeline = allGenerations.map(g =>
    g.id === generationId ? { ...g, observations } : g
  );

  return (
    <div>
      <div style={s.backLink} onClick={() => navigate('/')}>← Dashboard</div>

      <div style={s.page}>
        {/* ── Left: video + timeline ── */}
        <div style={s.left}>
          {presentation && <div style={s.title}>{presentation.title}</div>}
          <span style={s.genBadge(generation.status)}>
            Generation #{generation.generationNumber} · {generation.status.charAt(0) + generation.status.slice(1).toLowerCase()}
            {isProcessing && ' — checking every 5s…'}
          </span>

          {/* Visual version timeline */}
          <VersionTimeline
            allGenerations={generationsForTimeline}
            currentId={generationId}
            navigate={navigate}
          />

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

          {generation.videoUrl && (
            <a
              href={generation.videoUrl}
              download={`gen-${generation.generationNumber}.mp4`}
              style={{ display: 'inline-block', marginTop: '10px', fontSize: '13px', color: '#7c3aed', textDecoration: 'none' }}
            >
              ↓ Download video
            </a>
          )}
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
