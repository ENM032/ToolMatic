/**
 * Centralized TypeScript type definitions for the ToolMatic application
 */

// ============================================================================
// CALCULATION TYPES
// ============================================================================

/** Base interface for all calculation results */
export interface BaseCalculationResult {
  /** The calculated result value */
  result: number;
  /** Optional formatted display string */
  formatted?: string;
  /** Timestamp when calculation was performed */
  timestamp?: string;
}

/** Percentage calculation modes */
export type PercentageCalculationMode = 
  | 'percentage_of' 
  | 'percentage_increase' 
  | 'percentage_decrease' 
  | 'find_percentage';

/** Percentage calculation result */
export interface PercentageResult extends BaseCalculationResult {
  /** The calculation mode used */
  mode: PercentageCalculationMode;
  /** Input values used in calculation */
  inputs: {
    value1: number;
    value2: number;
  };
  /** Detailed explanation of the calculation */
  explanation?: string;
}

/** Sales calculation result */
export interface SalesResult extends BaseCalculationResult {
  /** Original price before discount */
  originalPrice: number;
  /** Original discount percentage applied */
  discountPercentage: number;
  /** Discount amount in currency */
  discountAmount: number;
  /** Price after discount but before tax */
  priceAfterDiscount: number;
  /** Tax amount in currency */
  taxAmount: number;
  /** Final price after discount and tax */
  finalPrice: number;
  /** Total savings amount */
  totalSavings: number;
  /** Effective discount percentage */
  effectiveDiscountPercentage: number;
}

/** Comparison result for multiple discounts */
export interface ComparisonResult {
  /** Results for each discount option */
  options: SalesResult[];
  /** Index of the best option */
  bestOptionIndex: number;
  /** Reason why this option is best */
  bestOptionReason: string;
}

/** Savings calculation result */
export interface SavingsResult {
  /** Original value */
  value1: number;
  /** Final value */
  value2: number;
  /** Savings amount */
  difference: number;
  /** Savings percentage */
  percentageDifference: number;
  /** Type of comparison */
  comparison: string;
  /** Formatted display string */
  formatted: string;
  /** Explanation of calculation */
  explanation: string;
  /** Timestamp when calculation was performed */
  timestamp: string;
}

// ============================================================================
// HISTORY TYPES
// ============================================================================

/** Base interface for calculation history items */
export interface BaseHistoryItem {
  /** Unique identifier */
  id: string;
  /** Human-readable title */
  title: string;
  /** When the calculation was performed */
  timestamp: string;
  /** Type of calculation */
  type: 'percentage' | 'sales';
}

/** Percentage calculation history item */
export interface PercentageHistoryItem extends BaseHistoryItem {
  type: 'percentage';
  /** Calculation mode */
  mode: PercentageCalculationMode;
  /** Input values */
  value1: number;
  value2: number;
  /** Calculation result */
  result: number;
}

/** Sales calculation history item */
export interface SalesHistoryItem extends BaseHistoryItem {
  type: 'sales';
  /** Original price */
  originalPrice: number;
  /** Discount percentage */
  discountPercentage: number;
  /** Tax rate */
  taxRate: number;
  /** Final calculated price */
  finalPrice: number;
}

/** Union type for all history items */
export type HistoryItem = PercentageHistoryItem | SalesHistoryItem;

// ============================================================================
// FORM AND VALIDATION TYPES
// ============================================================================

/** Validation rule function */
export type ValidationRule<T = unknown> = (value: T) => string | null;

/** Field validation configuration */
export interface FieldValidation<T = unknown> {
  /** Validation rules to apply */
  rules: ValidationRule<T>[];
  /** Whether field is required */
  required?: boolean;
  /** Custom error message */
  errorMessage?: string;
}

/** Form schema definition */
export interface FormSchema {
  [fieldName: string]: FieldValidation;
}

/** Form errors object */
export interface FormErrors {
  [fieldName: string]: string | null;
}

/** Touched fields tracking */
export interface TouchedFields {
  [fieldName: string]: boolean;
}

/** Form field props for integration with components */
export interface FormFieldProps {
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error: string | null;
  touched: boolean;
}

// ============================================================================
// UI COMPONENT TYPES
// ============================================================================

/** Button variant types */
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';

/** Button size types */
export type ButtonSize = 'sm' | 'md' | 'lg';

/** Input types */
export type InputType = 'text' | 'number' | 'email' | 'password' | 'tel';

/** Notification types */
export type NotificationType = 'success' | 'error' | 'warning' | 'info';

/** Notification item */
export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message?: string;
  duration?: number;
  timestamp: number;
}

/** Progress step status */
export type StepStatus = 'pending' | 'active' | 'completed' | 'error';

/** Progress step definition */
export interface ProgressStep {
  id: string;
  label: string;
  status: StepStatus;
  description?: string;
}

/** Tooltip position */
export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

// ============================================================================
// API TYPES
// ============================================================================

/** Base API response */
export interface ApiResponse<T = unknown> {
  /** Response data */
  data: T | null;
  /** Success status */
  success: boolean;
  /** Error message if any */
  message?: string;
  /** Response timestamp */
  timestamp: string;
}

/** API error response */
export interface ApiError {
  /** Error code */
  code: string;
  /** Error message */
  message: string;
  /** Additional error details */
  details?: Record<string, unknown>;
  /** Error timestamp */
  timestamp: string;
}

/** Percentage calculation request */
export interface PercentageCalculationRequest {
  mode: PercentageCalculationMode;
  value1: number;
  value2: number;
}

/** Sales calculation request */
export interface SalesCalculationRequest {
  originalPrice: number;
  discountPercentage: number;
  taxRate: number;
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

/** Make all properties optional */
export type Partial<T> = {
  [P in keyof T]?: T[P];
};

/** Make all properties required */
export type Required<T> = {
  [P in keyof T]-?: T[P];
};

/** Pick specific properties from a type */
export type Pick<T, K extends keyof T> = {
  [P in K]: T[P];
};

/** Omit specific properties from a type */
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;

/** Extract keys of a type that are of a specific type */
export type KeysOfType<T, U> = {
  [K in keyof T]: T[K] extends U ? K : never;
}[keyof T];

/** Make specific properties optional */
export type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

/** Make specific properties required */
export type RequiredBy<T, K extends keyof T> = Omit<T, K> & Required<Pick<T, K>>;

// ============================================================================
// CONSTANTS TYPES
// ============================================================================

/** Theme color configuration */
export interface ThemeColors {
  primary: {
    50: string;
    100: string;
    200: string;
    300: string;
    400: string;
    500: string;
    600: string;
    700: string;
    800: string;
    900: string;
  };
  gray: {
    bg50: string;
    bg100: string;
    text600: string;
    text700: string;
    text800: string;
    text900: string;
    border200: string;
    border300: string;
  };
}

/** Application configuration */
export interface AppConfig {
  /** Application name */
  name: string;
  /** Application version */
  version: string;
  /** API base URL */
  apiBaseUrl: string;
  /** Maximum history items to store */
  maxHistoryItems: number;
  /** Default calculation precision */
  defaultPrecision: number;
}

// ============================================================================
// ERROR HANDLING TYPES
// ============================================================================

/** Custom error class for application errors */
export class AppError extends Error {
  public code: string;
  public statusCode?: number;
  public details?: Record<string, unknown>;

  constructor(
    message: string,
    code: string,
    statusCode?: number,
    details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

/** Validation error details */
export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

/** Calculation error details */
export interface CalculationError {
  type: 'validation' | 'computation' | 'overflow' | 'underflow';
  message: string;
  field?: string;
  value?: unknown;
}