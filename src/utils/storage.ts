import type { CalculationHistoryItem, PercentageCalculationRequest, SalesDiscountRequest, PercentageCalculationResponse, SalesDiscountResponse } from '../types/api';
import { APP_CONFIG, DEFAULT_PREFERENCES, STORAGE_KEYS } from '../constants';
import { formatCurrency, DEFAULT_CURRENCY } from '../constants/currencies';
import { sanitizeString, validateStorageData } from './validation';
import { generateSecureId } from './security';

const MAX_HISTORY_ITEMS = APP_CONFIG.maxHistoryItems;

export class StorageService {
  // Generic storage methods
  private static setItem(key: string, value: unknown): void {
    try {
      // Validate data before saving
      if (!validateStorageData(value)) {
        console.error('Invalid data provided for storage:', key);
        return;
      }

      // Sanitize string values in the data
      const sanitizedValue = this.sanitizeStorageValue(value);
      
      localStorage.setItem(key, JSON.stringify(sanitizedValue));
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  }

  private static getItem<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error('Failed to read from localStorage:', error);
      return defaultValue;
    }
  }

  private static removeItem(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Failed to remove from localStorage:', error);
    }
  }

  // Calculation History Management
  static getCalculationHistory(): CalculationHistoryItem[] {
    return this.getItem(STORAGE_KEYS.PERCENTAGE_HISTORY, []);
  }

  static addCalculationToHistory(
    type: 'percentage' | 'sales_discount',
    inputs: PercentageCalculationRequest | SalesDiscountRequest,
    result: PercentageCalculationResponse | SalesDiscountResponse,
    currency?: string
  ): void {
    try {
      const history = this.getCalculationHistory();
      
      // Sanitize the item data
      const sanitizedInputs = this.sanitizeInputs(inputs);
      const sanitizedType = sanitizeString(type);
      const title = this.generateCalculationTitle(type, inputs, result, currency);
      
      const newItem: CalculationHistoryItem = {
        id: generateSecureId(),
        type: sanitizedType as 'percentage' | 'sales_discount',
        timestamp: new Date().toISOString(),
        inputs: sanitizedInputs,
        result,
        title: sanitizeString(title),
      };

      // Add to beginning of array (most recent first)
      history.unshift(newItem);

      // Limit history size
      if (history.length > MAX_HISTORY_ITEMS) {
        history.splice(MAX_HISTORY_ITEMS);
      }

      this.setItem(STORAGE_KEYS.PERCENTAGE_HISTORY, history);
    } catch (error) {
      console.error('Failed to add calculation to history:', error);
    }
  }

  static removeCalculationFromHistory(id: string): void {
    const history = this.getCalculationHistory();
    const filteredHistory = history.filter(item => item.id !== id);
    this.setItem(STORAGE_KEYS.PERCENTAGE_HISTORY, filteredHistory);
  }

  static clearCalculationHistory(): void {
    this.removeItem(STORAGE_KEYS.PERCENTAGE_HISTORY);
  }

  static getCalculationsByType(type: 'percentage' | 'sales_discount'): CalculationHistoryItem[] {
    const history = this.getCalculationHistory();
    return history.filter(item => item.type === type);
  }

  static getRecentCalculations(limit: number = 5): CalculationHistoryItem[] {
    const history = this.getCalculationHistory();
    return history.slice(0, limit);
  }

  // User Preferences Management
  static getUserPreferences(): Record<string, unknown> {
    const stored = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
    if (!stored) return DEFAULT_PREFERENCES;
    
    try {
      const parsed = JSON.parse(stored);
      return parsed ? { ...DEFAULT_PREFERENCES, ...(parsed as Record<string, unknown>) } : DEFAULT_PREFERENCES;
    } catch {
      return DEFAULT_PREFERENCES;
    }
  }

  static setUserPreference(key: string, value: unknown): void {
    const preferences = this.getUserPreferences();
    preferences[key] = value;
    this.setItem(STORAGE_KEYS.USER_PREFERENCES, preferences);
  }

  static setUserPreferences(preferences: Record<string, unknown>): void {
    try {
      const current = this.getUserPreferences();
      
      // Sanitize preference values
      const sanitizedPreferences: Record<string, unknown> = {};
      
      for (const [key, value] of Object.entries(preferences)) {
        if (typeof value === 'string') {
          sanitizedPreferences[sanitizeString(key)] = sanitizeString(value);
        } else if (typeof value === 'number') {
          // Validate numeric preferences
          sanitizedPreferences[sanitizeString(key)] = Math.max(0, Math.min(100, Number(value)));
        } else {
          sanitizedPreferences[sanitizeString(key)] = Boolean(value);
        }
      }
      
      const updated = { ...current, ...sanitizedPreferences };
      this.setItem(STORAGE_KEYS.USER_PREFERENCES, updated);
    } catch (error) {
      console.error('Failed to update user preferences:', error);
    }
  }

  static clearUserPreferences(): void {
    this.removeItem(STORAGE_KEYS.USER_PREFERENCES);
  }

  // Utility Methods

  /**
   * Sanitizes storage values recursively
   */
  private static sanitizeStorageValue(value: unknown): unknown {
    if (typeof value === 'string') {
      return sanitizeString(value);
    }
    
    if (Array.isArray(value)) {
      return value.map(item => this.sanitizeStorageValue(item));
    }
    
    if (value && typeof value === 'object') {
      const sanitized: Record<string, unknown> = {};
      for (const [key, val] of Object.entries(value)) {
        sanitized[sanitizeString(key)] = this.sanitizeStorageValue(val);
      }
      return sanitized;
    }
    
    return value;
  }

  /**
   * Sanitizes calculation inputs
   */
  private static sanitizeInputs(inputs: PercentageCalculationRequest | SalesDiscountRequest): PercentageCalculationRequest | SalesDiscountRequest {
    // Create a copy and sanitize string values if any
    const sanitized = { ...inputs };
    
    // For now, just return the inputs as they should already be validated
    // In the future, we could add specific sanitization for each field
    return sanitized;
  }

  private static generateCalculationTitle(
    type: 'percentage' | 'sales_discount',
    inputs: PercentageCalculationRequest | SalesDiscountRequest,
    result: PercentageCalculationResponse | SalesDiscountResponse,
    currency?: string
  ): string {
    if (type === 'percentage') {
      const percentageInputs = inputs as PercentageCalculationRequest;
      const percentageResult = result as PercentageCalculationResponse;
      
      switch (percentageInputs.calculationType) {
        case 'find_percentage':
          return `${percentageInputs.value} is ${percentageResult.result}% of ${percentageInputs.percentage}`;
        case 'find_value':
          return `${percentageInputs.percentage}% of ${percentageInputs.value} = ${percentageResult.result}`;
        case 'find_total':
          return `If ${percentageInputs.value} is ${percentageInputs.percentage}%, total = ${percentageResult.result}`;
        default:
          return 'Percentage Calculation';
      }
    } else {
      const salesInputs = inputs as SalesDiscountRequest;
      const salesResult = result as SalesDiscountResponse;
      
      const selectedCurrency = currency || DEFAULT_CURRENCY;
      return `${formatCurrency(salesInputs.originalPrice, selectedCurrency)} - ${salesInputs.discountPercentage}% = ${formatCurrency(salesResult.finalPrice || 0, selectedCurrency)}`;
    }
  }

  // Storage Statistics
  static getStorageStats(): { historyCount: number; storageUsed: string } {
    const history = this.getCalculationHistory();
    const storageUsed = this.calculateStorageUsage();
    
    return {
      historyCount: history.length,
      storageUsed,
    };
  }

  private static calculateStorageUsage(): string {
    let totalSize = 0;
    
    for (const key in localStorage) {
      if (Object.prototype.hasOwnProperty.call(localStorage, key) && key.startsWith('toolmatic_')) {
        totalSize += localStorage[key].length;
      }
    }
    
    // Convert bytes to KB
    return `${(totalSize / 1024).toFixed(2)} KB`;
  }

  // Data Export/Import
  static exportData(): string {
    try {
      const data = {
        history: this.getCalculationHistory(),
        preferences: this.getUserPreferences(),
        exportDate: new Date().toISOString(),
        version: '1.0.0',
      };
      
      // Validate export data
      if (!validateStorageData(data)) {
        throw new Error('Export data validation failed');
      }
      
      return JSON.stringify(data, null, 2);
    } catch (error) {
      console.error('Failed to export data:', error);
      throw new Error('Export failed: Invalid data');
    }
  }

  static importData(jsonData: string): boolean {
    try {
      // Sanitize input string
      const sanitizedJson = sanitizeString(jsonData);
      const data = JSON.parse(sanitizedJson);
      
      // Validate imported data structure
      if (!data || typeof data !== 'object') {
        throw new Error('Invalid data format');
      }
      
      // Validate and import history
      if (data.history && Array.isArray(data.history)) {
        // Sanitize each history item
        const sanitizedHistory = data.history
          .filter((item: unknown) => item && typeof item === 'object')
          .map((item: CalculationHistoryItem) => ({
            ...item,
            id: generateSecureId(), // Generate new secure IDs
            type: sanitizeString(item.type || ''),
            title: sanitizeString(item.title || ''),
            inputs: this.sanitizeInputs(item.inputs as PercentageCalculationRequest | SalesDiscountRequest),
          }))
          .slice(0, MAX_HISTORY_ITEMS); // Limit to max items
        
        if (validateStorageData(sanitizedHistory)) {
          this.setItem(STORAGE_KEYS.PERCENTAGE_HISTORY, sanitizedHistory);
        }
      }
      
      // Validate and import preferences
      if (data.preferences && typeof data.preferences === 'object') {
        const sanitizedPreferences = {
          ...DEFAULT_PREFERENCES,
          ...(this.sanitizeStorageValue(data.preferences) as Record<string, unknown>),
        };
        
        if (validateStorageData(sanitizedPreferences)) {
          this.setItem(STORAGE_KEYS.USER_PREFERENCES, sanitizedPreferences);
        }
      }
      
      return true;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }
}

// Export convenience functions
export const {
  getCalculationHistory,
  addCalculationToHistory,
  removeCalculationFromHistory,
  clearCalculationHistory,
  getCalculationsByType,
  getRecentCalculations,
  getUserPreferences,
  setUserPreference,
  getStorageStats,
  exportData,
  importData,
} = StorageService;