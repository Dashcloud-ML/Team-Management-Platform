import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { setupServer } from 'msw/node';
import { handlers } from '@/mocks/handlers';
import { useAuthStore } from '@/store/authStore';
import { loginAs } from './testUtils';
import ProjectsPage from '@/features/projects/ProjectsPage';

/**
 * INTEGRATION TEST: PROJECT CREATION FLOW (required category).
 * Real page + real form + real validation + real API handlers.
 */
const server = setupServer(...handlers);

beforeAll(() => server.listen());
beforeEach(() => loginAs(1, 'ADMIN'));
afterEach(() => {
  server.resetHandlers();
  localStorage.clear();
  useAuthStore.setState({ user: null, token: null });
});
afterAll(() => server.close());

const renderPage = () =>
  render(
    <MemoryRouter>
      <ProjectsPage />
    </MemoryRouter>
  );

describe('Project creation flow', () => {
  it('lists the seeded projects', async () => {
    renderPage();
    expect(await screen.findByText('Website Redesign', {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByText('Mobile App v2')).toBeInTheDocument();
  });

  it('creates a project through the modal and shows it in the list', async () => {
    renderPage();
    await screen.findByText('Website Redesign', {}, { timeout: 3000 });

    fireEvent.click(screen.getByRole('button', { name: /new project/i }));

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Testing Sprint' } });
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Created by an integration test.' } });
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2026-07-10' } });
    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2026-07-20' } });
    fireEvent.click(screen.getByRole('button', { name: /create project/i }));

    // modal closes, list refetches, new card appears
    expect(await screen.findByText('Testing Sprint', {}, { timeout: 3000 })).toBeInTheDocument();
  });

  it('blocks an end date before the start date (Zod .refine)', async () => {
    renderPage();
    await screen.findByText('Website Redesign', {}, { timeout: 3000 });

    fireEvent.click(screen.getByRole('button', { name: /new project/i }));
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Bad Dates' } });
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'End before start should fail.' } });
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2026-07-20' } });
    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2026-07-10' } });
    fireEvent.click(screen.getByRole('button', { name: /create project/i }));

    expect(await screen.findByText('End date cannot be before start date')).toBeInTheDocument();
  });
});
