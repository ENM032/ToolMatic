import { useState } from 'react';
import { History, RotateCcw } from 'lucide-react';
import type { SalesDiscountRequest, SalesDiscountResponse, CalculationHistoryItem } from '../types/api';
import { calculateSalesDiscount } from '../utils/api';
import { StorageService } from '../utils/storage';
import { APP_CONFIG, TAX_RATE_OPTIONS, DEFAULT_TAX_RATE, MIN_PERCENTAGE, MAX_PERCENTAGE, MIN_PRICE } from '../constants';
import { useCurrency } from '../contexts/CurrencyContext';
import { formatCurrency } from '../constants/currencies';
import { generateSecureId } from '../utils/security';

interface CalculationState {
  originalPrice: string;
  discountPercentage: string;
  taxRate: string;
  result: SalesDiscountResponse | null;
  isLoading: boolean;
  error: string | null;
}

interface ComparisonState {
  originalPrice: string;
  taxRate: string;
  discounts: string[];
  results: SalesDiscountResponse[];
  isLoading: boolean;
  error: string | null;
}

export function SalesCalculatorPage() {
  const [mode, setMode] = useState<'single' | 'comparison'>('single');
  const { selectedCurrency } = useCurrency();

  const [singleState, setSingleState] = useState<CalculationState>({
    originalPrice: '',
    discountPercentage: '',
    taxRate: DEFAULT_TAX_RATE,
    result: null,
    isLoading: false,
    error: null
  });
  
  const [comparisonState, setComparisonState] = useState<ComparisonState>({
    originalPrice: '',
    discounts: ['10', '15', '20'],
    taxRate: '8.25',
    results: [],
    isLoading: false,
    error: null
  });

  const [history, setHistory] = useState<CalculationHistoryItem[]>([]);

  const commonDiscounts = [5, 10, 15, 20, 25, 30, 40, 50];


  const handleSingleInputChange = (field: keyof CalculationState, value: string) => {
    if (field === 'originalPrice' || field === 'discountPercentage' || field === 'taxRate') {
      // Allow only numbers and decimal points
      if (value === '' || /^\d*\.?\d*$/.test(value)) {
        setSingleState(prev => ({
          ...prev,
          [field]: value,
          error: null
        }));
      }
    }
  };

  const handleComparisonInputChange = (field: 'originalPrice' | 'taxRate', value: string) => {
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setComparisonState(prev => ({
        ...prev,
        [field]: value,
        error: null
      }));
    }
  };

  const handleDiscountChange = (index: number, value: string) => {
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setComparisonState(prev => ({
        ...prev,
        discounts: prev.discounts.map((discount, i) => i === index ? value : discount),
        error: null
      }));
    }
  };

  const addDiscountField = () => {
    if (comparisonState.discounts.length < 6) {
      setComparisonState(prev => ({
        ...prev,
        discounts: [...prev.discounts, '']
      }));
    }
  };

  const removeDiscountField = (index: number) => {
    if (comparisonState.discounts.length > 1) {
      setComparisonState(prev => ({
        ...prev,
        discounts: prev.discounts.filter((_, i) => i !== index)
      }));
    }
  };

  const handleSingleCalculate = async () => {
    if (!singleState.originalPrice || !singleState.discountPercentage) {
      setSingleState(prev => ({ ...prev, error: 'Please enter original price and discount percentage' }));
      return;
    }

    const price = parseFloat(singleState.originalPrice);
    const discount = parseFloat(singleState.discountPercentage);
    const tax = parseFloat(singleState.taxRate) || 0;

    if (isNaN(price) || isNaN(discount) || isNaN(tax)) {
      setSingleState(prev => ({ ...prev, error: 'Please enter valid numbers' }));
      return;
    }

    if (price <= MIN_PRICE) {
      setSingleState(prev => ({ ...prev, error: 'Original price must be greater than 0' }));
      return;
    }

    if (discount < MIN_PERCENTAGE || discount > MAX_PERCENTAGE) {
      setSingleState(prev => ({ ...prev, error: `Discount percentage must be between ${MIN_PERCENTAGE} and ${MAX_PERCENTAGE}` }));
      return;
    }

    setSingleState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const request: SalesDiscountRequest = {
        originalPrice: price,
        discountPercentage: discount,
        taxPercentage: tax
      };

      const response = await calculateSalesDiscount(request);
      
      if (!response.success) {
        setSingleState(prev => ({
          ...prev,
          isLoading: false,
          error: response.message || 'Calculation failed'
        }));
        return;
      }
      
      setSingleState(prev => ({ ...prev, result: response.data!, isLoading: false }));
      
      // Add to history
      StorageService.addCalculationToHistory('sales_discount', request, response.data!);
      
      // Update local history display
      const historyItem: CalculationHistoryItem = {
        id: generateSecureId(),
        type: 'sales_discount',
        timestamp: new Date().toISOString(),
        inputs: request,
        result: response.data!,
        title: `${formatCurrency(price, selectedCurrency)} - ${discount}% = ${formatCurrency(response.data?.finalPrice || 0, selectedCurrency)}`
      };
      setHistory(prev => [historyItem, ...prev.slice(0, 4)]);
    } catch (error) {
      setSingleState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Calculation failed'
      }));
    }
  };

  const handleComparisonCalculate = async () => {
    if (!comparisonState.originalPrice) {
      setComparisonState(prev => ({ ...prev, error: 'Please enter original price' }));
      return;
    }

    const validDiscounts = comparisonState.discounts.filter(d => d.trim() !== '');
    if (validDiscounts.length === 0) {
      setComparisonState(prev => ({ ...prev, error: 'Please enter at least one discount percentage' }));
      return;
    }

    const price = parseFloat(comparisonState.originalPrice);
    const tax = parseFloat(comparisonState.taxRate) || 0;
    const discounts = validDiscounts.map(d => parseFloat(d));

    if (isNaN(price) || isNaN(tax) || discounts.some(d => isNaN(d))) {
      setComparisonState(prev => ({ ...prev, error: 'Please enter valid numbers' }));
      return;
    }

    if (price <= MIN_PRICE) {
      setComparisonState(prev => ({ ...prev, error: 'Original price must be greater than 0' }));
      return;
    }

    if (discounts.some(d => d < MIN_PERCENTAGE || d > MAX_PERCENTAGE)) {
      setComparisonState(prev => ({ ...prev, error: `All discount percentages must be between ${MIN_PERCENTAGE} and ${MAX_PERCENTAGE}` }));
      return;
    }

    setComparisonState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // For comparison, we'll call the API multiple times since it expects single requests
      const responses: SalesDiscountResponse[] = [];
      for (const discount of discounts) {
        const request: SalesDiscountRequest = {
          originalPrice: price,
          discountPercentage: discount,
          taxPercentage: tax
        };
        const response = await calculateSalesDiscount(request);
        
        if (!response.success) {
          setComparisonState(prev => ({
            ...prev,
            isLoading: false,
            error: response.message || 'Calculation failed'
          }));
          return;
        }
        
        if (response.success && response.data) {
          responses.push(response.data);
        }
      }
      
      setComparisonState(prev => ({ ...prev, results: responses, isLoading: false }));
      
      // Add best deal to history
      const bestDeal = responses.reduce((best: SalesDiscountResponse, current: SalesDiscountResponse) => 
        (current.finalPrice || 0) < (best.finalPrice || 0) ? current : best
      );
      
      // Add best deal to history
       const bestRequest: SalesDiscountRequest = {
         originalPrice: price,
         discountPercentage: bestDeal.discountAmount ? (bestDeal.discountAmount / price) * 100 : discounts[0],
         taxPercentage: tax
       };
       StorageService.addCalculationToHistory('sales_discount', bestRequest, bestDeal);
    } catch (error) {
      setComparisonState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Calculation failed'
      }));
    }
  };

  const handleReset = () => {
    if (mode === 'single') {
      setSingleState({
        originalPrice: '',
        discountPercentage: '',
        taxRate: DEFAULT_TAX_RATE,
        result: null,
        isLoading: false,
        error: null
      });
    } else {
      setComparisonState({
        originalPrice: '',
        discounts: ['10', '15', '20'],
        taxRate: DEFAULT_TAX_RATE,
        results: [],
        isLoading: false,
        error: null
      });
    }
  };

  const setQuickDiscount = (discount: number) => {
    if (mode === 'single') {
      setSingleState(prev => ({ ...prev, discountPercentage: discount.toString() }));
    }
  };

  const setQuickTaxRate = (rate: string) => {
    if (mode === 'single') {
      setSingleState(prev => ({ ...prev, taxRate: rate }));
    } else {
      setComparisonState(prev => ({ ...prev, taxRate: rate }));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Sales Discount Calculator</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Calculate final prices after discounts and taxes. Compare multiple discount scenarios to find the best deal.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-lg p-1 shadow-sm border">
            <button
              onClick={() => setMode('single')}
              className={`px-6 py-2 rounded-md font-medium transition-all duration-200 ${
                mode === 'single'
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Single Calculation
            </button>
            <button
              onClick={() => setMode('comparison')}
              className={`px-6 py-2 rounded-md font-medium transition-all duration-200 ${
                mode === 'comparison'
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Compare Discounts
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <div className="space-y-6">
              {/* Common Discounts */}
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Discounts</h3>
                <div className="grid grid-cols-2 gap-2">
                  {commonDiscounts.map((discount) => (
                    <button
                      key={discount}
                      onClick={() => setQuickDiscount(discount)}
                      className="btn btn-outline text-sm"
                      disabled={mode === 'comparison'}
                    >
                      {discount}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Common Tax Rates */}
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Tax Rates</h3>
                <div className="space-y-2">
                  {TAX_RATE_OPTIONS.map((taxRate) => (
                    <button
                        key={taxRate.value}
                        onClick={() => setQuickTaxRate(taxRate.value)}
                        className="w-full text-left p-2 rounded-lg border hover:bg-gray-50 transition-colors"
                      >
                        <div className="font-medium text-gray-900">{taxRate.label}</div>
                        <div className="text-sm text-gray-600">{taxRate.value}%</div>
                      </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Calculator */}
          <div className="lg:col-span-2">
            {mode === 'single' ? (
              /* Single Calculation */
              <div className="card">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Single Discount Calculation</h2>
                  <button
                    onClick={handleReset}
                    className="btn btn-outline"
                    disabled={singleState.isLoading}
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Original Price ($)
                    </label>
                    <input
                      type="text"
                      value={singleState.originalPrice}
                      onChange={(e) => handleSingleInputChange('originalPrice', e.target.value)}
                      placeholder="e.g., 100.00"
                      className="input"
                      disabled={singleState.isLoading}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Discount (%)
                    </label>
                    <input
                      type="text"
                      value={singleState.discountPercentage}
                      onChange={(e) => handleSingleInputChange('discountPercentage', e.target.value)}
                      placeholder="e.g., 20"
                      className="input"
                      disabled={singleState.isLoading}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tax Rate (%)
                    </label>
                    <input
                      type="text"
                      value={singleState.taxRate}
                      onChange={(e) => handleSingleInputChange('taxRate', e.target.value)}
                      placeholder="e.g., 8.25"
                      className="input"
                      disabled={singleState.isLoading}
                    />
                  </div>
                </div>

                <button
                  onClick={handleSingleCalculate}
                  disabled={singleState.isLoading || !singleState.originalPrice || !singleState.discountPercentage}
                  className="btn btn-primary w-full mb-6"
                >
                  {singleState.isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Calculating...
                    </div>
                  ) : (
                    <>Calculate Final Price</>
                  )}
                </button>

                {/* Error Display */}
                {singleState.error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                    <p className="text-red-800">{singleState.error}</p>
                  </div>
                )}

                {/* Result Display */}
                {singleState.result && (
                  <div className="bg-blue-50 border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Calculation Breakdown</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-green-700">Original Price:</span>
                        <span className="font-semibold">${singleState.result.originalPrice?.toFixed(APP_CONFIG.defaultPrecision) || '0.00'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-green-700">Discount ({singleState.discountPercentage}%):</span>
                        <span className="font-semibold text-red-600">-${singleState.result.discountAmount?.toFixed(APP_CONFIG.defaultPrecision) || '0.00'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-green-700">Price After Discount:</span>
                        <span className="font-semibold">${singleState.result.discountedPrice?.toFixed(APP_CONFIG.defaultPrecision) || '0.00'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-green-700">Tax ({singleState.taxRate}%):</span>
                        <span className="font-semibold">${singleState.result.taxAmount?.toFixed(APP_CONFIG.defaultPrecision) || '0.00'}</span>
                      </div>
                      <div className="border-t pt-3">
                        <div className="flex justify-between items-center">
                          <span className="text-lg font-semibold text-green-900">Final Price:</span>
                          <span className="text-2xl font-bold text-gray-900">${singleState.result.finalPrice?.toFixed(APP_CONFIG.defaultPrecision) || '0.00'}</span>
                        </div>
                      </div>
                      <div className="text-sm text-green-600">
                        You save ${singleState.result.discountAmount?.toFixed(APP_CONFIG.defaultPrecision) || '0.00'} ({singleState.discountPercentage}%)
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Comparison Mode */
              <div className="card">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Compare Multiple Discounts</h2>
                  <button
                    onClick={handleReset}
                    className="btn btn-outline"
                    disabled={comparisonState.isLoading}
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Original Price ($)
                    </label>
                    <input
                      type="text"
                      value={comparisonState.originalPrice}
                      onChange={(e) => handleComparisonInputChange('originalPrice', e.target.value)}
                      placeholder="e.g., 100.00"
                      className="input"
                      disabled={comparisonState.isLoading}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tax Rate (%)
                    </label>
                    <input
                      type="text"
                      value={comparisonState.taxRate}
                      onChange={(e) => handleComparisonInputChange('taxRate', e.target.value)}
                      placeholder="e.g., 8.25"
                      className="input"
                      disabled={comparisonState.isLoading}
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-gray-700">
                      Discount Percentages to Compare
                    </label>
                    <button
                      onClick={addDiscountField}
                      className="btn btn-outline text-sm"
                      disabled={comparisonState.discounts.length >= 6 || comparisonState.isLoading}
                    >
                      Add Discount
                    </button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {comparisonState.discounts.map((discount, index) => (
                      <div key={index} className="flex">
                        <input
                          type="text"
                          value={discount}
                          onChange={(e) => handleDiscountChange(index, e.target.value)}
                          placeholder={`Discount ${index + 1}%`}
                          className="input flex-1"
                          disabled={comparisonState.isLoading}
                        />
                        {comparisonState.discounts.length > 1 && (
                          <button
                            onClick={() => removeDiscountField(index)}
                            className="ml-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            disabled={comparisonState.isLoading}
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleComparisonCalculate}
                  disabled={comparisonState.isLoading || !comparisonState.originalPrice}
                  className="btn btn-primary w-full mb-6"
                >
                  {comparisonState.isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Comparing...
                    </div>
                  ) : (
                    <>Compare Discounts</>
                  )}
                </button>

                {/* Error Display */}
                {comparisonState.error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                    <p className="text-red-800">{comparisonState.error}</p>
                  </div>
                )}

                {/* Comparison Results */}
                {comparisonState.results.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Comparison Results</h3>
                    <div className="grid gap-4">
                      {comparisonState.results
                        .sort((a, b) => (a.finalPrice || 0) - (b.finalPrice || 0))
                        .map((result, index) => (
                        <div
                          key={index}
                          className={`p-4 rounded-lg border-2 ${
                            index === 0
                              ? 'border-green-500 bg-green-50'
                              : 'border-gray-200 bg-white'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center">
                              <span className={`font-semibold ${
                                index === 0 ? 'text-green-900' : 'text-gray-900'
                              }`}>
                                {comparisonState.discounts[index]}% Discount
                              </span>
                              {index === 0 && (
                                <span className="ml-2 px-2 py-1 bg-green-500 text-white text-xs rounded-full">
                                  Best Deal
                                </span>
                              )}
                            </div>
                            <span className={`text-xl font-bold ${
                              index === 0 ? 'text-green-800' : 'text-gray-800'
                            }`}>
                              ${result.finalPrice?.toFixed(2) || '0.00'}
                            </span>
                          </div>
                          <div className="text-sm text-gray-600">
                            Save ${result.discountAmount?.toFixed(2) || '0.00'} • After tax: ${result.finalPrice?.toFixed(2) || '0.00'}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Recent Calculations */}
            {history.length > 0 && (
              <div className="card mt-6">
                <div className="flex items-center mb-4">
                  <History className="w-5 h-5 text-gray-500 mr-2" />
                  <h3 className="text-lg font-semibold text-gray-900">Recent Calculations</h3>
                </div>
                <div className="space-y-2">
                  {history.map((calc, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-700">
                        ${(calc.result as SalesDiscountResponse).originalPrice?.toFixed(2) || '0.00'} - {(calc.inputs as SalesDiscountRequest).discountPercentage || 0}% discount
                      </span>
                      <span className="font-semibold text-blue-600">
                        ${(calc.result as SalesDiscountResponse).finalPrice?.toFixed(2) || '0.00'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesCalculatorPage;