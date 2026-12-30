import React, { useState } from 'react';
import { bootstrapAdmin } from './api';
import { toast } from 'react-toastify';

function BootstrapAdmin({ onAdminCreated }) {
  const [bootstrapToken, setBootstrapToken] = useState('');

  const setup = async () => {
    const result = await bootstrapAdmin(bootstrapToken);
    if (!result.success) {
      toast.error(result.message || 'Admin setup failed');
      return;
    }
    setBootstrapToken('');
    toast.success('Admin role assigned.');
    await onAdminCreated();
  };

  return (
    <section className="card admin-panel admin-bootstrap-panel">
      <p className="admin-eyebrow">Administration</p>
      <h2>Set up the first admin</h2>
      <p className="admin-muted admin-bootstrap-copy">
        Enter the one-time token configured on the API server to grant this account admin access.
      </p>
      <label className="admin-field-label" htmlFor="admin-bootstrap-token">Bootstrap token</label>
      <input
        id="admin-bootstrap-token"
        className="admin-token-input"
        type="password"
        autoComplete="off"
        placeholder="Enter bootstrap token"
        value={bootstrapToken}
        onChange={(event) => setBootstrapToken(event.target.value)}
      />
      <button className="primary admin-submit" onClick={setup} disabled={!bootstrapToken.trim()}>
        Assign admin role
      </button>
    </section>
  );
}

export default BootstrapAdmin;
