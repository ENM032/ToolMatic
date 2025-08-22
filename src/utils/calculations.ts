/**
 * Comprehensive calculation utilities with edge case handling and improved accuracy
 * Handles floating point precision issues and validates mathematical operations
 */

import { 
  sanitizeNumber,
  validateNumberStrict,
  validateNumberRange,
  validatePositiveNumberStrict
} from './validation';
import {
  createCalculationError,
  safeExecute
} from './errorHandling';
import { formatCurrency, DEFAULT_CURRENCY } from '../constants/currencies';
import type {
  PercentageResult,
  SalesResult,
  SavingsResult,
  PercentageCalculationMode
} from '../types';
import {
  MAX_INPUT_VALUE,
  MIN_INPUT_VALUE,
  DEFAULT_PRECISION
} from '../constants';

// Constants for calculation precision and limits
const MAX_SAFE_NUMBER = MAX_INPUT_VALUE;
const MIN_SAFE_NUMBER = MIN_INPUT_VALUE;
const EPSILON = Number.EPSILON;


/**
 * Rounds a number to specified decimal places with proper precision handling
 */
export const roundToPrecision = (num: number, decimalPlaces: number = 2): number => {
  if (!isFinite(num)) return 0;
  
  const factor = Math.pow(10, decimalPlaces);
  return Math.round((num + EPSILON) * factor) / factor;
};

/**
 * Safely converts string to number with validation
 */
export const safeParseNumber = (value: string | number, fieldName: string = 'value'): number => {
  if (typeof value === 'number') {
    if (!isFinite(value)) {
      throw createCalculationError(
        `Invalid number: ${value}`,
        'number_parsing',
        { value, fieldName }
      );
    }
    return value;
  }
  
  const sanitized = sanitizeNumber(value);
  if (sanitized === null) {
    throw createCalculationError(
      `Cannot sanitize '${value}' as a valid number`,
      'number_parsing',
      { value, fieldName }
    );
  }
  const parsed = parseFloat(sanitized.toString());
  
  if (isNaN(parsed) || !isFinite(parsed)) {
    throw createCalculationError(
      `Cannot parse '${value}' as a valid number`,
      'number_parsing',
      { value, sanitized, fieldName }
    );
  }
  
  // Check for safe calculation range
  if (parsed > MAX_SAFE_NUMBER || parsed < MIN_SAFE_NUMBER) {
    throw createCalculationError(
      `Number ${parsed} exceeds safe calculation range (${MIN_SAFE_NUMBER} to ${MAX_SAFE_NUMBER})`,
      'number_range',
      { value: parsed, min: MIN_SAFE_NUMBER, max: MAX_SAFE_NUMBER, fieldName }
    );
  }
  
  return parsed;
};

/**
 * Validates if a number is within acceptable range for calculations
 */
export const isValidCalculationNumber = (num: number): boolean => {
  return isFinite(num) && 
         num >= MIN_SAFE_NUMBER && 
         num <= MAX_SAFE_NUMBER && 
         !isNaN(num);
};

/**
 * Percentage calculation utilities with edge case handling
 */
export class PercentageCalculator {
  /**
   * Calculate percentage of a number (e.g., 25% of 200 = 50)
   */
  static percentageOf(percentage: number | string, value: number | string): PercentageResult {
    return safeExecute(
      () => {
        const p = validateNumberRange(
          safeParseNumber(percentage, 'percentage'),
          0,
          1000,
          'percentage'
        );
        const v = validatePositiveNumberStrict(value, 'value');
        
        const result = (p / 100) * v;
        const roundedResult = roundToPrecision(result, DEFAULT_PRECISION);
        
        return {
          result: roundedResult,
          formatted: `${p}% of ${v} = ${roundedResult}`,
          mode: 'percentage_of' as PercentageCalculationMode,
          inputs: { value1: p, value2: v },
          explanation: `Calculated ${p}% of ${v} by multiplying ${v} × (${p}/100) = ${roundedResult}`,
          timestamp: new Date().toISOString()
        };
      },
      {
        result: 0,
        mode: 'percentage_of' as PercentageCalculationMode,
        inputs: { value1: 0, value2: 0 },
        formatted: '',
        explanation: '',
        timestamp: new Date().toISOString()
      },
      (error) => {
        throw createCalculationError(
          `Failed to calculate percentage: ${error.message}`,
          'percentage_of',
          { percentage, value }
        );
      }
    );
  }
  
