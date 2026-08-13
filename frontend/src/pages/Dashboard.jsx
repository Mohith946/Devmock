import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { endpointsApi } from '../api/client';
import EndpointForm from '../components/EndpointForm';
import EndpointList from '../components/EndpointList';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [endpoints, setEndpoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    try {
      setEndpoints(await endpointsApi.list());
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSave(data) {
    const saved = editing
      ? await endpointsApi.update(editing._id, data)
      : await endpointsApi.create(data);

    setEndpoints((prev) =>
      editing ? prev.map((e) => (e._id === saved._id ? saved : e)) : [saved, ...prev]
    );
    setEditing(null);
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this endpoint? The live URL will stop working.')) return;
    try {
      await endpointsApi.remove(id);
      setEndpoints((prev) => prev.filter((e) => e._id !== id));
      if (editing?._id === id) setEditing(null);
    } catch (err) {
      setError(err.message);
    }
  }

  const userInitial = user.email ? user.email.charAt(0).toUpperCase() : 'U';
  const totalHits = endpoints.reduce((acc, curr) => acc + (curr.hitCount || 0), 0);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand-wrapper">
          <div className="brand-logo">⚡</div>
          <h1 className="brand small">
            Dev<span>Mock</span>
          </h1>
        </div>

        <div className="topbar-right">
          <div className="user-chip">
            <div className="avatar">{userInitial}</div>
            <span className="uid-text">{user.email}</span>
          </div>
          <button className="btn ghost" onClick={logout} title="Sign out of account">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Sign out
          </button>
        </div>
      </header>

      <main className="layout">
        <section>
          <EndpointForm
            key={editing?._id || 'new'}
            editing={editing}
            onSave={handleSave}
            onCancel={() => setEditing(null)}
          />
        </section>

        <section>
          <div className="section-head">
            <div className="section-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2">
                <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
                <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
                <line x1="6" y1="6" x2="6.01" y2="6" />
                <line x1="6" y1="18" x2="6.01" y2="18" />
              </svg>
              Active Endpoints
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span className="badge">{endpoints.length} Routes</span>
              <span className="badge" style={{ color: 'var(--emerald)' }}>{totalHits} Total Hits</span>
            </div>
          </div>

          {error && (
            <p className="error" style={{ marginBottom: '16px' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {error}
            </p>
          )}

          {loading ? (
            <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
              <p className="muted">Loading endpoints…</p>
            </div>
          ) : (
            <EndpointList
              endpoints={endpoints}
              userId={user.uid}
              onEdit={setEditing}
              onDelete={handleDelete}
            />
          )}
        </section>
      </main>
    </div>
  );
}
