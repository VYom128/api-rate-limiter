import React, { useState, useEffect } from 'react';
import { getPolicies, createPolicy, updatePolicy, deletePolicy } from '../services/api';
import { Plus, Trash2, Shield, Edit2 } from 'lucide-react';

function Policies() {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const initialFormState = {
    name: 'New Custom API',
    description: 'A custom endpoint rate limited by our platform.',
    route: '/api/custom',
    method: 'ALL',
    algorithm: 'fixed_window',
    limit: 10,
    windowSeconds: 60,
    keyStrategy: 'IP',
    enabled: true
  };
  
  const [formData, setFormData] = useState(initialFormState);

  const fetchPolicies = async () => {
    try {
      const data = await getPolicies();
      setPolicies(data);
    } catch (error) {
      console.error('Failed to load policies', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicies();
  }, []);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const openCreateForm = () => {
    setFormData(initialFormState);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = (policy) => {
    setFormData({
      name: policy.name,
      description: policy.description,
      route: policy.route,
      method: policy.method,
      algorithm: policy.algorithm,
      limit: policy.limit,
      windowSeconds: policy.windowSeconds,
      keyStrategy: policy.keyStrategy,
      enabled: policy.enabled
    });
    setEditingId(policy._id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        limit: Number(formData.limit),
        windowSeconds: Number(formData.windowSeconds)
      };

      if (editingId) {
        await updatePolicy(editingId, payload);
      } else {
        await createPolicy(payload);
      }
      
      setShowForm(false);
      setEditingId(null);
      fetchPolicies();
    } catch (error) {
      alert(`Failed to ${editingId ? 'update' : 'create'} policy: ` + (error.response?.data?.error || error.message));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this policy?')) {
      try {
        await deletePolicy(id);
        fetchPolicies();
      } catch (error) {
        alert('Failed to delete policy');
      }
    }
  };

  if (loading) return <div>Loading policies...</div>;

  return (
    <div>
      <div className="flex-between mb-8">
        <div>
          <h1 className="heading-lg m-0">Rate Limit Policies</h1>
          <a href="/admin" className="text-secondary" style={{ fontSize: '0.9rem', marginTop: '0.5rem', display: 'inline-block', textDecoration: 'none' }}>&larr; Back to Dashboard</a>
        </div>
        <button className="btn-primary flex-center gap-2" onClick={openCreateForm}>
          <Plus size={18} />
          New Policy
        </button>
      </div>

      {showForm && (
        <div className="glass-panel mb-8 animate-pulse" style={{ animation: 'none' }}>
          <h2 className="mb-4">{editingId ? 'Edit Policy' : 'Create New Policy'}</h2>
          <form onSubmit={handleSubmit} className="grid grid-2">
            <div>
              <label className="block text-secondary mb-2">Display Name</label>
              <input name="name" value={formData.name} onChange={handleChange} placeholder="e.g., File Upload API" required />
            </div>
            <div>
              <label className="block text-secondary mb-2">Route Pattern</label>
              <input name="route" value={formData.route} onChange={handleChange} placeholder="/api/*" required />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label className="block text-secondary mb-2">Description</label>
              <input name="description" value={formData.description} onChange={handleChange} placeholder="Short description for the landing page..." required />
            </div>
            <div>
              <label className="block text-secondary mb-2">Method</label>
              <select name="method" value={formData.method} onChange={handleChange}>
                <option value="ALL">ALL</option>
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>
            <div>
              <label className="block text-secondary mb-2">Algorithm</label>
              <select name="algorithm" value={formData.algorithm} onChange={handleChange}>
                <option value="fixed_window">Fixed Window</option>
                <option value="sliding_window">Sliding Window</option>
                <option value="token_bucket">Token Bucket</option>
                <option value="leaky_bucket">Leaky Bucket</option>
              </select>
            </div>
            <div>
              <label className="block text-secondary mb-2">Request Limit</label>
              <input type="number" name="limit" value={formData.limit} onChange={handleChange} min="1" required />
            </div>
            <div>
              <label className="block text-secondary mb-2">Window (Seconds)</label>
              <input type="number" name="windowSeconds" value={formData.windowSeconds} onChange={handleChange} min="1" required />
            </div>
            <div>
              <label className="block text-secondary mb-2">Key Strategy</label>
              <select name="keyStrategy" value={formData.keyStrategy} onChange={handleChange}>
                <option value="IP">IP Address</option>
                <option value="API_KEY">API Key</option>
                <option value="USER_ID">User ID</option>
              </select>
            </div>
            <div className="flex-between" style={{ gridColumn: '1 / -1' }}>
              <label className="flex-center gap-2 cursor-pointer">
                <input type="checkbox" name="enabled" checked={formData.enabled} onChange={handleChange} style={{ width: 'auto' }} />
                <span>Enabled</span>
              </label>
              <div className="flex-center gap-4">
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn-primary">{editingId ? 'Save Changes' : 'Create Policy'}</button>
              </div>
            </div>
          </form>
        </div>
      )}

      <div className="grid">
        {policies.length === 0 ? (
          <div className="glass-panel text-center py-8">
            <Shield size={48} className="text-secondary mb-4 mx-auto" opacity={0.5} />
            <p className="text-secondary">No policies configured yet.</p>
          </div>
        ) : (
          policies.map(policy => (
            <div key={policy._id} className="glass-panel flex-between" style={{ borderLeft: policy.enabled ? '4px solid var(--success)' : '4px solid var(--text-secondary)' }}>
              <div>
                <div className="flex-center gap-4 mb-2">
                  <span className="badge badge-info">{policy.method}</span>
                  <span className="font-heading" style={{ fontSize: '1.25rem', fontWeight: '600' }}>{policy.name}</span>
                  <span className="text-secondary text-sm">({policy.route})</span>
                  {!policy.enabled && <span className="badge badge-danger">Disabled</span>}
                </div>
                <div className="flex-center gap-4 text-secondary text-sm">
                  <span><strong className="text-primary">{policy.limit}</strong> reqs / <strong className="text-primary">{policy.windowSeconds}</strong>s</span>
                  <span>&bull;</span>
                  <span style={{ textTransform: 'capitalize' }}>{policy.algorithm.replace('_', ' ')}</span>
                  <span>&bull;</span>
                  <span>By {policy.keyStrategy}</span>
                </div>
              </div>
              <div className="flex-center gap-2">
                <button className="btn-secondary" onClick={() => openEditForm(policy)} style={{ padding: '0.5rem' }}>
                  <Edit2 size={18} />
                </button>
                <button className="btn-danger" onClick={() => handleDelete(policy._id)} style={{ padding: '0.5rem' }}>
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Policies;
