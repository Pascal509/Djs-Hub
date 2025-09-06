import { Request, Response, NextFunction } from 'express';
import { AppError } from './error.middleware';

// Validate DJ profile data
export const validateDjProfileData = (req: Request, res: Response, next: NextFunction) => {
  const { hourlyRate, latitude, longitude, availabilityCalendar } = req.body;
  const errors: string[] = [];

  // Validate hourly rate if provided
  if (hourlyRate !== undefined && hourlyRate !== null) {
    const rate = parseFloat(hourlyRate);
    if (isNaN(rate) || rate < 0) {
      errors.push('Hourly rate must be a positive number');
    }
  }

  // Validate latitude if provided
  if (latitude !== undefined && latitude !== null) {
    const lat = parseFloat(latitude);
    if (isNaN(lat) || lat < -90 || lat > 90) {
      errors.push('Latitude must be a number between -90 and 90');
    }
  }

  // Validate longitude if provided
  if (longitude !== undefined && longitude !== null) {
    const lng = parseFloat(longitude);
    if (isNaN(lng) || lng < -180 || lng > 180) {
      errors.push('Longitude must be a number between -180 and 180');
    }
  }

  // Validate availability calendar if provided
  if (availabilityCalendar !== undefined && availabilityCalendar !== null) {
    try {
      // If it's a string, try to parse it
      if (typeof availabilityCalendar === 'string') {
        JSON.parse(availabilityCalendar);
      } else if (typeof availabilityCalendar !== 'object') {
        errors.push('Availability calendar must be a valid JSON object');
      }
    } catch (error) {
      errors.push('Availability calendar must be a valid JSON object');
    }
  }

  // If there are validation errors, return them
  if (errors.length > 0) {
    return next(new AppError(`Validation error: ${errors.join(', ')}`, 400));
  }

  next();
};