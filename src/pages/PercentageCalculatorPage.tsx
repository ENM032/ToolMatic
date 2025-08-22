import { useState, useEffect, useCallback, useMemo, memo } from 'react';
import { Calculator, History, RotateCcw, TrendingUp, TrendingDown, Percent, Trash2 } from 'lucide-react';
import { APP_CONFIG } from '../constants';
import { PercentageCalculator, CalculationValidator } from '../utils/calculations';
import type { PercentageResult, PercentageCalculationMode } from '../types';
// Removed unused imports: HistoryItem, useNotifications
import AccessibleInput from '../components/ui/AccessibleInput';
import AccessibleButton from '../components/ui/AccessibleButton';
import { useKeyboardNavigation } from '../hooks/useKeyboardNavigation';
import { useFormValidation, validationRules } from '../hooks/useFormValidation';
import { useSuccessNotification, useErrorNotification } from '../components/ui/NotificationSystem';

type CalculationMode = 'percentage_of' | 'percentage_increase' | 'percentage_decrease' | 'find_percentage';

interface CalculationState {
  mode: CalculationMode;
  value1: string;
  value2: string;
  result: number | null;
  isLoading: boolean;
  error: string | null;
}

const PercentageCalculatorPage = memo(() => {
  const [state, setState] = useState<CalculationState>({
    mode: 'percentage_of',
    value1: '',
    value2: '',
    result: null,
    isLoading: false,
    error: null
  });

  interface HistoryItem {
    mode: CalculationMode;
    value1: number;
    value2: number;
    result: number;
    timestamp: string;
  }

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  
  // Notification hooks
  const showSuccess = useSuccessNotification();
  const showError = useErrorNotification();

  const calculationModes = useMemo(() => [
    {
      id: 'percentage_of' as CalculationMode,
      title: 'Percentage of a Number',
      description: 'Calculate X% of Y',
      icon: Percent,
      example: '25% of 200 = 50'
    },
    {
      id: 'percentage_increase' as CalculationMode,
      title: 'Percentage Increase',
      description: 'Calculate percentage increase from X to Y',
      icon: TrendingUp,
      example: 'From 100 to 120 = 20% increase'
    },
    {
      id: 'percentage_decrease' as CalculationMode,
      title: 'Percentage Decrease',
      description: 'Calculate percentage decrease from X to Y',
      icon: TrendingDown,
      example: 'From 120 to 100 = 16.67% decrease'
    },
    {
      id: 'find_percentage' as CalculationMode,
      title: 'Find Percentage',
      description: 'Find what percentage X is of Y',
      icon: Calculator,
      example: '50 is 25% of 200'
    }
  ], []);

  const handleModeChange = useCallback((mode: CalculationMode) => {
    setState(prev => ({
      ...prev,
      mode,
      value1: '',
      value2: '',
      result: null,
      error: null
    }));
  }, []);

  // Removed unused handleInputChange function

  // Form validation schema
  const validationSchema = useMemo(() => {
    const baseSchema = {
      value1: {
        rules: [
          validationRules.positiveNumber('Please enter a valid positive number'),
          validationRules.max(1000000, 'Value cannot exceed 1,000,000')
        ],
        required: true,
        requiredMessage: 'This field is required'
      },
      value2: {
        rules: [
          validationRules.positiveNumber('Please enter a valid positive number'),
          validationRules.max(1000000, 'Value cannot exceed 1,000,000')
        ],
        required: true,
        requiredMessage: 'This field is required'
      }
    };
    return baseSchema;
  }, []);

  const {
    values: formValues,
    getFieldProps,
    handleSubmit,
    isValid,
    reset: resetForm
  } = useFormValidation({ value1: state.value1, value2: state.value2 }, validationSchema, {
    validateOnChange: true,
    validateOnBlur: true
  });

  // Sync form values with state
  useEffect(() => {
    setState(prev => ({ ...prev, value1: formValues.value1, value2: formValues.value2 }));
  }, [formValues]);

  // Removed unused validateInputs function

  const handleCalculate = useCallback(async () => {
    await handleSubmit(async (validatedInputs) => {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      try {
        // Use the mode directly as it matches PercentageCalculationMode
        const operation: PercentageCalculationMode = state.mode;
        
        // Map PercentageCalculationMode to operation type
        const operationMap: Record<PercentageCalculationMode, 'of' | 'increase' | 'decrease' | 'what'> = {
          'percentage_of': 'of',
          'percentage_increase': 'increase',
          'percentage_decrease': 'decrease',
          'find_percentage': 'what'
        };
        
        const { value, percentage } = CalculationValidator.validatePercentageInputs(
          validatedInputs.value1,
          validatedInputs.value2,
          operationMap[operation]
        );

        let calculationResult: PercentageResult;

        // Use local calculation with improved logic
        switch (state.mode) {
          case 'percentage_of': {
            calculationResult = PercentageCalculator.percentageOf(value, percentage);
            break;
          }
          case 'percentage_increase': {
            calculationResult = PercentageCalculator.percentageIncrease(value, percentage);
            break;
          }
          case 'percentage_decrease': {
            calculationResult = PercentageCalculator.percentageDecrease(value, percentage);
            break;
          }
          case 'find_percentage': {
            calculationResult = PercentageCalculator.whatPercentageIs(value, percentage);
            break;
          }
          default:
            throw new Error('Invalid calculation mode');
        }

        setState(prev => ({ ...prev, result: calculationResult.result, isLoading: false }));
        
        // Show success notification with formatted result
        showSuccess(
          'Calculation Complete',
          calculationResult.formatted
        );
        
        // Add to history with enhanced information
        const historyItem: HistoryItem = {
          mode: state.mode,
          value1: value,
          value2: percentage,
          result: calculationResult.result,
          timestamp: calculationResult.timestamp || new Date().toISOString()
        };
        setHistory(prev => [historyItem, ...prev.slice(0, 4)]);
        
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Calculation failed';
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: errorMessage
        }));
        
        // Show error notification
        showError(
          'Calculation Failed',
          errorMessage
        );
      }
    });
  }, [handleSubmit, state.mode, showSuccess, showError]);

  const getCalculationTitle = (mode: CalculationMode, value1: number, value2: number, result: number): string => {
    switch (mode) {
      case 'percentage_of': {
        return `${value1}% of ${value2} = ${result}`;
      }
      case 'percentage_increase': {
        return `${value1} to ${value2} = ${result}% increase`;
      }
      case 'percentage_decrease': {
        return `${value1} to ${value2} = ${result}% decrease`;
      }
      case 'find_percentage': {
        return `${value1} is ${result}% of ${value2}`;
      }
      default:
        return `Calculation: ${result}`;
    }
  };

  const handleReset = useCallback(() => {
    resetForm();
    setState({
      mode: state.mode,
      value1: '',
      value2: '',
      result: null,
      isLoading: false,
      error: null
    });
  }, [state.mode, resetForm]);

  // Keyboard navigation
  useKeyboardNavigation({
    onEnter: () => {
      if (isValid && !state.isLoading) {
        handleCalculate();
      }
    },
    onEscape: () => {
      if (state.error || state.result) {
        handleReset();
      }
    }
  });

  const getInputLabels = useMemo(() => {
    switch (state.mode) {
      case 'percentage_of': {
        return { label1: 'Percentage (%)', label2: 'Number', placeholder1: 'e.g., 25', placeholder2: 'e.g., 200' };
      }
      case 'percentage_increase':
      case 'percentage_decrease': {
        return { label1: 'Original Value', label2: 'New Value', placeholder1: 'e.g., 100', placeholder2: 'e.g., 120' };
      }
      case 'find_percentage': {
        return { label1: 'Part', label2: 'Whole', placeholder1: 'e.g., 50', placeholder2: 'e.g., 200' };
      }
      default:
        return { label1: 'Value 1', label2: 'Value 2', placeholder1: '', placeholder2: '' };
    }
  }, [state.mode]);

  const inputLabels = getInputLabels;
  const currentMode = useMemo(() => calculationModes.find(mode => mode.id === state.mode), [state.mode, calculationModes]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Percentage Calculator</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Calculate percentages with multiple modes: percentage of a number, percentage increase/decrease, and find what percentage one number is of another.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Mode Selection */}
          <div className="lg:col-span-1">
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Calculation Mode</h2>
              <div className="space-y-3">
                {calculationModes.map((mode) => {
                  const Icon = mode.icon;
                  return (
                    <button
                      key={mode.id}
                      onClick={() => handleModeChange(mode.id)}
                      className={`w-full p-4 rounded-lg border-2 transition-all duration-200 text-left ${
                        state.mode === mode.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <Icon className={`w-5 h-5 mt-0.5 ${
                          state.mode === mode.id ? 'text-blue-600' : 'text-gray-500'
                        }`} />
                        <div className="flex-1">
                          <h3 className={`font-medium ${
                            state.mode === mode.id ? 'text-blue-900' : 'text-gray-900'
                          }`}>
                            {mode.title}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">{mode.description}</p>
                          <p className="text-xs text-gray-500 mt-1">{mode.example}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Calculator */}
          <div className="lg:col-span-2">
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  {currentMode?.title}
                </h2>
                <button
                  onClick={handleReset}
                  className="btn btn-outline"
                  disabled={state.isLoading}
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <AccessibleInput
                  {...getFieldProps('value1')}
                  label={inputLabels.label1}
                  type="number"
                  placeholder={inputLabels.placeholder1}
                  step="any"
                  min="0"
                  required
                  helperText="Enter a positive number"
                  disabled={state.isLoading}
                />

                <AccessibleInput
                  {...getFieldProps('value2')}
                  label={inputLabels.label2}
                  type="number"
                  placeholder={inputLabels.placeholder2}
                  step="any"
                  min="0"
                  required
                  helperText="Enter a positive number"
                  disabled={state.isLoading}
                />
              </div>

              <div className="flex gap-3 mb-6">
                <AccessibleButton
                  onClick={handleCalculate}
                  disabled={!isValid}
                  isLoading={state.isLoading}
                  loadingText="Calculating..."
                  leftIcon={<Calculator className="w-4 h-4" />}
                  variant="primary"
                  fullWidth
                  aria-label="Calculate percentage"
                >
                  Calculate
                </AccessibleButton>
                
                <AccessibleButton
                  onClick={handleReset}
                  leftIcon={<RotateCcw className="w-4 h-4" />}
                  variant="outline"
                  aria-label="Reset form"
                >
                  Reset
                </AccessibleButton>
              </div>

              {/* Error Display */}
              {state.error && (
                <div 
                  className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6"
                  role="alert"
                  aria-live="polite"
                >
                  <p className="text-red-800">{state.error}</p>
                </div>
              )}

              {/* Result Display */}
              {state.result !== null && (
                <div className={`bg-blue-50 border border-blue-200 rounded-lg p-6`}>
                  <h3 className={`text-lg font-semibold text-blue-800 mb-2`}>Result</h3>
                  <div className={`text-3xl font-bold text-blue-600`}>
                    {state.result.toLocaleString(undefined, { 
                      minimumFractionDigits: 0,
                      maximumFractionDigits: APP_CONFIG.defaultPrecision
                    })}
                    {(state.mode === 'percentage_increase' || state.mode === 'percentage_decrease' || state.mode === 'find_percentage') && '%'}
                  </div>
                  <p className="text-green-700 mt-2">
                    {getCalculationTitle(state.mode, parseFloat(state.value1), parseFloat(state.value2), state.result)}
                  </p>
                </div>
              )}
            </div>

            {/* Recent Calculations */}
            {history.length > 0 && (
              <div className="card mt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <History className="w-5 h-5 text-gray-500 mr-2" aria-hidden="true" />
                    Recent Calculations
                  </h3>
                  <AccessibleButton
                    onClick={() => setShowHistory(!showHistory)}
                    variant="ghost"
                    size="sm"
                    aria-expanded={showHistory}
                    aria-controls="calculation-history"
                  >
                    {showHistory ? 'Hide' : 'Show'}
                  </AccessibleButton>
                </div>
                
                {showHistory && (
                  <div id="calculation-history" className="space-y-2">
                    {history.slice(0, 5).map((calc, index) => (
                      <div 
                        key={index} 
                        className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                        tabIndex={0}
                        role="listitem"
                      >
                        <span className="text-gray-700">
                          {getCalculationTitle(calc.mode, calc.value1, calc.value2, calc.result)}
                        </span>
                        <span className={`font-semibold text-blue-600`}>
                          {calc.result.toLocaleString(undefined, { 
                            minimumFractionDigits: 0,
                            maximumFractionDigits: APP_CONFIG.defaultPrecision
                          })}
                          {(calc.mode === 'percentage_increase' || calc.mode === 'percentage_decrease' || calc.mode === 'find_percentage') && '%'}
                        </span>
                      </div>
                    ))}
                    
                    {history.length > 5 && (
                      <AccessibleButton
                        onClick={() => setHistory([])}
                        variant="ghost"
                        size="sm"
                        leftIcon={<Trash2 className="w-3 h-3" />}
                        className="text-red-600 hover:text-red-700"
                        aria-label="Clear calculation history"
                      >
                        Clear History
                      </AccessibleButton>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

PercentageCalculatorPage.displayName = 'PercentageCalculatorPage';

export default PercentageCalculatorPage;