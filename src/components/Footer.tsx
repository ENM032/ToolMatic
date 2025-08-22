import { Calculator, Github, Globe } from 'lucide-react';
import { memo, useMemo } from 'react';
import { Link } from 'react-router-dom';
import CurrencySelector from './CurrencySelector';

export const Footer = memo(() => {
  const currentYear = useMemo(() => new Date().getFullYear(), []);

  return (
    <footer className="bg-gray-50 border-t border-gray-200 mt-auto">
      <div className="container mx-auto px-4 py-8">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Section */}
          <div className="md:col-span-2">
            <div className="flex-start space-x-2 text-xl font-bold text-gray-800 mb-3">
              <Calculator className="h-7 w-7 text-blue-600" />
              <span>ToolMatic</span>
            </div>
            <p className="text-gray-600 mb-4 max-w-md">
              Simple, powerful calculation tools for everyday use. All calculations are performed locally with complete privacy.
            </p>
            <div className="flex-start space-x-2 text-sm text-gray-500">
              <Globe className="h-4 w-4" />
              <span>Available in multiple currencies</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-gray-800 mb-3">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link 
                  to="/" 
                  className="text-gray-600 hover:text-blue-600 transition-colors text-sm"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link 
                  to="/percentage" 
                  className="text-gray-600 hover:text-blue-600 transition-colors text-sm"
                >
                  Percentage Calculator
                </Link>
              </li>
              <li>
                <Link 
                  to="/sales" 
                  className="text-gray-600 hover:text-blue-600 transition-colors text-sm"
                >
                  Sales Calculator
                </Link>
              </li>
              <li>
                <Link 
                  to="/history" 
                  className="text-gray-600 hover:text-blue-600 transition-colors text-sm"
                >
                  History
                </Link>
              </li>
              <li>
                <Link 
                  to="/about" 
                  className="text-gray-600 hover:text-blue-600 transition-colors text-sm"
                >
                  About
                </Link>
              </li>
            </ul>
          </div>

          {/* Settings & Tools */}
          <div>
            <h3 className="font-semibold text-gray-800 mb-3">Settings</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Currency
                </label>
                <CurrencySelector variant="compact" />
              </div>
              <a 
                href="https://github.com/ENM032/ToolMatic.git" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex-start space-x-2 text-gray-600 hover:text-blue-600 transition-colors text-sm hover:underline"
              >
                <Github className="h-4 w-4" />
                <span>View on GitHub</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="pt-6 border-t border-gray-200">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0">
            {/* Copyright */}
            <div className="flex-start space-x-1 text-sm text-gray-600">
              <span>&copy; {currentYear} ToolMatic. All rights reserved.</span>
            </div>            
          </div>

        </div>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';

export default Footer;