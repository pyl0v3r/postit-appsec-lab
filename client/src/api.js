import { handleAuthFailure } from './utils/handleAuthFailure';

const API_BASE = 'http://localhost:5000/api';
async function readResponse(res) {
  const data = await res.json();
  handleAuthFailure(res, data);
  return data;
}

export async function fetchPosts() {
  const res = await fetch(`${API_BASE}/posts`, { credentials: 'include' });
  return readResponse(res);
}

export async function createPost(data) {
  const res = await fetch(`${API_BASE}/posts`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  });
  const postRes = await readResponse(res);
  if (res.status === 201) {
    return { success: true, message: postRes.message || 'Post added successfully' };
  } else {
    return { success: false, message: postRes.message };
  }
}

export async function updatePost(postId, data) {
  const res = await fetch(`${API_BASE}/posts/${postId}`, {
    method: 'PUT',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  });
  const postRes = await readResponse(res);
  if (res.status === 200) {
    return { success: true, message: postRes.message || 'Post updated successfully' };
  } else {
    return { success: false, message: postRes.message };
  }
}

export async function deletePost(postId) {
  const res = await fetch(`${API_BASE}/posts/${postId}`, {
    method: 'DELETE',
    credentials: 'include'
  });
  const postRes = await readResponse(res);
  if (res.status === 200) {
    return { success: true, message: postRes.message || 'Post deleted successfully' };
  } else {
    return { success: false, message: postRes.message };
  }
}

export async function createComment(postId, content) {
  const res = await fetch(`${API_BASE}/${postId}/comments`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ content })
  });
  const commentRes = await readResponse(res);
  if (res.status === 201) {
    return { success: true, message: commentRes.message || 'Comment added successfully' };
  } else {
    return { success: false, message: commentRes.message };
  }
}

export async function deleteComment(commentId) {
  const res = await fetch(`${API_BASE}/comments/${commentId}`, {
    method: 'DELETE',
    credentials: 'include'
  });
  const commentRes = await readResponse(res);
  if (res.status === 200) {
    return { success: true, message: commentRes.message || 'Comment deleted successfully' };
  } else {
    return { success: false, message: commentRes.message };
  }
}

export async function logout() {
  const res = await fetch(`${API_BASE}/auth/logout`, {
    method: 'POST',
    credentials: 'include'
  });
  return readResponse(res);
}

export async function fetchUsers() {
  const res = await fetch(`${API_BASE}/auth/users`, { credentials: 'include' });
  const data = await readResponse(res);
  return { success: res.ok, data, message: data.message };
}

export async function updateUserRole(userId, role) {
  if (typeof userId !== 'string' || !/^[a-f\d]{24}$/i.test(userId)) {
    return { success: false, message: 'Invalid user ID' };
  }

  const res = await fetch(`${API_BASE}/auth/users/${encodeURIComponent(userId)}/role`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role })
  });
  const data = await readResponse(res);
  return { success: res.ok, data, message: data.message };
}

export async function bootstrapAdmin(bootstrapToken) {
  const res = await fetch(`${API_BASE}/auth/bootstrap-admin`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bootstrapToken })
  });
  const data = await readResponse(res);
  return { success: res.ok, data, message: data.message };
}

export async function getBootstrapStatus() {
  const res = await fetch(`${API_BASE}/auth/bootstrap-status`, { credentials: 'include' });
  const data = await readResponse(res);
  return { success: res.ok, available: res.ok && data.available === true };
}
