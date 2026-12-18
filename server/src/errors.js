export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function notFound(req, res, next) {
  next(new HttpError(404, 'Endpoint not found.'));
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.code === 11000) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body.' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body is too large.' });
  }
  const status = error instanceof HttpError ? error.status : 500;
  if (status === 500) console.error(error);
  return res.status(status).json({
    error: status === 500 ? 'Internal server error.' : error.message,
  });
}
