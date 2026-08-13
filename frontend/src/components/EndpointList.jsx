import { useState } from 'react';
import { API_URL } from '../api/client';

export default function EndpointList({ endpoints, userId, onEdit, onDelete }) {
  if (!endpoints.length) {
    return (
      <div className="card empty-card">
        <div className="empty-icon">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
          </svg>
        </div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>No mock endpoints created yet</h3>
        <p className="muted small" style={{ maxWidth: '340px' }}>
          Create your first endpoint using the form on the left to generate a live, instant API URL ready for integration.
        </p>
      </div>
    );
  }

  return (
    <div className="stack">
      {endpoints.map((endpoint) => (
        <EndpointCard
          key={endpoint._id}
          endpoint={endpoint}
          userId={userId}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

function EndpointCard({ endpoint, userId, onEdit, onDelete }) {
  const [copied, setCopied] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [testing, setTesting] = useState(false);

  const liveUrl = `${API_URL}/mock/${userId}${endpoint.endpointPath}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(liveUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  async function test() {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch(liveUrl);
      const body = await res.json();
      setTestResult({ status: res.status, body: JSON.stringify(body, null, 2) });
    } catch (err) {
      setTestResult({ status: 'error', body: err.message });
    } finally {
      setTesting(false);
    }
  }

  const statusCodeChar = String(endpoint.statusCode).charAt(0);

  return (
    <article className="card endpoint-card">
      <div className="endpoint-head">
        <div className="endpoint-path-wrap">
          <span className="method-tag">GET</span>
          <code className="path-code">{endpoint.endpointPath}</code>
        </div>
        <div className="endpoint-meta">
          <span className={`status-badge s${statusCodeChar}`}>
            {endpoint.statusCode}
          </span>
          <span className="hit-counter">{endpoint.hitCount || 0} hits</span>
        </div>
      </div>

      <div className="url-row">
        <code className="url">{liveUrl}</code>
        <button className="btn tiny" onClick={copy} title="Copy Live API URL">
          {copied ? (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--emerald)" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              Copy
            </>
          )}
        </button>
      </div>

      <div className="actions-row">
        <button className="btn tiny" onClick={test} disabled={testing}>
          {testing ? (
            'Testing…'
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Test API
            </>
          )}
        </button>
        <a className="btn tiny" href={liveUrl} target="_blank" rel="noreferrer">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
          Open
        </a>
        <button className="btn tiny" onClick={() => onEdit(endpoint)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
          Edit
        </button>
        <button className="btn tiny danger" onClick={() => onDelete(endpoint._id)} style={{ marginLeft: 'auto' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
          Delete
        </button>
      </div>

      {testResult && (
        <div className="test-result">
          <div className="test-header">
            <span className="muted small" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="badge" style={{ background: testResult.status === 200 ? 'var(--emerald-bg)' : 'var(--amber-bg)', color: testResult.status === 200 ? 'var(--emerald)' : 'var(--amber)' }}>
                HTTP {testResult.status}
              </span>
              Live Endpoint Response
            </span>
            <button className="linkish" onClick={() => setTestResult(null)} style={{ fontSize: '0.78rem' }}>
              Close preview
            </button>
          </div>
          <pre className="code">{testResult.body}</pre>
        </div>
      )}
    </article>
  );
}
