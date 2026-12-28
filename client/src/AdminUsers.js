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

  if (loading) return <p>Loading users…</p>;

  return (
    <section className="card">
      <h2>Manage users</h2>
      {users.map((user) => (
        <div key={user._id} className="actions">
          <span>{user.username} ({user.email})</span>
          <select
            aria-label={`Role for ${user.username}`}
            value={user.role || 'user'}
            disabled={user._id === currentUserId}
            onChange={(event) => changeRole(user._id, event.target.value)}
          >
            <option value="user">User</option>
            <option value="moderator">Moderator</option>
            <option value="admin">Admin</option>
          </select>
          {user._id === currentUserId && <small>Your own role cannot be changed here.</small>}
        </div>
      ))}
    </section>
  );
}

export default AdminUsers;
