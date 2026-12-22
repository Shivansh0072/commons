import { AppError } from './errorHandler.js';

export function validateBody(schema) {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const details = parsed.error.flatten().fieldErrors;
      const firstMessage =
        Object.values(details).flat()[0] || 'Please check your input and try again.';
      return next(new AppError(firstMessage, 400, 'VALIDATION_ERROR', details));
    }
    req.body = parsed.data;
    next();
  };
}
