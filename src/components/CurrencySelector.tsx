import { ChevronDown } from 'lucide-react';
import { useCurrency } from '../contexts/CurrencyContext';
import { CURRENCIES } from '../constants/currencies';

interface CurrencySelectorProps {
  className?: string;
  variant?: 'default' | 'compact';
}

const CurrencySelector: React.FC<CurrencySelectorProps> = ({ 
  className = '', 
  variant = 'default' 
}) => {
  const { selectedCurrency, setSelectedCurrency } = useCurrency();

  const handleCurrencyChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCurrency(event.target.value);
  };

  const baseClasses = variant === 'compact'
    ? 'bg-gray-800 border-gray-600 text-gray-200 text-sm px-3 py-2'
    : 'bg-white border-gray-300 text-gray-900 px-4 py-3';

  return (
    <div className={`relative ${className}`}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        💰 Currency Preference
      </label>
      <select
        value={selectedCurrency}
        onChange={handleCurrencyChange}
        className={`
          ${baseClasses}
          border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500
          appearance-none cursor-pointer transition-all duration-200
          hover:border-blue-400 hover:shadow-md focus:outline-none pr-10
          font-medium shadow-sm
        `}
        aria-label="Select your preferred currency"
        title="Click to change currency"
      >
        {Object.entries(CURRENCIES).map(([code, currency]) => (
          <option key={code} value={code}>
            {variant === 'compact' 
              ? `${currency.symbol} ${code}`
              : `${currency.symbol} ${currency.name} (${code})`
            }
          </option>
        ))}
      </select>
      <ChevronDown 
        className={`
          absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none
          ${variant === 'compact' ? 'w-4 h-4 text-gray-400' : 'w-5 h-5 text-gray-500'}
          transition-transform duration-200
        `}
      />
      <div className="absolute inset-0 rounded-lg pointer-events-none border-2 border-transparent hover:border-blue-300 transition-colors duration-200"></div>
    </div>
  );
};

export default CurrencySelector;