export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  if (err.name === 'ValidationError' || err.name === 'CastError') status = 400;
  if (err.code === 11000) status = 409;
  if (status === 500) console.error(err);
  const message = status === 500 ? 'Something went wrong' : err.code === 11000 ? 'That record already exists' : err.message;
  res.status(status).json({ message });
}
