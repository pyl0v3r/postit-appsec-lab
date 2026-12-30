import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Login from './Login';
import Register from './Register';
import BootstrapAdmin from './BootstrapAdmin';
import App from './App';

function jsonResponse(body, ok = true, status = 200) {
  return { ok, status, json: async () => body };
}

afterEach(() => {
  jest.restoreAllMocks();
});

test('register flow sends account details and routes to login after success', async () => {
  global.fetch = jest.fn().mockResolvedValue(jsonResponse({ message: 'User registered' }));
  render(
    <MemoryRouter initialEntries={['/register']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<h2>Login destination</h2>} />
      </Routes>
    </MemoryRouter>
  );

  fireEvent.change(screen.getByPlaceholderText('Username'), { target: { value: 'alex' } });
  fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'alex@example.com' } });
  fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'correct horse' } });
  fireEvent.click(screen.getByRole('button', { name: 'Register' }));

  expect(await screen.findByText('Login destination')).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith('http://localhost:5000/api/auth/register', expect.objectContaining({
    method: 'POST',
    credentials: 'include',
    body: JSON.stringify({ username: 'alex', email: 'alex@example.com', password: 'correct horse' })
  }));
});

test('login flow sends credentials, marks the session authenticated, and routes home', async () => {
  global.fetch = jest.fn().mockResolvedValue(jsonResponse({ message: 'Login successful' }));
  const setIsAuthenticated = jest.fn();
  render(
    <MemoryRouter initialEntries={['/login']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} />} />
        <Route path="/" element={<h2>Home destination</h2>} />
      </Routes>
    </MemoryRouter>
  );

  fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'alex@example.com' } });
  fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'correct horse' } });
  fireEvent.click(screen.getByRole('button', { name: 'Login' }));

  expect(await screen.findByText('Home destination')).toBeInTheDocument();
  expect(setIsAuthenticated).toHaveBeenCalledWith(true);
  expect(global.fetch).toHaveBeenCalledWith('http://localhost:5000/api/auth/login', expect.objectContaining({
    method: 'POST',
    credentials: 'include',
    body: JSON.stringify({ email: 'alex@example.com', password: 'correct horse' })
  }));
});

test('first-admin flow submits the bootstrap token and refreshes app auth state', async () => {
  global.fetch = jest.fn().mockResolvedValue(jsonResponse({ message: 'Admin role assigned' }));
  const onAdminCreated = jest.fn().mockResolvedValue(undefined);
  render(<BootstrapAdmin onAdminCreated={onAdminCreated} />);

  fireEvent.change(screen.getByLabelText('Bootstrap token'), { target: { value: 'bootstrap-secret' } });
  fireEvent.click(screen.getByRole('button', { name: 'Assign admin role' }));

  await waitFor(() => expect(onAdminCreated).toHaveBeenCalledTimes(1));
  expect(global.fetch).toHaveBeenCalledWith('http://localhost:5000/api/auth/bootstrap-admin', expect.objectContaining({
    method: 'POST',
    credentials: 'include',
    body: JSON.stringify({ bootstrapToken: 'bootstrap-secret' })
  }));
});

test('app hides first-admin setup after the server reports an existing admin', async () => {
  global.fetch = jest.fn((url) => {
    if (url.endsWith('/auth/me')) {
      return Promise.resolve(jsonResponse({ _id: '507f1f77bcf86cd799439011', username: 'alex', role: 'user' }));
    }
    if (url.endsWith('/auth/bootstrap-status')) return Promise.resolve(jsonResponse({ available: false }));
    if (url.endsWith('/posts')) return Promise.resolve(jsonResponse([]));
    throw new Error(`Unexpected request: ${url}`);
  });

  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
    </MemoryRouter>
  );

  await waitFor(() => expect(global.fetch).toHaveBeenCalledWith(
    'http://localhost:5000/api/auth/bootstrap-status',
    { credentials: 'include' }
  ));
  expect(screen.queryByRole('link', { name: 'First admin setup' })).not.toBeInTheDocument();
});
