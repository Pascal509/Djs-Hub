import { Request, Response, NextFunction } from 'express';
import { AppError } from './error.middleware';

// Validate booking creation data
export const validateBookingCreation = (req: Request, res: Response, next: NextFunction) => {
  const { eventId, djId } = req.body;
  const errors: string[] = [];

  // Required fields validation
  if (!eventId) {
    errors.push('Event ID is required');
  }

  if (!djId) {
    errors.push('DJ ID is required');
  }

  // If there are validation errors, return them
  if (errors.length > 0) {
    return next(new AppError(errors.join('. '), 400));
  }

  next();
};

// Validate booking status update
export const validateBookingStatusUpdate = (req: Request, res: Response, next: NextFunction) => {
  const { status } = req.body;
  const errors: string[] = [];

  // Required fields validation
  if (!status) {
    errors.push('Status is required');
  } else {
    // Validate status value
    const validStatuses = ['PENDING', 'ACCEPTED', 'REJECTED', 'CONFIRMED', 'COMPLETED'];
    if (!validStatuses.includes(status)) {
      errors.push(`Status must be one of: ${validStatuses.join(', ')}`);
    }
  }

  // If there are validation errors, return them
  if (errors.length > 0) {
    return next(new AppError(errors.join('. '), 400));
  }

  next();
};