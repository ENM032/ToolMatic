/**
 * Comprehensive error handling utilities for the ToolMatic application
 */

// Removed conflicting type imports - using class definitions instead
import { ERROR_MESSAGES } from '../constants';

// ============================================================================
// CUSTOM ERROR CLASSES
// ============================================================================

/**
 * Custom application error class with enhanced error information
 */
export class ToolMaticError extends Error {
  public readonly code: string;
  public readonly statusCode?: number;
  public readonly details?: Record<string, unknown>;
  public readonly timestamp: string;
  public readonly userMessage: string;

  constructor(
    message: string,
    code: string,
    statusCode?: number,
    details?: Record<string, unknown>,
    userMessage?: string
  ) {
    super(message);
    this.name = 'ToolMaticError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    this.timestamp = new Date().toISOString();
    this.userMessage = userMessage || message;
    
    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if ('captureStackTrace' in Error) {
      (Error as typeof Error & { captureStackTrace: (target: object, constructor: typeof ToolMaticError) => void }).captureStackTrace(this, ToolMaticError);
    }
  }
}

// Import validation utilities from shared module
// Validation functions have been moved to validation.ts

/**
 * Validation-specific error class
 */
export class ValidationError extends ToolMaticError {
  public readonly field: string;
  public readonly value?: unknown;

  constructor(
    message: string,
    field: string,
    value?: unknown,
    details?: Record<string, unknown>
  ) {
    super(
      message,
      'VALIDATION_ERROR',
      400,
      { field, value, ...details },
      message
    );
    this.name = 'ValidationError';
    this.field = field;
    this.value = value;
  }
}

/**
 * Calculation-specific error class
 */
export class CalculationError extends ToolMaticError {
  public readonly type: 'validation' | 'computation' | 'overflow' | 'underflow';
  public readonly calculationType: string;
  public readonly inputs?: Record<string, unknown>;

  constructor(
    message: string,
    calculationType: string,
    inputs?: Record<string, unknown>,
    details?: Record<string, unknown>,
    type: 'validation' | 'computation' | 'overflow' | 'underflow' = 'computation'
  ) {
    super(
      message,
      'CALCULATION_ERROR',
      422,
      { calculationType, inputs, ...details },
      ERROR_MESSAGES.CALCULATION_ERROR
    );
    this.name = 'CalculationError';
    this.type = type;
    this.calculationType = calculationType;
    this.inputs = inputs;
  }
}

/**
 * Network-specific error class
 */
export class NetworkError extends ToolMaticError {
  public readonly url?: string;
  public readonly method?: string;

  constructor(
    message: string,
    url?: string,
    method?: string,
    statusCode?: number,
    details?: Record<string, unknown>
  ) {
    super(
      message,
      'NETWORK_ERROR',
      statusCode || 500,
      { url, method, ...details },
      ERROR_MESSAGES.NETWORK_ERROR
    );
    this.name = 'NetworkError';
    this.url = url;
    this.method = method;
  }
}

// ============================================================================
// ERROR HANDLING UTILITIES
// ============================================================================

/**
 * Safely executes a function and handles any errors
 * @param fn Function to execute
 * @param fallback Fallback value if function throws
 * @param onError Optional error handler
 * @returns Result of function or fallback value
 */
export function safeExecute<T>(
  fn: () => T,
  fallback: T,
  onError?: (error: Error) => void
): T {
  try {
    return fn();
  } catch (error) {
    const normalizedError = normalizeError(error);
    
    if (onError) {
      onError(normalizedError);
    } else {
      logError(normalizedError);
    }
    
    return fallback;
  }
}

/**
 * Safely executes an async function and handles any errors
 * @param fn Async function to execute
 * @param fallback Fallback value if function throws
 * @param onError Optional error handler
 * @returns Promise resolving to result or fallback value
 */
export async function safeExecuteAsync<T>(
  fn: () => Promise<T>,
  fallback: T,
  onError?: (error: Error) => void
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    const normalizedError = normalizeError(error);
    
    if (onError) {
      onError(normalizedError);
    } else {
      logError(normalizedError);
    }
    
    return fallback;
  }
}

/**
 * Normalizes different error types into a consistent Error object
 * @param error Error to normalize
 * @returns Normalized Error object
 */
export function normalizeError(error: unknown): Error {
  if (error instanceof Error) {
    return error;
  }
  
  if (typeof error === 'string') {
    return new Error(error);
  }
  
  return new Error('An unknown error occurred');
}

/**
 * Extracts user-friendly error message from various error types
 * @param error Error to extract message from
 * @returns User-friendly error message
 */
export function getUserFriendlyErrorMessage(error: unknown): string {
  if (error instanceof ToolMaticError) {
    return error.userMessage;
  }
  
  if (error instanceof Error) {
    // Map common error patterns to user-friendly messages
    const message = error.message.toLowerCase();
    
    if (message.includes('network') || message.includes('fetch')) {
      return ERROR_MESSAGES.NETWORK_ERROR;
    }
    
    if (message.includes('timeout')) {
      return ERROR_MESSAGES.TIMEOUT_ERROR;
    }
    
    if (message.includes('validation') || message.includes('invalid')) {
      return ERROR_MESSAGES.VALIDATION_ERROR;
    }
    
    return error.message;
  }
  
  return ERROR_MESSAGES.GENERIC_ERROR;
}

/**
 * Logs error with appropriate level and context
 * @param error Error to log
 * @param context Additional context information
 */
export function logError(error: Error, context?: Record<string, unknown>): void {
  const errorInfo = {
    name: error.name,
    message: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString(),
    ...context,
  };
  
  if (error instanceof ToolMaticError) {
    Object.assign(errorInfo, {
      code: error.code,
      statusCode: error.statusCode,
      details: error.details
    });
  }
  
  // In development, log to console with full details
  if (import.meta.env.DEV) {
    console.error('ToolMatic Error:', errorInfo);
  } else {
    // In production, you might want to send to an error reporting service
    console.error('Error occurred:', error.message);
  }
}

/**
 * Creates a validation error for form fields
 * @param field Field name
 * @param value Field value
 * @param message Error message
 * @returns ValidationError instance
 */
export function createValidationError(
  field: string,
  value: unknown,
  message: string
): ValidationError {
  return new ValidationError(message, field, value);
}

/**
 * Creates a calculation error with context
 * @param message Error message
 * @param calculationType Type of calculation
 * @param inputs Input values that caused the error
 * @returns CalculationError instance
 */
export function createCalculationError(
  message: string,
  calculationType: string,
  inputs?: Record<string, unknown>
): CalculationError {
  return new CalculationError(message, calculationType, inputs);
}

// Validation functions have been moved to validation.ts to avoid conflicts
// Use the strict validation functions from validation.ts instead

/**
 * Error boundary helper for React components
 * @param error Error that occurred
 * @param errorInfo Error info from React
 * @returns Error details for display
 */
export function handleReactError(
  error: Error,
  errorInfo: { componentStack: string }
): { message: string; details: string } {
  logError(error, {
    componentStack: errorInfo.componentStack,
    type: 'React Error Boundary',
  });
  
  return {
    message: getUserFriendlyErrorMessage(error),
    details: import.meta.env.DEV ? error.stack || '' : '',
  };
}

/**
 * Retry mechanism for failed operations
 * @param fn Function to retry
 * @param maxRetries Maximum number of retries
 * @param delay Delay between retries in milliseconds
 * @returns Promise resolving to function result
 */
export async function retryOperation<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = normalizeError(error);
      
      if (attempt === maxRetries) {
        throw lastError;
      }
      
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay * attempt));
    }
  }
  
  throw lastError!;
}