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
    : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 text-gray-900 px-4 py-3';

  return (
    <div className={`relative ${className}`}>
      <label className="block text-sm font-bold text-blue-700 mb-2 flex items-center gap-2">
        <span className="text-lg">💰</span>
        <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          Currency Preference
        </span>
      </label>
      <select
        value={selectedCurrency}
        onChange={handleCurrencyChange}
        className={`
          ${baseClasses}
          border-2 rounded-xl focus:ring-4 focus:ring-blue-300 focus:border-blue-500
          appearance-none cursor-pointer transition-all duration-300
          hover:border-blue-400 hover:shadow-lg hover:scale-105 focus:outline-none pr-12
          font-semibold shadow-md backdrop-blur-sm
          transform hover:-translate-y-0.5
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
          absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none
          ${variant === 'compact' ? 'w-4 h-4 text-gray-400' : 'w-6 h-6 text-blue-500'}
          transition-all duration-300 group-hover:rotate-180
        `}
      />
      <div className="absolute inset-0 rounded-xl pointer-events-none bg-gradient-to-r from-blue-400/10 to-indigo-400/10 opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
      <div className="absolute -inset-1 rounded-xl bg-gradient-to-r from-blue-400 to-indigo-400 opacity-0 hover:opacity-20 blur transition-opacity duration-300 pointer-events-none"></div>
    </div>
  );
};

export default CurrencySelector;