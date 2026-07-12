import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';
import { taskHandlers } from './taskHandlers';
import { teamHandlers } from './teamHandlers';
import { notificationHandlers } from './notificationHandlers';
import { profileHandlers } from './profileHandlers';
import { searchHandlers } from './searchHandlers';
import { reportHandlers } from './reportHandlers';

/**
 * Handlers split by resource once the single file grew too big —
 * the same "clean architecture" rule as splitting components.
 */
export const worker = setupWorker(
  ...handlers,
  ...taskHandlers,
  ...teamHandlers,
  ...notificationHandlers,
  ...profileHandlers,
  ...searchHandlers,
  ...reportHandlers
);
