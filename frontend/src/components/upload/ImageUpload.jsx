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
  preview: { width: '100%', maxHeight: '200px', objectFit: 'contain', borderRadius: '6px', marginTop: '12px' },
  clearBtn: {
    marginTop: '8px', fontSize: '12px', color: '#888', background: 'none',
    border: 'none', cursor: 'pointer', textDecoration: 'underline'
  },
  uploading: { fontSize: '13px', color: '#7c3aed', marginTop: '8px' }
};

export default function ImageUpload({ onUploaded, onClear }) {
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef();

  async function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const result = await api.postForm('/upload/image', form);
      onUploaded(result);
    } catch (err) {
      alert('Error subiendo imagen: ' + err.message);
    } finally {
      setUploading(false);
    }
  }

  function clear() {
    setPreview(null);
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
        <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => handleFile(e.target.files[0])} />
        {preview
          ? <img src={preview} style={styles.preview} alt="preview" />
          : <><div>Arrastra una imagen aquí</div><div style={styles.hint}>o haz clic para seleccionar</div></>
        }
        {uploading && <div style={styles.uploading}>Subiendo...</div>}
      </div>
      {preview && <button style={styles.clearBtn} onClick={clear}>Quitar imagen</button>}
    </div>
  );
}
