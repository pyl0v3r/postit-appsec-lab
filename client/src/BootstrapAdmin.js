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
    <section className="card">
      <h2>Set up the first admin</h2>
      <p>Enter the one-time bootstrap token configured on the API server.</p>
      <input
        type="password"
        autoComplete="off"
        placeholder="Admin bootstrap token"
        value={bootstrapToken}
        onChange={(event) => setBootstrapToken(event.target.value)}
      />
      <button className="primary" onClick={setup}>Assign admin role</button>
    </section>
  );
}

export default BootstrapAdmin;
