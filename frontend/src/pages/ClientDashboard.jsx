import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, Link } from 'react-router-dom';
import SnakeError from '../components/SnakeError';
import axios from 'axios';

export default function ClientDashboard() {
  const { id } = useParams();
  const [users, setUsers] = useState([]);
  const [clientName, setClientName] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [redirectUri, setRedirectUri] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchClientData();
  }, [id]);

  const fetchClientData = async () => {
    try {
      const [usersRes, clientsRes] = await Promise.all([
        axios.get(`/api/clients/${id}/users`),
        axios.get('/api/clients')
      ]);
      setUsers(usersRes.data);
      const currentClient = clientsRes.data.find((c) => c.client_id === id);
      if (currentClient) {
        setClientName(currentClient.name || '');
        setBaseUrl(currentClient.base_url || '');
        setRedirectUri(currentClient.redirect_uri || '');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load client data.');
    }
  };

  const handleUpdateUrls = async (e) => {
    e.preventDefault();
    setError('');
    setSaveMessage('');
    setSaving(true);
    try {
      const res = await axios.patch(`/api/clients/${id}`, {
        base_url: baseUrl,
        redirect_uri: redirectUri
      });
      setBaseUrl(res.data.base_url);
      setRedirectUri(res.data.redirect_uri);
      setSaveMessage('Application URLs updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update application URLs.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div 
      className="dashboard-fullscreen"
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      <div style={{ marginBottom: '2rem' }}>
        <Link to="/dashboard" className="btn btn-secondary" style={{ width: 'auto', display: 'inline-flex', padding: '0.5rem 1rem', textDecoration: 'none', fontSize: '0.9rem' }}>
          &larr; Back to Dashboard
        </Link>
      </div>

      <h1 className="title" style={{ fontSize: '2.5rem' }}>{clientName ? `${clientName} — Settings & Statistics` : 'App Statistics'}</h1>
      <p className="subtitle" style={{ fontSize: '1.1rem' }}>Client ID: {id}</p>
      
      <SnakeError error={error} />

      {saveMessage && (
        <div style={{ marginTop: '1rem', padding: '0.85rem 1.25rem', background: 'rgba(132, 204, 22, 0.12)', border: '1px solid rgba(132, 204, 22, 0.4)', borderRadius: '8px', color: 'var(--text-accent)' }}>
          {saveMessage}
        </div>
      )}

      <div style={{ marginTop: '2rem', background: 'rgba(0,0,0,0.2)', padding: '2rem', borderRadius: '12px', border: '1px solid rgba(132, 204, 22, 0.1)' }}>
        <h2 style={{ color: 'var(--text-primary)', fontSize: '1.5rem', marginBottom: '1rem' }}>Application URLs</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
          Update your application&apos;s base URL and OAuth redirect URI when moving from localhost to production.
        </p>
        <form onSubmit={handleUpdateUrls} style={{ display: 'grid', gap: '1.25rem', maxWidth: '600px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="base_url" className="label">Base URL</label>
            <input
              id="base_url"
              type="url"
              className="input"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://your-app.com"
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="redirect_uri" className="label">Redirect URI (Callback URL)</label>
            <input
              id="redirect_uri"
              type="url"
              className="input"
              value={redirectUri}
              onChange={(e) => setRedirectUri(e.target.value)}
              placeholder="https://your-app.com/auth/callback"
              required
            />
          </div>
          <div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="btn btn-primary"
              disabled={saving}
              style={{ width: 'auto', padding: '0.75rem 1.5rem' }}
            >
              {saving ? 'Saving...' : 'Save URLs'}
            </motion.button>
          </div>
        </form>
      </div>

      <div style={{ marginTop: '3rem', background: 'rgba(0,0,0,0.2)', padding: '2rem', borderRadius: '12px', border: '1px solid rgba(132, 204, 22, 0.1)' }}>
        <h2 style={{ color: 'var(--text-primary)', fontSize: '1.5rem', marginBottom: '1.5rem' }}>Active Users ({users.length})</h2>
        
        {users.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No active users currently connected to this app.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {users.map((session, index) => (
              <div key={index} style={{ padding: '1.5rem', background: 'rgba(3, 13, 8, 0.6)', borderRadius: '8px', border: '1px solid rgba(132, 204, 22, 0.2)' }}>
                <strong style={{ color: 'var(--text-primary)', fontSize: '1.1rem' }}>{session.user_name}</strong>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-accent)', marginTop: '0.25rem' }}>{session.user_email}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.75rem' }}>
                  Connected: {new Date(session.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
