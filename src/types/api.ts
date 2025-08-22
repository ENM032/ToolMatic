// API Request Types
export interface PercentageCalculationRequest {
  calculationType: 'find_percentage' | 'find_value' | 'find_total';
  value: number;
  percentage: number;
}

export interface SalesDiscountRequest {
  originalPrice: number;
  discountPercentage: number;
  taxPercentage?: number;
}

// API Response Types
export interface PercentageCalculationResponse {
  result: number;
  formula: string;
  explanation: string;
  success: boolean;
  errorMessage?: string;
}

export interface SalesDiscountResponse {
  originalPrice: number;
  discountAmount: number;
  discountedPrice: number;
  taxAmount?: number | null;
  finalPrice: number;
  totalSavings: number;
  formula: string;
  success: boolean;
  errorMessage?: string;
}

// Calculation History Types
export interface CalculationHistoryItem {
  id: string;
  type: 'percentage' | 'sales_discount';
  timestamp: string;
  inputs: PercentageCalculationRequest | SalesDiscountRequest;
  result: PercentageCalculationResponse | SalesDiscountResponse;
  title: string;
}

// UI State Types
export interface CalculatorState {
  isLoading: boolean;
  error: string | null;
  result: PercentageCalculationResponse | SalesDiscountResponse | null;
}

// Navigation Types
export interface NavigationItem {
  path: string;
  label: string;
  icon: string;
  description: string;
}

// Common Types
export interface ApiError {
  message: string;
  status?: number;
}

export interface ValidationError {
  field: string;
  message: string;
}