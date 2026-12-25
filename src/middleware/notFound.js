import { errorResponse } from '../utils/response.js';

export function notFound(_req, res) {
  return res.status(404).json(errorResponse('Endpoint not found'));
}
