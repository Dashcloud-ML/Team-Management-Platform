import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { setupServer } from 'msw/node';
import { handlers } from '@/mocks/handlers';
import { useAuthStore } from '@/store/authStore';
import LoginPage from '@/features/auth/LoginPage';

/**
 * INTEGRATION TEST: AUTHENTICATION FLOW (a required test category).
 *
 * "Integration" = multiple real units working together: the page,
 * React Hook Form + Zod, the axios instance + interceptors, the
 * Zustand store, AND the real MSW handlers — running in Node via
 * setupServer instead of the browser service worker. Only the
 * network transport is faked; everything else is production code.
 */
const server = setupServer(...handlers);

beforeAll(() => server.listen());
afterEach(() => {
  server.resetHandlers();
  localStorage.clear(); // reset the mock "database" between tests
  useAuthStore.setState({ user: null, token: null });
});
afterAll(() => server.close());

const renderLogin = () =>
  render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<div>DASHBOARD_HOME</div>} />
      </Routes>
    </MemoryRouter>
  );

describe('Authentication flow', () => {
  it('shows the server error on wrong credentials', async () => {
    renderLogin();
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@taskflow.dev' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'WrongPass1' } });
    fireEvent.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByText('Invalid email or password', {}, { timeout: 3000 })).toBeInTheDocument();
    expect(useAuthStore.getState().token).toBeNull();
  });

  it('logs in with valid credentials, stores the session and redirects', async () => {
    renderLogin();
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@taskflow.dev' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Admin@123' } });
    fireEvent.click(screen.getByRole('button', { name: /log in/i }));

    // landed on the protected home route
    expect(await screen.findByText('DASHBOARD_HOME', {}, { timeout: 3000 })).toBeInTheDocument();
    // session persisted in the store
    const { user, token } = useAuthStore.getState();
    expect(token).toBeTruthy();
    expect(user.role).toBe('ADMIN');
  });

  it('validates input before hitting the API', async () => {
    renderLogin();
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'not-an-email' } });
    fireEvent.click(screen.getByRole('button', { name: /log in/i }));
    expect(await screen.findByText('Enter a valid email')).toBeInTheDocument();
  });
});
