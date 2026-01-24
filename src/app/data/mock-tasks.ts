import { Task } from '../models/task.model';

export const MOCK_TASKS: Task[] = [
  {
    id: 1,
    title: 'Learn Angular Basics',
    description: 'Understand components, services, and routing',
    isCompleted: false
  },
  {
    id: 2,
    title: 'Build CRUD App',
    description: 'Create a task manager with create, read, update, delete',
    isCompleted: false
  },
  {
    id: 3,
    title: 'Connect to Express Backend',
    description: 'Set up HTTP client and API calls',
    isCompleted: false
  }
];
