import { Request, Response, NextFunction } from 'express';
import { AppError } from './error.middleware';

// Validate event data
export const validateEventData = (req: Request, res: Response, next: NextFunction) => {
  const { name, date, budget, latitude, longitude, status } = req.body;
  const errors: string[] = [];

  // Required fields validation
  if (!name) {
    errors.push('Event name is required');
  }

  if (!date) {
    errors.push('Event date is required');
  } else {
    // Validate date format
    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) {
      errors.push('Invalid date format');
    }
    
    // Validate that date is in the future
    if (dateObj <= new Date()) {
      errors.push('Event date must be in the future');
    }
  }

  // Validate budget
  if (!budget) {
    errors.push('Budget is required');
  } else {
    const budgetValue = parseFloat(budget);
    if (isNaN(budgetValue) || budgetValue <= 0) {
      errors.push('Budget must be a positive number');
    }
  }

  // Validate location coordinates
  if (!latitude || !longitude) {
    errors.push('Location coordinates (latitude and longitude) are required');
  } else {
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    
    if (isNaN(lat) || lat < -90 || lat > 90) {
      errors.push('Latitude must be a number between -90 and 90');
    }
    
    if (isNaN(lng) || lng < -180 || lng > 180) {
      errors.push('Longitude must be a number between -180 and 180');
    }
  }

  // Validate status if provided
  if (status && !['OPEN', 'BOOKED', 'COMPLETED'].includes(status)) {
    errors.push('Status must be one of: OPEN, BOOKED, COMPLETED');
  }

  // Return errors if any
  if (errors.length > 0) {
    return next(new AppError(`Validation error: ${errors.join(', ')}`, 400));
  }

  next();
};