  /**
   * Calculate percentage increase (e.g., from 100 to 120 = 20% increase)
   */
  static percentageIncrease(originalValue: number | string, newValue: number | string): PercentageResult {
    return safeExecute(
      () => {
        const original = validatePositiveNumberStrict(originalValue, 'originalValue');
        const newVal = validatePositiveNumberStrict(newValue, 'newValue');
        
        if (original === 0) {
          throw createCalculationError(
            'Cannot calculate percentage increase from zero',
            'percentage_increase',
            { originalValue: original, newValue: newVal }
          );
        }
        
        if (newVal <= original) {
          throw createCalculationError(
            'New value must be greater than original for percentage increase',
            'percentage_increase',
            { originalValue: original, newValue: newVal }
          );
        }
        
        const increase = newVal - original;
        const result = (increase / original) * 100;
        const roundedResult = roundToPrecision(result, DEFAULT_PRECISION);
        
        return {
          result: roundedResult,
          formatted: `${original} increased to ${newVal} = ${roundedResult}% increase`,
          mode: 'percentage_increase' as PercentageCalculationMode,
          inputs: { value1: original, value2: newVal },
          explanation: `Calculated increase: (${newVal} - ${original}) / ${original} × 100 = ${roundedResult}%`,
          timestamp: new Date().toISOString()
        };
      },
      {
        result: 0,
        mode: 'percentage_increase' as PercentageCalculationMode,
        inputs: { value1: 0, value2: 0 },
        formatted: '',
        explanation: '',
        timestamp: new Date().toISOString()
      },
      (error) => {
        throw createCalculationError(
          `Failed to calculate percentage increase: ${error.message}`,
          'percentage_increase',
          { originalValue, newValue }
        );
      }
    );
  }
  
  /**
   * Calculate percentage decrease (e.g., from 120 to 100 = 16.67% decrease)
   */
  static percentageDecrease(originalValue: number | string, newValue: number | string): PercentageResult {
    return safeExecute(
      () => {
        const original = validatePositiveNumberStrict(originalValue, 'originalValue');
        const newVal = validatePositiveNumberStrict(newValue, 'newValue');
        
        if (original === 0) {
          throw createCalculationError(
            'Cannot calculate percentage decrease from zero',
            'percentage_decrease',
            { originalValue: original, newValue: newVal }
          );
        }
        
        if (newVal >= original) {
          throw createCalculationError(
            'New value must be less than original for percentage decrease',
            'percentage_decrease',
            { originalValue: original, newValue: newVal }
          );
        }
        
        const decrease = original - newVal;
        const result = (decrease / original) * 100;
        const roundedResult = roundToPrecision(result, DEFAULT_PRECISION);
        
        return {
          result: roundedResult,
          formatted: `${original} decreased to ${newVal} = ${roundedResult}% decrease`,
          mode: 'percentage_decrease' as PercentageCalculationMode,
          inputs: { value1: original, value2: newVal },
          explanation: `Calculated decrease: (${original} - ${newVal}) / ${original} × 100 = ${roundedResult}%`,
          timestamp: new Date().toISOString()
        };
      },
      {
        result: 0,
        mode: 'percentage_decrease' as PercentageCalculationMode,
        inputs: { value1: 0, value2: 0 },
        formatted: '',
        explanation: '',
        timestamp: new Date().toISOString()
      },
      (error) => {
        throw createCalculationError(
          `Failed to calculate percentage decrease: ${error.message}`,
          'percentage_decrease',
          { originalValue, newValue }
        );
      }
    );
  }
  
  /**
   * Calculate what percentage one number is of another (e.g., 25 is what % of 100 = 25%)
   */
  static whatPercentageIs(value: number | string, total: number | string): PercentageResult {
    return safeExecute(
      () => {
        const val = validatePositiveNumberStrict(value, 'value');
        const tot = validatePositiveNumberStrict(total, 'total');
        
        if (tot === 0) {
          throw createCalculationError(
            'Cannot calculate percentage when total is zero',
            'what_percentage_is',
            { value: val, total: tot }
          );
        }
        
        const result = (val / tot) * 100;
        const roundedResult = roundToPrecision(result, DEFAULT_PRECISION);
        
        return {
          result: roundedResult,
          formatted: `${val} is ${roundedResult}% of ${tot}`,
          mode: 'what_percentage_is' as PercentageCalculationMode,
          inputs: { value1: val, value2: tot },
          explanation: `Calculated: ${val} / ${tot} × 100 = ${roundedResult}%`,
          timestamp: new Date().toISOString()
        };
      },
      {
        result: 0,
        mode: 'what_percentage_is' as PercentageCalculationMode,
        inputs: { value1: 0, value2: 0 },
        formatted: '',
        explanation: '',
        timestamp: new Date().toISOString()
      },
      (error) => {
        throw createCalculationError(
          `Failed to calculate what percentage: ${error.message}`,
          'what_percentage_is',
          { value, total }
        );
      }
    );
  }
}

