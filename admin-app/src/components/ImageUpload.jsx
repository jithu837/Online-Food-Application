import { useState } from 'react';

export default function ImageUpload({ value, onChange, upload, label = 'Image', onPendingChange }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setPending(true);
    onPendingChange?.(true);
    setError('');
    try {
      const result = await upload(file);
      onChange(result.url);
    } catch (uploadError) {
      setError(uploadError.message || 'Image upload failed.');
    } finally {
      setPending(false);
      onPendingChange?.(false);
      event.target.value = '';
    }
  }

  return (
    <div className="image-upload">
      <label className="form-label">
        {label}
        <input type="file" accept="image/*" onChange={handleFile} disabled={pending} />
      </label>
      {pending && <span className="field-hint">Uploading image…</span>}
      {error && <span className="field-error" role="alert">{error}</span>}
      {value && <img className="image-preview" src={value} alt={`${label} preview`} />}
    </div>
  );
}
