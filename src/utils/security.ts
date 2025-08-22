/**
 * Security utilities for input validation, sanitization, and XSS prevention
 */

// Sanitization patterns moved to validation.ts

// Validation limits moved to validation.ts

// String sanitization functions moved to validation.ts

/**
 * Validates and sanitizes numeric input
 * @param input Input to validate
 * @param options Validation options
 * @returns Sanitized number or null if invalid
 */
export function sanitizeNumericInput(
  input: string | number,
  options: {
    min?: number;
    max?: number;
    allowDecimals?: boolean;
    maxDecimalPlaces?: number;
  } = {}
): number | null {
  // Convert to string for processing
  const str = String(input).trim();
  
  // Remove any non-numeric characters except decimal point and minus sign
  const cleaned = str.replace(/[^\d.-]/g, '');
  
  // Check for valid number format
  if (!/^-?\d*\.?\d*$/.test(cleaned)) {
    return null;
  }
  
  const num = parseFloat(cleaned);
  
  // Check if it's a valid number
  if (isNaN(num) || !isFinite(num)) {
    return null;
  }
  
  // Check decimal places if specified
  if (options.allowDecimals === false && num % 1 !== 0) {
    return null;
  }
  
  // Check max decimal places
  if (options.maxDecimalPlaces !== undefined) {
    const decimalPlaces = (cleaned.split('.')[1] || '').length;
    if (decimalPlaces > options.maxDecimalPlaces) {
      return null;
    }
  }
  
  // Check range
  if (options.min !== undefined && num < options.min) {
    return null;
  }
  
  if (options.max !== undefined && num > options.max) {
    return null;
  }
  
  return num;
}

// Use local validation limits
const LOCAL_VALIDATION_LIMITS = {
  MAX_STRING_LENGTH: 1000,
  MAX_NUMBER_VALUE: 1e15,
  MIN_NUMBER_VALUE: -1e15,
  MAX_DECIMAL_PLACES: 10,
};

/**
 * Validates and sanitizes numeric input
 * @param input Input to validate
 * @param options Validation options
 * @returns Sanitized number or null if invalid
 */
export function sanitizeNumber(
  input: unknown,
  options: {
    min?: number;
    max?: number;
    precision?: number;
  } = {}
): number | null {
  if (input === null || input === undefined || input === '') {
    return null;
  }

  let value: number;
  
  if (typeof input === 'string') {
    // Remove any non-numeric characters except decimal point and minus sign
    const cleaned = input.replace(/[^\d.-]/g, '');
    value = parseFloat(cleaned);
  } else if (typeof input === 'number') {
    value = input;
  } else {
    return null;
  }

  // Validate the number
  if (isNaN(value) || !isFinite(value)) {
    return null;
  }

  // Apply range validation
  const min = options.min ?? LOCAL_VALIDATION_LIMITS.MIN_NUMBER_VALUE;
  const max = options.max ?? LOCAL_VALIDATION_LIMITS.MAX_NUMBER_VALUE;
  
  if (value < min || value > max) {
    return null;
  }

  // Apply precision limit
  if (options.precision !== undefined) {
    value = Number(value.toFixed(options.precision));
  }

  return value;
}

// Security-specific validation functions are now in validation.ts

/**
 * Escapes HTML characters to prevent XSS attacks
 * @param text Text to escape
 * @returns Escaped text
 */
export function escapeHtml(text: string): string {
  const htmlEscapes: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;'
  };
  
  return text.replace(/[&<>"'/]/g, (match) => htmlEscapes[match] || match);
}

// Calculation validation functions moved to validation.ts

/**
 * Rate limiting utility to prevent abuse
 */
class RateLimiter {
  private requests: Map<string, number[]> = new Map();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests: number = 100, windowMs: number = 60000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  isAllowed(identifier: string): boolean {
    const now = Date.now();
    const requests = this.requests.get(identifier) || [];
    
    // Remove old requests outside the window
    const validRequests = requests.filter(time => now - time < this.windowMs);
    
    if (validRequests.length >= this.maxRequests) {
      return false;
    }
    
    validRequests.push(now);
    this.requests.set(identifier, validRequests);
    
    return true;
  }

  reset(identifier?: string): void {
    if (identifier) {
      this.requests.delete(identifier);
    } else {
      this.requests.clear();
    }
  }
}

// Export rate limiter instance
export const rateLimiter = new RateLimiter();

// Storage validation functions moved to validation.ts

/**
 * Generates a secure random ID
 */
export function generateSecureId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 15);
  return `${timestamp}_${randomPart}`;
}

/**
 * Content Security Policy helpers
 */
export const CSP_HELPERS = {
  /**
   * Validates if a URL is safe for external links
   */
  isSafeUrl(url: string): boolean {
    try {
      const parsed = new URL(url);
      return ['http:', 'https:', 'mailto:'].includes(parsed.protocol);
    } catch {
      return false;
    }
  },

  /**
   * Sanitizes URL for safe usage
   */
  sanitizeUrl(url: string): string {
    if (!this.isSafeUrl(url)) {
      return '#';
    }
    return url;
  },
};