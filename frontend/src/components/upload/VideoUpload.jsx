import React, { useRef, useState } from 'react';
import { api } from '../../api/client';

const styles = {
  zone: (dragging) => ({
    border: `2px dashed ${dragging ? '#7c3aed' : '#333'}`,
    borderRadius: '8px',
    padding: '32px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'border-color 0.15s',
    background: dragging ? '#1e1a2e' : '#1a1a1a'
  }),
  hint: { fontSize: '13px', color: '#666', marginTop: '6px' },
  filename: { fontSize: '13px', color: '#a78bfa', marginTop: '8px' },
  clearBtn: {
    marginTop: '8px', fontSize: '12px', color: '#888', background: 'none',
    border: 'none', cursor: 'pointer', textDecoration: 'underline'
  },
  uploading: { fontSize: '13px', color: '#7c3aed', marginTop: '8px' }
};

export default function VideoUpload({ onUploaded, onClear }) {
  const [dragging, setDragging] = useState(false);
  const [filename, setFilename] = useState(null);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef();

  async function handleFile(file) {
    if (!file || !file.type.startsWith('video/')) return;
    setFilename(file.name);
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const result = await api.postForm('/upload/video', form);
      onUploaded(result);
    } catch (err) {
      alert('Error subiendo video: ' + err.message);
    } finally {
      setUploading(false);
    }
  }

  function clear() {
    setFilename(null);
    onClear?.();
  }

  return (
    <div>
      <div
        style={styles.zone(dragging)}
        onClick={() => inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); }}
      >
        <input ref={inputRef} type="file" accept="video/*" style={{ display: 'none' }} onChange={e => handleFile(e.target.files[0])} />
        {filename
          ? <div style={styles.filename}>📹 {filename}</div>
          : <><div>Arrastra un video aquí</div><div style={styles.hint}>o haz clic para seleccionar</div></>
        }
        {uploading && <div style={styles.uploading}>Subiendo...</div>}
      </div>
      {filename && <button style={styles.clearBtn} onClick={clear}>Quitar video</button>}
    </div>
  );
}
