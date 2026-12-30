import React, { useEffect, useState } from 'react';
import { fetchUsers, updateUserRole } from './api';
import { toast } from 'react-toastify';

function AdminUsers({ currentUserId }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    const result = await fetchUsers();
    if (!result.success) {
      toast.error(result.message || 'Could not load users');
      return;
    }
    setUsers(result.data);
  };

  useEffect(() => {
    loadUsers().finally(() => setLoading(false));
  }, []);

  const changeRole = async (userId, role) => {
    const result = await updateUserRole(userId, role);
    if (!result.success) {
      toast.error(result.message || 'Could not update role');
      return;
    }
    setUsers((current) => current.map((user) => user._id === userId ? result.data.user : user));
    toast.success(result.message);
  };

  if (loading) {
    return (
      <section className="card admin-panel" aria-live="polite">
        <p className="admin-eyebrow">Administration</p>
        <h2>Manage users</h2>
        <p className="admin-muted">Loading user accounts…</p>
      </section>
    );
  }

  return (
    <section className="card admin-panel">
      <header className="admin-panel-header">
        <div>
          <p className="admin-eyebrow">Administration</p>
          <h2>Manage users</h2>
          <p className="admin-muted">Assign access levels to PostIt accounts.</p>
        </div>
        <span className="admin-count">{users.length} {users.length === 1 ? 'account' : 'accounts'}</span>
      </header>

      {users.length === 0 ? (
        <p className="admin-empty">No user accounts found.</p>
      ) : (
        <div className="admin-user-list">
          {users.map((user) => {
            const isCurrentUser = user._id === currentUserId;
            return (
              <div key={user._id} className="admin-user-row">
                <div className="admin-user-identity">
                  <span className="admin-avatar" aria-hidden="true">
                    {user.username?.charAt(0).toUpperCase() || '?'}
                  </span>
                  <div className="admin-user-copy">
                    <strong>{user.username}</strong>
                    <span>{user.email}</span>
                  </div>
                </div>
                <div className="admin-user-access">
                  <select
                    className="admin-role-select"
                    aria-label={`Role for ${user.username}`}
                    value={user.role || 'user'}
                    disabled={isCurrentUser}
                    onChange={(event) => changeRole(user._id, event.target.value)}
                  >
                    <option value="user">User</option>
                    <option value="moderator">Moderator</option>
                    <option value="admin">Admin</option>
                  </select>
                  {isCurrentUser && <span className="admin-self-note">Your account</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default AdminUsers;
