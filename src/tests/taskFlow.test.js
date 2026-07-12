import { setupServer } from 'msw/node';
import { handlers } from '@/mocks/handlers';
import { taskHandlers } from '@/mocks/taskHandlers';
import { notificationHandlers } from '@/mocks/notificationHandlers';
import { useAuthStore } from '@/store/authStore';
import { loginAs } from './testUtils';
import { tasksApi } from '@/api/tasksApi';
import { notificationsApi } from '@/api/notificationsApi';

/**
 * INTEGRATION TEST: TASK MANAGEMENT FLOW (required category) —
 * exercised at the API layer: create -> assign notification ->
 * Kanban move -> comment, through the real axios instance,
 * interceptors and handlers.
 */
const server = setupServer(...handlers, ...taskHandlers, ...notificationHandlers);

beforeAll(() => server.listen());
beforeEach(() => {
  localStorage.clear(); // fresh seeded db
  loginAs(1, 'ADMIN');
});
afterEach(() => {
  server.resetHandlers();
  useAuthStore.setState({ user: null, token: null });
});
afterAll(() => server.close());

describe('Task management flow', () => {
  it('creates, moves and comments on a task; assignment notifies the assignee', async () => {
    // 1. create a task assigned to user 3 (Dev Member)
    const { task } = await tasksApi.create({
      projectId: 1,
      title: 'Integration test task',
      status: 'TODO',
      assigneeId: '3',
      dueDate: null,
      description: '',
    });
    expect(task.id).toBeTruthy();
    expect(task.assigneeId).toBe(3);

    // 2. Kanban move: TODO -> IN_PROGRESS
    const moved = await tasksApi.move(task.id, 'IN_PROGRESS');
    expect(moved.task.status).toBe('IN_PROGRESS');

    // 3. comment as admin
    const { comment } = await tasksApi.addComment(task.id, 'Looks good so far');
    expect(comment.text).toBe('Looks good so far');

    // 4. the assignee (user 3) received notifications for assignment + comment
    loginAs(3, 'TEAM_MEMBER');
    const { notifications } = await notificationsApi.list();
    const messages = notifications.map((n) => n.message);
    expect(messages.some((m) => m.includes('Integration test task'))).toBe(true);
  });

  it('rejects task mutations without a session (401 via interceptor)', async () => {
    useAuthStore.setState({ user: null, token: null });
    await expect(tasksApi.create({ projectId: 1, title: 'No auth', status: 'TODO' })).rejects.toThrow('Unauthorized');
  });
});
