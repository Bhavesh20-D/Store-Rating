import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { Spinner } from '../components/common';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(r => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const cards = [
    { label: 'Total Users', value: stats?.totalUsers ?? 0, color: 'var(--accent)', icon: '👥', sub: 'Registered members' },
    { label: 'Total Stores', value: stats?.totalStores ?? 0, color: 'var(--gold)', icon: '🏪', sub: 'Listed on platform' },
    { label: 'Total Ratings', value: stats?.totalRatings ?? 0, color: 'var(--success)', icon: '⭐', sub: 'Submitted reviews' },
  ];

  return (
    <>
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>Platform overview and key metrics</p>
      </div>
      <div className="page-body">
        <div className="stats-grid">
          {cards.map((c) => (
            <div key={c.label} className="stat-card">
              <div className="stat-icon" style={{ background: `${c.color}18`, fontSize: 20 }}>{c.icon}</div>
              <div className="stat-value">{c.value.toLocaleString()}</div>
              <div className="stat-label">{c.label}</div>
              <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 4 }}>{c.sub}</div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Quick Actions</span>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <a href="/admin/users" className="btn btn-secondary">Manage Users</a>
            <a href="/admin/stores" className="btn btn-secondary">Manage Stores</a>
          </div>
        </div>
      </div>
    </>
  );
}
