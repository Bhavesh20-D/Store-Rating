import React, { useState } from 'react';

// Star Rating Display
export const StarDisplay = ({ rating, max = 5 }) => {
  const r = parseFloat(rating) || 0;
  return (
    <div className="star-row">
      {Array.from({ length: max }).map((_, i) => (
        <span key={i} className={`star ${i < Math.round(r) ? 'filled' : ''}`}>★</span>
      ))}
      {rating != null && (
        <span style={{ marginLeft: 6, fontSize: 13, color: 'var(--text-muted)' }}>
          {parseFloat(rating).toFixed(1)}
        </span>
      )}
    </div>
  );
};

// Interactive Star Picker
export const StarPicker = ({ value, onChange }) => {
  const [hover, setHover] = useState(0);
  return (
    <div className="star-row">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`star interactive ${star <= (hover || value) ? 'filled' : ''}`}
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          style={{ fontSize: 26 }}
        >★</span>
      ))}
    </div>
  );
};

// Badge
export const RoleBadge = ({ role }) => (
  <span className={`badge badge-${role}`}>
    {role === 'store_owner' ? 'Store Owner' : role === 'admin' ? 'Admin' : 'User'}
  </span>
);

// Modal
export const Modal = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{title}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
};

// Sort indicator
export const SortIcon = ({ field, sortBy, sortOrder }) =>
  sortBy === field ? (
    <span className="sort-icon">{sortOrder === 'ASC' ? '↑' : '↓'}</span>
  ) : null;

// Loading spinner
export const Spinner = () => (
  <div className="loading"><div className="spinner" /></div>
);

// Alert
export const Alert = ({ type = 'error', children }) => (
  <div className={`alert alert-${type}`}>{children}</div>
);

// Sortable table header
export const SortableTh = ({ label, field, sortBy, sortOrder, onSort }) => (
  <th className="sortable" onClick={() => onSort(field)}>
    {label} <SortIcon field={field} sortBy={sortBy} sortOrder={sortOrder} />
  </th>
);

// Empty state
export const EmptyState = ({ title = 'No data found', description = 'Nothing to display yet.' }) => (
  <div className="empty-state">
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" /><line x1="8" y1="12" x2="16" y2="12" />
    </svg>
    <h3>{title}</h3>
    <p>{description}</p>
  </div>
);
