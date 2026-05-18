import React, { useEffect, useState, useCallback } from 'react';
import api from '../utils/api';
import { StarDisplay, Modal, Spinner, EmptyState, SortableTh, Alert } from '../components/common';

function CreateStoreModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', email: '', address: '', owner_id: '' });
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [loading, setLoading] = useState(false);
  const [owners, setOwners] = useState([]);

  useEffect(() => {
    api.get('/admin/store-owners').then(r => setOwners(r.data));
  }, []);

  const handleChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setErrors({ ...errors, [e.target.name]: '' }); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGlobalError('');
    setLoading(true);
    try {
      await api.post('/admin/stores', form);
      onCreated();
      onClose();
    } catch (err) {
      if (err.response?.data?.errors) {
        const fe = {};
        err.response.data.errors.forEach(({ path, msg }) => { fe[path] = msg; });
        setErrors(fe);
      } else {
        setGlobalError(err.response?.data?.message || 'Failed to create store');
      }
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit}>
      {globalError && <Alert>{globalError}</Alert>}
      {[
        ['name', 'text', 'Store name (20–60 chars)', 'Store Name'],
        ['email', 'email', 'store@example.com', 'Email'],
        ['address', 'text', 'Store address (max 400 chars)', 'Address'],
      ].map(([name, type, placeholder, label]) => (
        <div className="form-group" key={name}>
          <label className="form-label">{label}</label>
          <input type={type} name={name} className={`form-input ${errors[name] ? 'error' : ''}`}
            placeholder={placeholder} value={form[name]} onChange={handleChange} />
          {errors[name] && <div className="form-error">⚠ {errors[name]}</div>}
        </div>
      ))}
      <div className="form-group">
        <label className="form-label">Store Owner (optional)</label>
        <select name="owner_id" className="form-input" value={form.owner_id} onChange={handleChange}>
          <option value="">— No owner assigned —</option>
          {owners.map(o => <option key={o.id} value={o.id}>{o.name} ({o.email})</option>)}
        </select>
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Creating…' : 'Create Store'}</button>
      </div>
    </form>
  );
}

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [showCreate, setShowCreate] = useState(false);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, sortBy, sortOrder };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const res = await api.get('/admin/stores', { params });
      setStores(res.data);
    } finally { setLoading(false); }
  }, [filters, sortBy, sortOrder]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  const handleSort = (field) => {
    if (sortBy === field) setSortOrder(o => o === 'ASC' ? 'DESC' : 'ASC');
    else { setSortBy(field); setSortOrder('ASC'); }
  };

  const handleFilterChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <>
      <div className="page-header">
        <h2>Stores</h2>
        <p>Manage all registered stores</p>
      </div>
      <div className="page-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div className="filters-bar" style={{ margin: 0 }}>
            {[['name', 'Filter by name…'], ['email', 'Filter by email…'], ['address', 'Filter by address…']].map(([name, placeholder]) => (
              <input key={name} name={name} className="form-input" placeholder={placeholder}
                value={filters[name]} onChange={handleFilterChange} />
            ))}
          </div>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ Add Store</button>
        </div>

        {loading ? <Spinner /> : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <SortableTh label="Name" field="name" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <SortableTh label="Email" field="email" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <SortableTh label="Address" field="address" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <SortableTh label="Rating" field="avg_rating" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <th>Reviews</th>
                </tr>
              </thead>
              <tbody>
                {stores.length === 0 ? (
                  <tr><td colSpan={5}><EmptyState title="No stores found" /></td></tr>
                ) : stores.map(s => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 500 }}>{s.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{s.email}</td>
                    <td style={{ color: 'var(--text-muted)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.address || '—'}</td>
                    <td>{s.avg_rating ? <StarDisplay rating={s.avg_rating} /> : <span style={{ color: 'var(--text-dim)', fontSize: 13 }}>No ratings</span>}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{s.rating_count} review{s.rating_count !== 1 ? 's' : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Add New Store">
        <CreateStoreModal onClose={() => setShowCreate(false)} onCreated={fetchStores} />
      </Modal>
    </>
  );
}
