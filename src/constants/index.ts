/**
 * Application constants and configuration values
 */

import type { AppConfig } from '../types';

// ============================================================================
// APPLICATION CONFIGURATION
// ============================================================================

/** Main application configuration */
export const APP_CONFIG: AppConfig = {
  name: 'ToolMatic',
  version: '1.0.0',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '',
  maxHistoryItems: 50,
  defaultPrecision: 2,
};

// ============================================================================
// VALIDATION CONSTANTS
// ============================================================================

/** Maximum safe input value for calculations */
export const MAX_INPUT_VALUE = 1e12;

/** Minimum safe input value for calculations */
export const MIN_INPUT_VALUE = -1e12;

/** Default decimal precision for calculations */
export const DEFAULT_PRECISION = 2;

/** Minimum percentage value */
export const MIN_PERCENTAGE = 0;

/** Maximum percentage value */
export const MAX_PERCENTAGE = 100;

/** Minimum price value */
export const MIN_PRICE = 0.01;

/** Regular expression for email validation */
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Regular expression for positive numbers */
export const POSITIVE_NUMBER_REGEX = /^\d*\.?\d+$/;

/** Regular expression for percentage values (0-100) */
export const PERCENTAGE_REGEX = /^(100(\.0{1,2})?|[1-9]?\d(\.\d{1,2})?)$/;

// ============================================================================
// ERROR MESSAGES
// ============================================================================

/** Standard error messages for validation and operations */
export const ERROR_MESSAGES = {
  REQUIRED_FIELD: 'This field is required',
  INVALID_NUMBER: 'Please enter a valid number',
  INVALID_EMAIL: 'Please enter a valid email address',
  INVALID_PERCENTAGE: 'Please enter a percentage between 0 and 100',
  NUMBER_TOO_LARGE: 'Number is too large for calculation',
  NUMBER_TOO_SMALL: 'Number is too small for calculation',
  CALCULATION_ERROR: 'An error occurred during calculation',
  NETWORK_ERROR: 'Network error occurred',
  TIMEOUT_ERROR: 'Request timed out',
  VALIDATION_ERROR: 'Validation failed',
  GENERIC_ERROR: 'An unexpected error occurred',
} as const;

/** Standard success messages */
export const SUCCESS_MESSAGES = {
  CALCULATION_COMPLETE: 'Calculation completed successfully',
  DATA_SAVED: 'Data saved successfully',
  SETTINGS_UPDATED: 'Settings updated successfully',
  HISTORY_CLEARED: 'History cleared successfully',
  EXPORT_COMPLETE: 'Export completed successfully',
} as const;

// ============================================================================
// STORAGE KEYS
// ============================================================================

/** Local storage keys for data persistence */
export const STORAGE_KEYS = {
  PERCENTAGE_HISTORY: 'toolmatic_percentage_history',
  SALES_HISTORY: 'toolmatic_sales_history',
  USER_PREFERENCES: 'toolmatic_user_preferences',
  THEME_PREFERENCE: 'toolmatic_theme',
  CALCULATION_PRECISION: 'toolmatic_precision',
} as const;

// ============================================================================
// DEFAULT PREFERENCES
// ============================================================================

/** Default user preferences */
export const DEFAULT_PREFERENCES = {
  theme: 'light',
  currency: 'USD',
  precision: 2,
  saveHistory: true,
  autoCalculate: true,
} as const;

// ============================================================================
// PERCENTAGE CALCULATION MODES
// ============================================================================

/** Percentage calculation modes */
export const PERCENTAGE_MODES = {
  PERCENTAGE_OF: 'percentage_of',
  PERCENTAGE_INCREASE: 'percentage_increase',
  PERCENTAGE_DECREASE: 'percentage_decrease',
  FIND_PERCENTAGE: 'find_percentage',
} as const;

// ============================================================================
// TAX RATE OPTIONS
// ============================================================================

/** Common tax rate options for quick selection */
export const TAX_RATE_OPTIONS = [
  { label: 'No Tax', value: '0' },
  { label: 'CA Sales Tax (7.25%)', value: '7.25' },
  { label: 'NY Sales Tax (8%)', value: '8' },
  { label: 'TX Sales Tax (6.25%)', value: '6.25' },
  { label: 'FL Sales Tax (6%)', value: '6' },
  { label: 'WA Sales Tax (6.5%)', value: '6.5' },
  { label: 'Custom', value: 'custom' },
] as const;

/** Default tax rate */
export const DEFAULT_TAX_RATE = '0';

// ============================================================================
// THEME COLORS
// ============================================================================

/** Theme color constants for consistent styling */
export const THEME_COLORS = {
  primary: {
    bg: 'bg-blue-50',
    text: 'text-blue-600',
    textDark: 'text-blue-900',
    hover: 'text-blue-700',
    50: 'bg-blue-50',
    100: 'bg-blue-100',
    500: 'bg-blue-500',
    600: 'bg-blue-600',
    700: 'text-blue-700',
    800: 'bg-blue-800',
    900: 'bg-blue-900',
  },
  gray: {
    bg50: 'bg-gray-50',
    text400: 'text-gray-400',
    text500: 'text-gray-500',
    text600: 'text-gray-600',
    text700: 'text-gray-700',
    text900: 'text-gray-900',
  },
} as const;

// ============================================================================
// EXPORTS
// ============================================================================

export * from './currencies';