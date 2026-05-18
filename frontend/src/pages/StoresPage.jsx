import React, { useEffect, useState, useCallback } from 'react';
import api from '../utils/api';
import { StarDisplay, StarPicker, Modal, Spinner, EmptyState, SortableTh, Alert } from '../components/common';

function RatingModal({ store, onClose, onRated }) {
  const [rating, setRating] = useState(store.user_rating || 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) { setError('Please select a rating'); return; }
    setLoading(true);
    try {
      await api.post(`/stores/${store.id}/ratings`, { rating });
      onRated();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit rating');
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ marginBottom: 20 }}>
        <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 16 }}>
          {store.user_rating ? 'Update your rating for' : 'Rate'} <strong style={{ color: 'var(--text)' }}>{store.name}</strong>
        </p>
        <StarPicker value={rating} onChange={setRating} />
        {rating > 0 && (
          <p style={{ marginTop: 10, fontSize: 13, color: 'var(--text-muted)' }}>
            You selected: {['', 'Terrible', 'Poor', 'Average', 'Good', 'Excellent'][rating]} ({rating}/5)
          </p>
        )}
      </div>
      {error && <Alert>{error}</Alert>}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading || !rating}>
          {loading ? 'Submitting…' : store.user_rating ? 'Update Rating' : 'Submit Rating'}
        </button>
      </div>
    </form>
  );
}

export default function StoresPage() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [ratingStore, setRatingStore] = useState(null);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, sortBy, sortOrder };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const res = await api.get('/stores', { params });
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
        <h2>Browse Stores</h2>
        <p>Discover and rate stores in our community</p>
      </div>
      <div className="page-body">
        <div className="filters-bar">
          <input name="name" className="form-input" placeholder="Search by name…" value={filters.name} onChange={handleFilterChange} />
          <input name="address" className="form-input" placeholder="Search by address…" value={filters.address} onChange={handleFilterChange} />
        </div>

        {loading ? <Spinner /> : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <SortableTh label="Store Name" field="name" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <SortableTh label="Address" field="address" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <SortableTh label="Overall Rating" field="avg_rating" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <th>Your Rating</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {stores.length === 0 ? (
                  <tr><td colSpan={5}><EmptyState title="No stores found" description="Try adjusting your search filters." /></td></tr>
                ) : stores.map(s => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600 }}>{s.name}</td>
                    <td style={{ color: 'var(--text-muted)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.address || '—'}</td>
                    <td>
                      {s.avg_rating
                        ? <StarDisplay rating={s.avg_rating} />
                        : <span style={{ color: 'var(--text-dim)', fontSize: 13 }}>No ratings yet</span>
                      }
                    </td>
                    <td>
                      {s.user_rating
                        ? <div className="star-row">
                            {[1,2,3,4,5].map(i => (
                              <span key={i} className={`star ${i <= s.user_rating ? 'filled' : ''}`}>★</span>
                            ))}
                            <span style={{ marginLeft: 4, fontSize: 12, color: 'var(--text-muted)' }}>({s.user_rating})</span>
                          </div>
                        : <span style={{ color: 'var(--text-dim)', fontSize: 13 }}>Not rated</span>
                      }
                    </td>
                    <td>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => setRatingStore(s)}
                      >
                        {s.user_rating ? '✏ Modify' : '⭐ Rate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={!!ratingStore}
        onClose={() => setRatingStore(null)}
        title={ratingStore?.user_rating ? 'Update Your Rating' : 'Submit a Rating'}
      >
        {ratingStore && (
          <RatingModal
            store={ratingStore}
            onClose={() => setRatingStore(null)}
            onRated={fetchStores}
          />
        )}
      </Modal>
    </>
  );
}