/**
 * Sales calculation utilities with tax and discount handling
 */
export class SalesCalculator {
  /**
   * Calculate final price after discount and tax
   */
  static calculateFinalPrice(
    originalPrice: number | string,
    discountPercentage: number | string,
    taxPercentage: number | string = 0,
    currency?: string
  ): SalesResult {
    return safeExecute(
      () => {
        const price = validatePositiveNumberStrict(originalPrice, 'originalPrice');
        const discount = validateNumberRange(
          safeParseNumber(discountPercentage, 'discountPercentage'),
          0,
          100,
          'discountPercentage'
        );
        const tax = validateNumberRange(
          safeParseNumber(taxPercentage, 'taxPercentage'),
          0,
          100,
          'taxPercentage'
        );
        
        // Calculate discount amount
        const discountAmount = roundToPrecision((discount / 100) * price, DEFAULT_PRECISION);
        
        // Calculate price after discount
        const priceAfterDiscount = roundToPrecision(price - discountAmount, DEFAULT_PRECISION);
        
        // Calculate tax amount on discounted price
        const taxAmount = roundToPrecision((tax / 100) * priceAfterDiscount, DEFAULT_PRECISION);
        
        // Calculate final price
        const finalPrice = roundToPrecision(priceAfterDiscount + taxAmount, DEFAULT_PRECISION);
        
        const savingsAmount = roundToPrecision(price - finalPrice, DEFAULT_PRECISION);
        const savingsPercentage = roundToPrecision((savingsAmount / price) * 100, DEFAULT_PRECISION);
        const selectedCurrency = currency || DEFAULT_CURRENCY;
        
        return {
          result: finalPrice,
          originalPrice: price,
          discountPercentage: discount,
          discountAmount,
          priceAfterDiscount,
          taxAmount,
          finalPrice,
          totalSavings: savingsAmount,
          effectiveDiscountPercentage: savingsPercentage,
          formatted: `${formatCurrency(price, selectedCurrency)} - ${discount}% discount + ${tax}% tax = ${formatCurrency(finalPrice, selectedCurrency)}`,
          timestamp: new Date().toISOString()
        };
      },
      {
        result: 0,
        originalPrice: 0,
        discountPercentage: 0,
        discountAmount: 0,
        priceAfterDiscount: 0,
        taxAmount: 0,
        finalPrice: 0,
        totalSavings: 0,
        effectiveDiscountPercentage: 0,
        formatted: '',
        timestamp: new Date().toISOString()
      },
      (error) => {
        throw createCalculationError(
          `Failed to calculate final price: ${error.message}`,
          'sales_calculation',
          { originalPrice, discountPercentage, taxPercentage }
        );
      }
    );
  }
  
  /**
   * Calculate savings from discount
   */
  static calculateSavings(originalPrice: number | string, finalPrice: number | string, currency?: string): SavingsResult {
    return safeExecute(
      () => {
        const original = validatePositiveNumberStrict(originalPrice, 'originalPrice');
        const final = validatePositiveNumberStrict(finalPrice, 'finalPrice');
        
        if (final > original) {
          throw createCalculationError(
            'Final price cannot be greater than original price',
            'savings_calculation',
            { originalPrice: original, finalPrice: final }
          );
        }
        
        const savingsAmount = roundToPrecision(original - final, DEFAULT_PRECISION);
        const savingsPercentage = roundToPrecision((savingsAmount / original) * 100, DEFAULT_PRECISION);
        const selectedCurrency = currency || DEFAULT_CURRENCY;
        
        return {
          value1: original,
          value2: final,
          difference: savingsAmount,
          percentageDifference: savingsPercentage,
          comparison: 'savings',
          formatted: `Saved ${formatCurrency(savingsAmount, selectedCurrency)} (${savingsPercentage}%) from ${formatCurrency(original, selectedCurrency)} to ${formatCurrency(final, selectedCurrency)}`,
          explanation: `Savings: ${formatCurrency(original, selectedCurrency)} - ${formatCurrency(final, selectedCurrency)} = ${formatCurrency(savingsAmount, selectedCurrency)} (${savingsPercentage}%)`,
          timestamp: new Date().toISOString()
        };
      },
      {
        value1: 0,
        value2: 0,
        difference: 0,
        percentageDifference: 0,
        comparison: 'savings',
        formatted: '',
        explanation: '',
        timestamp: new Date().toISOString()
      },
      (error) => {
        throw createCalculationError(
          `Failed to calculate savings: ${error.message}`,
          'savings_calculation',
          { originalPrice, finalPrice }
        );
      }
    );
  }
  
