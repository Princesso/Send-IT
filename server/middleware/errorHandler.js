import HttpError from '../errors/HttpError';

/**
 * Wrap an async route handler so a rejected promise reaches the error
 * handler instead of becoming an unhandled rejection (Express 4 does not do
 * this on its own).
 */
export const asyncHandler = (handler) => (req, res, next) => (
  Promise.resolve(handler(req, res, next)).catch(next)
);

/** JSON 404 for any route that did not match. */
export const notFound = (req, res) => {
  res.status(404).json({ status: 404, error: 'Route not found' });
};

/**
 * Central error handler. Known errors become their status code and message;
 * anything else is logged on the server and returned as a generic 500, so
 * stack traces and database details never reach the client.
 */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ status: err.status, error: err.message });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ status: 400, error: 'Request body is not valid JSON' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ status: 413, error: 'Request body is too large' });
  }
  console.error(err);
  return res.status(500).json({ status: 500, error: 'Internal server error' });
};
