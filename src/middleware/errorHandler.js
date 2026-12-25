import { errorResponse } from '../utils/response.js';

export function errorHandler(err, _req, res, _next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json(errorResponse('Request body contains invalid JSON'));
  }

  const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 600
    ? err.status
    : 500;

  if (status >= 500) {
    console.error(err);
  }

  const message = status >= 500
    ? 'An unexpected server error occurred'
    : err.message;

  return res.status(status).json(errorResponse(message));
}
