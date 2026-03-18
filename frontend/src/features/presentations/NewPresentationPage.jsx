import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const s = {
  page:     { maxWidth: '680px' },
  title:    { fontSize: '22px', fontWeight: '700', color: '#fff', marginBottom: '4px' },
  sub:      { fontSize: '13px', color: '#555', marginBottom: '28px' },
  card:     { background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '10px', padding: '24px', marginBottom: '16px' },
  label:    { fontSize: '11px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px', display: 'block' },
  input:    { background: '#0f0f0f', border: '1px solid #333', color: '#e0e0e0', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', width: '100%', boxSizing: 'border-box', marginBottom: '20px' },
  textarea: { background: '#0f0f0f', border: '1px solid #333', color: '#e0e0e0', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', width: '100%', boxSizing: 'border-box', minHeight: '120px', resize: 'vertical', fontFamily: 'inherit', marginBottom: '20px' },
  select:   { background: '#0f0f0f', border: '1px solid #333', color: '#e0e0e0', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', width: '100%', boxSizing: 'border-box', marginBottom: '20px', cursor: 'pointer' },
  row:      { display: 'flex', gap: '12px' },
  actions:  { display: 'flex', gap: '12px', alignItems: 'center' },
  submit:   { padding: '11px 28px', background: '#7c3aed', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
  cancel:   { padding: '11px 20px', background: 'transparent', color: '#666', border: '1px solid #333', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' },
  error:    { color: '#ef4444', fontSize: '13px' },

  // Mode toggle
  tabs:     { display: 'flex', gap: '4px', marginBottom: '20px', background: '#111', padding: '4px', borderRadius: '8px', width: 'fit-content' },
  tab:      (active) => ({ padding: '7px 18px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '500', background: active ? '#7c3aed' : 'transparent', color: active ? '#fff' : '#666', transition: 'all 0.15s' }),

  // Image drop zone
  dropZone: (over) => ({
    border: `2px dashed ${over ? '#7c3aed' : '#333'}`, borderRadius: '10px', padding: '36px 20px',
    textAlign: 'center', cursor: 'pointer', transition: 'border-color 0.15s, background 0.15s',
    background: over ? '#1a1030' : '#0f0f0f', marginBottom: '20px'
  }),
  dropText:   { fontSize: '14px', color: '#555', marginBottom: '4px' },
  dropSub:    { fontSize: '12px', color: '#333' },
  preview:    { width: '100%', maxHeight: '280px', objectFit: 'contain', borderRadius: '8px', marginBottom: '20px', border: '1px solid #2a2a2a' },
  clearImg:   { fontSize: '12px', color: '#666', background: 'transparent', border: 'none', cursor: 'pointer', marginBottom: '20px', display: 'block' }
};

export default function NewPresentationPage() {
  const [mode, setMode]                 = useState('text');  // 'text' | 'image'
  const [basePrompt, setBasePrompt]     = useState('');
  const [model, setModel]               = useState('veo-2.0-generate-001');
  const [durationSeconds, setDuration]  = useState(5);
  const [imageFile, setImageFile]       = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [dragging, setDragging]         = useState(false);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState('');
  const fileInputRef = useRef(null);
  const navigate     = useNavigate();

  function handleFileSelect(file) {
    if (!file || !file.type.startsWith('image/')) { setError('Please select an image file.'); return; }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError('');
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    handleFileSelect(e.dataTransfer.files[0]);
  }

  function clearImage() {
    setImageFile(null);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (mode === 'image' && !imageFile) { setError('Please select an image.'); return; }

    setLoading(true);
    try {
      // Always use multipart/form-data so the image can be included
      const formData = new FormData();
      formData.append('basePrompt', basePrompt);
      formData.append('model', model);
      formData.append('durationSeconds', String(durationSeconds));
      if (imageFile) formData.append('file', imageFile);

      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res  = await fetch('/api/presentations', { method: 'POST', headers, body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create presentation');

      navigate(`/editor/${data.generation.id}`);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <div style={s.page}>
      <h1 style={s.title}>New Presentation</h1>
      <p style={s.sub}>Generate a video from a text prompt or animate an image with Veo.</p>

      <form onSubmit={handleSubmit}>
        <div style={s.card}>
          {/* Mode toggle */}
          <div style={s.tabs}>
            <button type="button" style={s.tab(mode === 'text')}  onClick={() => setMode('text')}>Text to Video</button>
            <button type="button" style={s.tab(mode === 'image')} onClick={() => setMode('image')}>Image to Video</button>
          </div>

          {/* IMAGE mode: drop zone */}
          {mode === 'image' && (
            <>
              {imagePreview ? (
                <>
                  <img src={imagePreview} alt="Preview" style={s.preview} />
                  <button type="button" style={s.clearImg} onClick={clearImage}>✕ Remove image</button>
                </>
              ) : (
                <div
                  style={s.dropZone(dragging)}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={e => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDrop}
                >
                  <div style={s.dropText}>Drop an image here or click to browse</div>
                  <div style={s.dropSub}>JPG, PNG, WebP — max 50MB</div>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={e => handleFileSelect(e.target.files[0])}
              />
            </>
          )}

          {/* Prompt — required for text, optional for image */}
          <label style={s.label}>
            {mode === 'image' ? 'Animation Prompt (optional)' : 'Video Prompt'}
          </label>
          <textarea
            style={s.textarea}
            value={basePrompt}
            onChange={e => setBasePrompt(e.target.value)}
            placeholder={mode === 'image'
              ? 'Describe how you want the image to move. E.g.: "Gentle camera pull-back, leaves rustling in the wind…"'
              : 'Describe the video in detail. E.g.: "A futuristic city at dusk with flying cars, cinematic lighting…"'
            }
            required={mode === 'text'}
          />

          <div style={s.row}>
            <div style={{ flex: 1 }}>
              <label style={s.label}>Model</label>
              <select style={s.select} value={model} onChange={e => setModel(e.target.value)}>
                <option value="veo-2.0-generate-001">Veo 2 — High quality</option>
                <option value="veo-3.0-generate-preview">Veo 3 Preview — Next gen</option>
              </select>
            </div>
            <div style={{ width: '140px' }}>
              <label style={s.label}>Duration (s)</label>
              <select style={s.select} value={durationSeconds} onChange={e => setDuration(e.target.value)}>
                <option value={5}>5 seconds</option>
                <option value={8}>8 seconds</option>
              </select>
            </div>
          </div>
        </div>

        <div style={s.actions}>
          <button type="submit" style={s.submit} disabled={loading}>
            {loading ? 'Submitting…' : mode === 'image' ? 'Animate Image' : 'Generate Video'}
          </button>
          <button type="button" style={s.cancel} onClick={() => navigate('/')}>Cancel</button>
          {error && <span style={s.error}>{error}</span>}
        </div>
      </form>
    </div>
  );
}
