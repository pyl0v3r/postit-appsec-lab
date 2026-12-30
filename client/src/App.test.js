import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

test('shows first-admin setup while no admin account exists', async () => {
  global.fetch = jest.fn((url) => {
    if (url.endsWith('/auth/me')) {
      return Promise.resolve({ ok: true, status: 200, json: async () => ({
        _id: '507f1f77bcf86cd799439011',
        username: 'alex',
        role: 'user'
      }) });
    }
    if (url.endsWith('/auth/bootstrap-status')) {
      return Promise.resolve({ ok: true, status: 200, json: async () => ({ available: true }) });
    }
    if (url.endsWith('/posts')) {
      return Promise.resolve({ ok: true, status: 200, json: async () => [] });
    }
    throw new Error(`Unexpected request: ${url}`);
  });

  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
    </MemoryRouter>
  );

  expect(await screen.findByRole('link', { name: 'First admin setup' })).toBeInTheDocument();
});
