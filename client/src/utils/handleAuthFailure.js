export function handleAuthFailure(response, data) {
  if (response.status === 401 && data.message === 'Invalid token') {
    window.dispatchEvent(new Event('auth:invalid-token'));
  }
}
