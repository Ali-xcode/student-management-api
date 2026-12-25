import express from 'express';
import helmet from 'helmet';
import { students as sampleStudents } from './data/students.js';
import { createStudentController } from './controllers/studentController.js';
import { createStudentRoutes } from './routes/studentRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';

export function createApp({ students = sampleStudents } = {}) {
  const app = express();
  const controller = createStudentController(students);

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(express.json());
  app.use('/api/students', createStudentRoutes(controller));
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

const app = createApp();

export default app;
