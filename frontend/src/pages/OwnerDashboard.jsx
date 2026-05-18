import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { StarDisplay, Spinner, EmptyState } from '../components/common';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/stores/owner/dashboard')
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  if (!data?.storeId) {
    return (
      <>
        <div className="page-header">
          <h2>My Store Dashboard</h2>
          <p>View your store ratings and customer feedback</p>
        </div>
        <div className="page-body">
          <div className="card">
            <EmptyState
              title="No store assigned"
              description="You haven't been assigned a store yet. Please contact an administrator."
            />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="page-header">
        <h2>{data.storeName}</h2>
        <p>Your store performance and customer ratings</p>
      </div>
      <div className="page-body">
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(251,191,36,0.12)', fontSize: 20 }}>⭐</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6 }}>
              <div className="stat-value">{data.avgRating ? parseFloat(data.avgRating).toFixed(1) : '—'}</div>
              <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>/ 5.0</span>
            </div>
            <div className="stat-label">Average Rating</div>
            {data.avgRating && <StarDisplay rating={data.avgRating} />}
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(108,99,255,0.12)', fontSize: 20 }}>👥</div>
            <div className="stat-value">{data.ratingCount ?? 0}</div>
            <div className="stat-label">Total Reviews</div>
            <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 4 }}>from your customers</div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Customer Ratings</span>
          </div>
          {data.raters.length === 0 ? (
            <EmptyState title="No ratings yet" description="Be patient — customers will leave reviews soon!" />
          ) : (
            <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
              <table>
                <thead>
                  <tr>
                    <th>Customer Name</th>
                    <th>Email</th>
                    <th>Rating</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {data.raters.map(r => (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 500 }}>{r.name}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{r.email}</td>
                      <td><StarDisplay rating={r.rating} /></td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                        {new Date(r.updated_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
