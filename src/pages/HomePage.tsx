import { Link } from 'react-router-dom';
import { Calculator, TrendingUp, History, ArrowRight, Clock, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { StorageService } from '../utils/storage';
import type { CalculationHistoryItem } from '../types/api';
import { THEME_COLORS } from '../constants';

interface ToolCard {
  title: string;
  description: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  features: string[];
}

const tools: ToolCard[] = [
  {
    title: 'Percentage Calculator',
    description: 'Calculate percentages, find values, and solve percentage problems with detailed explanations.',
    path: '/percentage',
    icon: Calculator,
    color: 'bg-blue-500',
    features: ['Find percentage of a number', 'Calculate percentage increase/decrease', 'Find the total from a percentage']
  },
  {
    title: 'Sales Discount Calculator',
    description: 'Calculate discounts, final prices, and savings with optional tax calculations.',
    path: '/sales',
    icon: TrendingUp,
    color: 'bg-green-500',
    features: ['Calculate discount amounts', 'Include tax calculations', 'Compare multiple discounts']
  }
];

export function HomePage() {
  const [recentCalculations, setRecentCalculations] = useState<CalculationHistoryItem[]>([]);
  const [storageStats, setStorageStats] = useState({ historyCount: 0, storageUsed: '0 KB' });

  useEffect(() => {
    setRecentCalculations(StorageService.getRecentCalculations(3));
    setStorageStats(StorageService.getStorageStats());
  }, []);

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900">
          Welcome to <span className={THEME_COLORS.primary.text}>ToolMatic</span>
        </h1>
        <p className={`text-xl ${THEME_COLORS.gray.text600} max-w-2xl mx-auto`}>
          Your collection of simple, powerful calculation tools. 
          Fast, accurate, and completely private - all calculations happen in your browser.
        </p>
        <div className={`flex items-center justify-center space-x-6 text-sm ${THEME_COLORS.gray.text500}`}>
          <div className="flex items-center space-x-1">
            <Zap className="h-4 w-4" />
            <span>Instant Results</span>
          </div>
          <div className="flex items-center space-x-1">
            <Clock className="h-4 w-4" />
            <span>History Tracking</span>
          </div>
          <div className="flex items-center space-x-1">
            <Calculator className="h-4 w-4" />
            <span>No Registration</span>
          </div>
        </div>
      </div>

      {/* Tools Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.path}
              to={tool.path}
              className="group block"
            >
              <div className="card hover:shadow-lg transition-all duration-200 group-hover:-translate-y-1">
                <div className="flex items-start space-x-4">
                  <div className={`${tool.color} p-3 rounded-lg text-white`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className={`text-xl font-semibold text-gray-900 group-hover:${THEME_COLORS.primary.text} transition-colors`}>
                      {tool.title}
                    </h3>
                    <p className={`${THEME_COLORS.gray.text600} mt-2`}>
                      {tool.description}
                    </p>
                    <ul className="mt-3 space-y-1">
                      {tool.features.map((feature, index) => (
                        <li key={index} className={`text-sm ${THEME_COLORS.gray.text500} flex items-center space-x-2`}>
                          <div className={`w-1 h-1 ${THEME_COLORS.gray.text400.replace('text-', 'bg-')} rounded-full`} />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <div className={`mt-4 flex items-center ${THEME_COLORS.primary.text} font-medium`}>
                      <span>Try it now</span>
                      <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Calculations */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
              <History className="h-5 w-5" />
              <span>Recent Calculations</span>
            </h2>
            {recentCalculations.length > 0 && (
              <Link 
                to="/history" 
                className={`${THEME_COLORS.primary.text} hover:${THEME_COLORS.primary.hover} text-sm font-medium`}
              >
                View all
              </Link>
            )}
          </div>
          
          {recentCalculations.length === 0 ? (
            <div className={`text-center py-8 ${THEME_COLORS.gray.text500}`}>
              <Calculator className={`h-12 w-12 mx-auto mb-3 ${THEME_COLORS.gray.text400}`} />
              <p>No calculations yet</p>
              <p className="text-sm">Start with one of the tools above!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentCalculations.map((calc) => (
                <div key={calc.id} className={`flex items-center justify-between p-3 ${THEME_COLORS.gray.bg50} rounded-lg`}>
                  <div className="flex-1">
                    <p className={`font-medium ${THEME_COLORS.gray.text900} text-sm`}>
                      {calc.title}
                    </p>
                    <p className={`text-xs ${THEME_COLORS.gray.text500} mt-1`}>
                      {calc.type === 'percentage' ? 'Percentage Calculator' : 'Sales Discount Calculator'}
                    </p>
                  </div>
                  <div className={`text-xs ${THEME_COLORS.gray.text400}`}>
                    {formatTimestamp(calc.timestamp)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Statistics */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Your Activity
          </h2>
          
          <div className="space-y-4">
            <div className={`flex items-center justify-between p-3 ${THEME_COLORS.primary.bg} rounded-lg`}>
              <div>
                <p className={`font-medium ${THEME_COLORS.primary.textDark}`}>Total Calculations</p>
                <p className={`text-sm ${THEME_COLORS.primary.text}`}>Saved in your browser</p>
              </div>
              <div className={`text-2xl font-bold ${THEME_COLORS.primary.text}`}>
                {storageStats.historyCount}
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div>
                <p className="font-medium text-green-900">Storage Used</p>
                <p className="text-sm text-green-600">Local browser storage</p>
              </div>
              <div className="text-lg font-semibold text-green-600">
                {storageStats.storageUsed}
              </div>
            </div>
            
            <div className={`p-3 ${THEME_COLORS.gray.bg50} rounded-lg`}>
              <p className={`text-sm ${THEME_COLORS.gray.text600}`}>
                <strong>Privacy Note:</strong> All your data stays on your device. 
                We don't collect or store any personal information.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Start Guide */}
      <div className="card bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Quick Start Guide
        </h2>
        
        <div className="grid md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className={`w-8 h-8 ${THEME_COLORS.primary.bg.replace('bg-blue-50', 'bg-blue-600')} text-white rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold`}>
              1
            </div>
            <h3 className={`font-medium ${THEME_COLORS.gray.text900}`}>Choose a Tool</h3>
            <p className={`text-sm ${THEME_COLORS.gray.text600} mt-1`}>
              Select from percentage or sales discount calculators
            </p>
          </div>
          
          <div className="text-center">
            <div className={`w-8 h-8 ${THEME_COLORS.primary.bg.replace('bg-blue-50', 'bg-blue-600')} text-white rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold`}>
              2
            </div>
            <h3 className={`font-medium ${THEME_COLORS.gray.text900}`}>Enter Values</h3>
            <p className={`text-sm ${THEME_COLORS.gray.text600} mt-1`}>
              Input your numbers and select calculation type
            </p>
          </div>
          
          <div className="text-center">
            <div className={`w-8 h-8 ${THEME_COLORS.primary.bg.replace('bg-blue-50', 'bg-blue-600')} text-white rounded-full flex items-center justify-center mx-auto mb-2 text-sm font-bold`}>
              3
            </div>
            <h3 className={`font-medium ${THEME_COLORS.gray.text900}`}>Get Results</h3>
            <p className={`text-sm ${THEME_COLORS.gray.text600} mt-1`}>
              View detailed results with formulas and explanations
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;