import { Router } from 'express';

export function createStudentRoutes(controller) {
  const router = Router();

  router
    .route('/')
    .get(controller.getStudents)
    .post(controller.createStudent);
  router
    .route('/:id')
    .get(controller.getStudent)
    .put(controller.updateStudent)
    .delete(controller.deleteStudent);

  return router;
}