  /**
   * Compare multiple discount scenarios
   */
  static compareDiscounts(
    originalPrice: number | string,
    discounts: (number | string)[],
    taxPercentage: number | string = 0,
    currency?: string
  ): SalesResult[] {
    return safeExecute(
      () => {
        const price = validatePositiveNumberStrict(originalPrice, 'originalPrice');
        const tax = validateNumberRange(
          safeParseNumber(taxPercentage, 'taxPercentage'),
          0,
          100,
          'taxPercentage'
        );
        
        if (!Array.isArray(discounts) || discounts.length === 0) {
          throw createCalculationError(
            'Discounts array must contain at least one value',
            'discount_comparison',
            { originalPrice: price, discounts, taxPercentage: tax }
          );
        }
        
        const results = discounts.map(discount => {
          const discountNum = validateNumberRange(
            safeParseNumber(discount, 'discount'),
            0,
            100,
            'discount'
          );
          return this.calculateFinalPrice(price, discountNum, tax, currency);
        });
        
        // Sort by best deal (lowest final price)
        return results.sort((a, b) => a.finalPrice - b.finalPrice);
      },
      [],
      (error) => {
        throw createCalculationError(
          `Failed to compare discounts: ${error.message}`,
          'discount_comparison',
          { originalPrice, discounts, taxPercentage }
        );
      }
    );
  }
}

/**
 * Validation utilities for calculation inputs
 */
export class CalculationValidator {
  /**
   * Validate percentage calculation inputs
   */
  static validatePercentageInputs(
    value: number | string,
    percentage: number | string,
    operation: 'of' | 'increase' | 'decrease' | 'what'
  ): { value: number; percentage: number } {
    return safeExecute(
      () => {
        const val = safeParseNumber(value, 'value');
        const pct = safeParseNumber(percentage, 'percentage');
        
        switch (operation) {
          case 'of':
            validateNumberStrict(val, 'value');
            validateNumberRange(pct, 0, Infinity, 'percentage');
            break;
          case 'what':
            validatePositiveNumberStrict(val, 'value');
            validateNumberStrict(pct, 'percentage');
            break;
          case 'increase':
          case 'decrease':
            validatePositiveNumberStrict(val, 'value');
            if (operation === 'decrease') {
              validateNumberRange(pct, 0, 100, 'percentage');
            } else {
              validateNumberRange(pct, 0, Infinity, 'percentage');
            }
            break;
          default:
            throw createCalculationError(
              `Invalid operation: ${operation}`,
              'operation',
              { operation }
            );
        }
        
        return { value: val, percentage: pct };
      },
      { value: 0, percentage: 0 },
      (error) => {
        throw createCalculationError(
          `Percentage input validation failed: ${error.message}`,
          'percentage_inputs',
          { value, percentage, operation }
        );
      }
    );
  }
  
  /**
   * Validate sales calculation inputs
   */
  static validateSalesInputs(
    originalPrice: number | string,
    discountPercentage: number | string,
    taxPercentage: number | string = 0
  ): { originalPrice: number; discountPercentage: number; taxPercentage: number } {
    return safeExecute(
      () => {
        const price = validatePositiveNumberStrict(originalPrice, 'originalPrice');
        const discount = validateNumberRange(
          safeParseNumber(discountPercentage, 'discountPercentage'),
          0,
          100,
          'discountPercentage'
        );
        const tax = validateNumberRange(
          safeParseNumber(taxPercentage, 'taxPercentage'),
          0,
          100,
          'taxPercentage'
        );
        
        return {
          originalPrice: price,
          discountPercentage: discount,
          taxPercentage: tax
        };
      },
      { originalPrice: 0, discountPercentage: 0, taxPercentage: 0 },
      (error) => {
        throw createCalculationError(
          `Sales input validation failed: ${error.message}`,
          'sales_inputs',
          { originalPrice, discountPercentage, taxPercentage }
        );
      }
    );
  }
}

export default {
  PercentageCalculator,
  SalesCalculator,
  CalculationValidator,
  roundToPrecision,
  safeParseNumber,
  isValidCalculationNumber
};