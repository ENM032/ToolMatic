/**
 * Shared validation utilities for the ToolMatic application
 * Consolidates validation logic from security.ts and errorHandling.ts
 */

import { ERROR_MESSAGES } from '../constants';

// Validation limits
export const VALIDATION_LIMITS = {
  MIN_NUMBER_VALUE: -1e15,
  MAX_NUMBER_VALUE: 1e15,
  MAX_PERCENTAGE: 100,
  MIN_PERCENTAGE: 0,
  MAX_STRING_LENGTH: 10000,
  MAX_PRECISION: 10
} as const;

/**
 * Custom error classes for validation
 */
export class ValidationError extends Error {
  readonly code: string;
  readonly field: string;
  readonly value?: unknown;
  readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    field: string,
    value?: unknown,
    details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ValidationError';
    this.code = 'VALIDATION_ERROR';
    this.field = field;
    this.value = value;
    this.details = details;
  }
}

/**
 * Creates a validation error for form fields
 */
export function createValidationError(
  field: string,
  value: unknown,
  message: string
): ValidationError {
  return new ValidationError(message, field, value);
}

/**
 * Safely parses a number from string or number input
 */
export function safeParseNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const parsed = typeof value === 'number' ? value : Number(value);
  
  if (isNaN(parsed) || !isFinite(parsed)) {
    return null;
  }

  return validateNumber(parsed) ? parsed : null;
}

/**
 * Validates if a number is within acceptable limits
 */
export function validateNumber(value: number): boolean {
  return (
    !isNaN(value) &&
    isFinite(value) &&
    value >= VALIDATION_LIMITS.MIN_NUMBER_VALUE &&
    value <= VALIDATION_LIMITS.MAX_NUMBER_VALUE
  );
}

/**
 * Validates that a value is a valid number with error throwing
 */
export function validateNumberStrict(value: unknown, fieldName: string): number {
  if (value === null || value === undefined || value === '') {
    throw createValidationError(fieldName, value, ERROR_MESSAGES.REQUIRED_FIELD);
  }
  
  const num = Number(value);
  
  if (isNaN(num) || !isFinite(num)) {
    throw createValidationError(fieldName, value, ERROR_MESSAGES.INVALID_NUMBER);
  }
  
  return num;
}

/**
 * Validates that a number is within specified range
 */
export function validateNumberRange(
  value: number,
  min: number,
  max: number,
  fieldName: string
): number {
  if (value < min) {
    throw createValidationError(
      fieldName,
      value,
      `Value must be at least ${min}`
    );
  }
  
  if (value > max) {
    throw createValidationError(
      fieldName,
      value,
      `Value must be at most ${max}`
    );
  }
  
  return value;
}

/**
 * Validates percentage values (0-100)
 */
export function validatePercentage(value: number): boolean {
  return validateNumber(value) && value >= 0 && value <= 100;
}

/**
 * Validates percentage values with error throwing
 */
export function validatePercentageStrict(value: unknown, fieldName: string): number {
  const num = validateNumberStrict(value, fieldName);
  return validateNumberRange(num, 0, 100, fieldName);
}

/**
 * Validates positive numbers (greater than 0)
 */
export function validatePositiveNumber(value: number): boolean {
  return validateNumber(value) && value > 0;
}

/**
 * Validates positive numbers with error throwing
 */
export function validatePositiveNumberStrict(value: unknown, fieldName: string): number {
  const num = validateNumberStrict(value, fieldName);
  
  if (num <= 0) {
    throw createValidationError(
      fieldName,
      value,
      'Value must be greater than 0'
    );
  }
  
  return num;
}

/**
 * Validates non-negative numbers (greater than or equal to 0)
 */
export function validateNonNegativeNumber(value: number): boolean {
  return validateNumber(value) && value >= 0;
}

/**
 * Validates non-negative numbers with error throwing
 */
export function validateNonNegativeNumberStrict(value: unknown, fieldName: string): number {
  const num = validateNumberStrict(value, fieldName);
  
  if (num < 0) {
    throw createValidationError(
      fieldName,
      value,
      'Value must be greater than or equal to 0'
    );
  }
  
  return num;
}

/**
 * Validates calculation mode against allowed values
 */
export function validateCalculationMode(mode: string, allowedModes: readonly string[]): boolean {
  return typeof mode === 'string' && allowedModes.includes(mode);
}

/**
 * Validates string length
 */
export function validateStringLength(value: string, maxLength: number = VALIDATION_LIMITS.MAX_STRING_LENGTH): boolean {
  return typeof value === 'string' && value.length <= maxLength;
}

/**
 * Validates and sanitizes calculation request data
 */
export function validateCalculationRequest(request: Record<string, unknown>): {
  isValid: boolean;
  errors: string[];
  sanitizedData: Record<string, unknown>;
} {
  const errors: string[] = [];
  const sanitizedData: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(request)) {
    if (typeof value === 'string') {
      if (!validateStringLength(value)) {
        errors.push(`String too long for ${key}`);
      }
      sanitizedData[key] = value;
    } else if (typeof value === 'number') {
      if (!validateNumber(value)) {
        errors.push(`Invalid number value for ${key}`);
      }
      sanitizedData[key] = value;
    } else {
      sanitizedData[key] = value;
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitizedData,
  };
}

/**
 * Sanitizes string input by removing potentially harmful characters
 */
export function sanitizeString(input: string): string {
  if (typeof input !== 'string') {
    return '';
  }
  
  return input
    .replace(/[<>"'&]/g, '') // Remove HTML/XML special characters
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim()
    .slice(0, VALIDATION_LIMITS.MAX_STRING_LENGTH);
}

/**
 * Sanitizes numeric input for calculations
 */
export function sanitizeNumber(input: unknown): number {
  const parsed = safeParseNumber(input);
  return parsed !== null ? parsed : 0;
}

/**
 * Validates storage data structure
 */
export function validateStorageData(data: unknown): boolean {
  if (!data || typeof data !== 'object') {
    return false;
  }
  
  try {
    // Basic validation - ensure it's serializable
    JSON.stringify(data);
    return true;
  } catch {
    return false;
  }
}