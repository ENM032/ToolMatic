import { APP_CONFIG } from '../constants';
import { sanitizeNumber } from './validation';
import {
  rateLimiter,
  generateSecureId,
} from './security';
import type {
  PercentageCalculationRequest,
  PercentageCalculationResponse,
  SalesDiscountRequest,
  SalesDiscountResponse,
} from '../types/api';
import type { ApiResponse } from '../types';

class ApiService {
  private baseURL: string;

  constructor() {
    this.baseURL = APP_CONFIG.apiBaseUrl;
  }
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error instanceof Error ? error : new Error('Unknown API error');
    }
  }

  // Percentage Calculator API
  async calculatePercentage(
    request: PercentageCalculationRequest
  ): Promise<ApiResponse<PercentageCalculationResponse>> {
    try {
      // Rate limiting check
      const clientId = 'percentage_calc';
      if (!rateLimiter.isAllowed(clientId)) {
        return {
          success: false,
          message: 'Too many requests. Please try again later.',
          data: null,
          timestamp: new Date().toISOString(),
        };
      }

      // Create a copy for sanitization
      const sanitizedRequest = { ...request };
      
      // Sanitize numeric inputs
      if (sanitizedRequest.value !== undefined) {
        const sanitizedValue = sanitizeNumber(sanitizedRequest.value);
        if (sanitizedValue === null) {
          return {
          success: false,
          message: 'Invalid value provided',
          data: null,
          timestamp: new Date().toISOString(),
        };
        }
        sanitizedRequest.value = sanitizedValue;
      }

      if (sanitizedRequest.percentage !== undefined) {
        const sanitizedPercentage = sanitizeNumber(sanitizedRequest.percentage);
        if (sanitizedPercentage === null) {
          return {
            success: false,
            message: 'Invalid percentage provided',
            data: null,
            timestamp: new Date().toISOString(),
          };
        }
        sanitizedRequest.percentage = sanitizedPercentage;
      }

      const response = await fetch(`${this.baseURL}/percentage/calculate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Request-ID': generateSecureId(),
        },
        body: JSON.stringify(sanitizedRequest),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return {
        success: true,
        data,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
          success: false,
          message: error instanceof Error ? error.message : 'Unknown error occurred',
          data: null,
          timestamp: new Date().toISOString(),
        };
    }
  }

  async getPercentageCalculationTypes(): Promise<string[]> {
    return this.request<string[]>('/percentage/types');
  }

  async checkPercentageHealth(): Promise<{ status: string; timestamp: string }> {
    return this.request<{ status: string; timestamp: string }>('/percentage/health');
  }

  // Sales Calculator API
  async calculateSalesDiscount(
    request: SalesDiscountRequest
  ): Promise<ApiResponse<SalesDiscountResponse>> {
    try {
      // Rate limiting check
      const clientId = 'sales_calc';
      if (!rateLimiter.isAllowed(clientId)) {
        return {
          success: false,
          message: 'Too many requests. Please try again later.',
          data: null,
          timestamp: new Date().toISOString(),
        };
      }

      // Create a copy for sanitization
      const sanitizedRequest = { ...request };
      
      // Sanitize numeric inputs
      if (sanitizedRequest.originalPrice !== undefined) {
        const sanitizedPrice = sanitizeNumber(sanitizedRequest.originalPrice);
        if (sanitizedPrice === null || sanitizedPrice < 0) {
          return {
            success: false,
            message: 'Invalid original price provided',
            data: null,
            timestamp: new Date().toISOString(),
          };
        }
        sanitizedRequest.originalPrice = sanitizedPrice;
      }

      if (sanitizedRequest.discountPercentage !== undefined) {
        const sanitizedDiscount = sanitizeNumber(sanitizedRequest.discountPercentage);
        if (sanitizedDiscount === null || sanitizedDiscount < 0 || sanitizedDiscount > 100) {
          return {
            success: false,
            message: 'Invalid discount percentage provided',
            data: null,
            timestamp: new Date().toISOString(),
          };
        }
        sanitizedRequest.discountPercentage = sanitizedDiscount;
      }

      const response = await fetch(`${this.baseURL}/sales/discount`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Request-ID': generateSecureId(),
        },
        body: JSON.stringify(sanitizedRequest),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return {
        success: true,
        data,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error occurred',
        data: null,
        timestamp: new Date().toISOString(),
      };
    }
  }

  async compareDiscounts(request: SalesDiscountRequest): Promise<SalesDiscountResponse[]> {
    return this.request<SalesDiscountResponse[]>('/sales/compare', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async getCommonDiscounts(): Promise<{ discounts: number[]; taxRates: number[] }> {
    return this.request<{ discounts: number[]; taxRates: number[] }>('/sales/common-discounts');
  }

  async checkSalesHealth(): Promise<{ status: string; timestamp: string }> {
    return this.request<{ status: string; timestamp: string }>('/sales/health');
  }
}

// Create and export a singleton instance
export const apiService = new ApiService();

// Export individual functions for easier importing
export const {
  calculatePercentage,
  getPercentageCalculationTypes,
  checkPercentageHealth,
  calculateSalesDiscount,
  compareDiscounts,
  getCommonDiscounts,
  checkSalesHealth,
} = apiService;