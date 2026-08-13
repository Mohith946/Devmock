import { useState } from 'react';

const SAMPLE = `{
  "users": [
    { "id": 1, "name": "Ada Lovelace", "role": "admin" },
    { "id": 2, "name": "Alan Turing", "role": "member" }
  ],
  "total": 2
}`;

export default function EndpointForm({ editing, onSave, onCancel }) {
  const [endpointPath, setEndpointPath] = useState(editing?.endpointPath || '/api/users');
  const [statusCode, setStatusCode] = useState(editing?.statusCode || 200);
  const [jsonPayload, setJsonPayload] = useState(
    editing ? JSON.stringify(editing.jsonPayload, null, 2) : SAMPLE
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function prettify() {
    try {
      setJsonPayload(JSON.stringify(JSON.parse(jsonPayload), null, 2));
      setError('');
    } catch (err) {
      setError(`Invalid JSON — ${err.message}`);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    try {
      JSON.parse(jsonPayload);
    } catch (err) {
      setError(`Invalid JSON — ${err.message}`);
      return;
    }

    setSaving(true);
    try {
      await onSave({ endpointPath, jsonPayload, statusCode });
      if (!editing) setJsonPayload(SAMPLE);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card stack" onSubmit={handleSubmit}>
      <div className="section-head" style={{ marginBottom: '4px' }}>
        <h2 className="section-title">
          {editing ? (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--amber)" strokeWidth="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              Edit Mock Endpoint
            </>
          ) : (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="16" />
                <line x1="12" y1="12" x2="16" y2="12" />
              </svg>
              Create New Mock
            </>
          )}
        </h2>
        {editing && (
          <button type="button" className="linkish" onClick={onCancel} style={{ fontSize: '0.84rem' }}>
            Cancel Edit
          </button>
        )}
      </div>

      <div className="row">
        <label className="grow">
          Route Path
          <input
            value={endpointPath}
            onChange={(e) => setEndpointPath(e.target.value)}
            placeholder="/api/v1/resource"
            required
          />
        </label>
        <label className="narrow">
          HTTP Status
          <input
            type="number"
            min="100"
            max="599"
            value={statusCode}
            onChange={(e) => setStatusCode(e.target.value)}
          />
        </label>
      </div>

      <label>
        <span className="label-row">
          <span>Response JSON Payload</span>
          <button type="button" className="linkish" onClick={prettify} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
            Auto-Format
          </button>
        </span>
        <textarea
          className="code"
          rows={12}
          spellCheck="false"
          value={jsonPayload}
          onChange={(e) => setJsonPayload(e.target.value)}
          placeholder={`{\n  "key": "value"\n}`}
          required
        />
      </label>

      {error && (
        <p className="error">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </p>
      )}

      <button className="btn primary" type="submit" disabled={saving} style={{ width: '100%', padding: '12px' }}>
        {saving ? (
          'Saving endpoint…'
        ) : editing ? (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
            Save Changes
          </>
        ) : (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Publish Mock Endpoint
          </>
        )}
      </button>
    </form>
  );
}
