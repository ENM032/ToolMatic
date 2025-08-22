import { useState, useEffect, useCallback } from 'react';
import { History, Search, Download, Trash2, Calculator, Percent, ShoppingCart } from 'lucide-react';
import type { CalculationHistoryItem, PercentageCalculationResponse, SalesDiscountResponse } from '../types/api';
import { StorageService } from '../utils/storage';
import { useCurrency } from '../contexts/CurrencyContext';
import { formatCurrency } from '../constants/currencies';

type FilterType = 'all' | 'percentage' | 'sales';
type SortType = 'newest' | 'oldest' | 'result_high' | 'result_low';

const HistoryPage: React.FC = () => {
  const { selectedCurrency } = useCurrency();
  const [history, setHistory] = useState<CalculationHistoryItem[]>([]);
  const [filteredHistory, setFilteredHistory] = useState<CalculationHistoryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [sortType, setSortType] = useState<SortType>('newest');
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const loadHistory = useCallback(() => {
    const historyData = StorageService.getCalculationHistory();
    setHistory(historyData);
  }, []);

  const applyFiltersAndSort = useCallback(() => {
    let filtered = [...history];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.type.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(item => item.type === filterType);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortType) {
        case 'newest':
          return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
        case 'oldest':
          return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        case 'result_high': {
          const bValueHigh = b.type === 'percentage' 
            ? (b.result as PercentageCalculationResponse).result || 0
            : (b.result as SalesDiscountResponse).finalPrice || 0;
          const aValueHigh = a.type === 'percentage'
            ? (a.result as PercentageCalculationResponse).result || 0
            : (a.result as SalesDiscountResponse).finalPrice || 0;
          return bValueHigh - aValueHigh;
        }
        case 'result_low': {
          const aValueLow = a.type === 'percentage' 
            ? (a.result as PercentageCalculationResponse).result || 0
            : (a.result as SalesDiscountResponse).finalPrice || 0;
          const bValueLow = b.type === 'percentage'
            ? (b.result as PercentageCalculationResponse).result || 0
            : (b.result as SalesDiscountResponse).finalPrice || 0;
          return aValueLow - bValueLow;
        }
        default:
          return 0;
      }
    });

    setFilteredHistory(filtered);
  }, [history, searchTerm, filterType, sortType]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    applyFiltersAndSort();
  }, [applyFiltersAndSort]);

  const handleSelectItem = (id: string) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedItems(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedItems.size === filteredHistory.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(filteredHistory.map(item => item.id)));
    }
  };

  const handleDeleteSelected = () => {
    selectedItems.forEach(id => {
      StorageService.removeCalculationFromHistory(id);
    });
    setSelectedItems(new Set());
    loadHistory();
    setShowDeleteConfirm(false);
  };

  const handleClearAll = () => {
    StorageService.clearCalculationHistory();
    setSelectedItems(new Set());
    loadHistory();
    setShowDeleteConfirm(false);
  };

  const handleExport = () => {
    const exportedData = StorageService.exportData();
    const blob = new Blob([exportedData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `toolmatic-history-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'percentage':
        return <Percent className="w-4 h-4" />;
      case 'sales':
        return <ShoppingCart className="w-4 h-4" />;
      default:
        return <Calculator className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'percentage':
        return 'bg-blue-100 text-blue-800';
      case 'sales':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getResultDisplay = (item: CalculationHistoryItem): string => {
    if (item.type === 'percentage') {
      const result = item.result as PercentageCalculationResponse;
      return `${(result.result || 0).toFixed(2)}%`;
    }
    // Sales discount
    const result = item.result as SalesDiscountResponse;
    return formatCurrency(result.finalPrice || 0, selectedCurrency);
  };

  const stats = {
    total: history.length,
    percentage: history.filter(item => item.type === 'percentage').length,
    sales: history.filter(item => item.type === 'sales_discount').length,
    thisWeek: history.filter(item => {
      const itemDate = new Date(item.timestamp);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return itemDate >= weekAgo;
    }).length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Calculation History</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            View, search, and manage your calculation history. Export your data or clear old calculations.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
            <div className="text-sm text-gray-600">Total Calculations</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.percentage}</div>
            <div className="text-sm text-gray-600">Percentage Calculations</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-green-600">{stats.sales}</div>
            <div className="text-sm text-gray-600">Sales Calculations</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-purple-600">{stats.thisWeek}</div>
            <div className="text-sm text-gray-600">This Week</div>
          </div>
        </div>

        {/* Controls */}
        <div className="card mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search calculations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input pl-10"
                />
              </div>

              {/* Type Filter */}
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as FilterType)}
                className="input min-w-[150px]"
              >
                <option value="all">All Types</option>
                <option value="percentage">Percentage</option>
                <option value="sales">Sales</option>
              </select>

              {/* Sort */}
              <select
                value={sortType}
                onChange={(e) => setSortType(e.target.value as SortType)}
                className="input min-w-[150px]"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="result_high">Highest Result</option>
                <option value="result_low">Lowest Result</option>
              </select>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={handleExport}
                className="btn btn-outline"
                disabled={filteredHistory.length === 0}
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="btn btn-outline text-red-600 border-red-300 hover:bg-red-50"
                disabled={history.length === 0}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear
              </button>
            </div>
          </div>

          {/* Selection Controls */}
          {filteredHistory.length > 0 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <div className="flex items-center gap-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedItems.size === filteredHistory.length && filteredHistory.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-600">
                    Select All ({filteredHistory.length})
                  </span>
                </label>
                {selectedItems.size > 0 && (
                  <span className="text-sm text-gray-600">
                    {selectedItems.size} selected
                  </span>
                )}
              </div>
              {selectedItems.size > 0 && (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="text-sm text-red-600 hover:text-red-800"
                >
                  Delete Selected
                </button>
              )}
            </div>
          )}
        </div>

        {/* History List */}
        {filteredHistory.length === 0 ? (
          <div className="card text-center py-12">
            <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {history.length === 0 ? 'No calculations yet' : 'No results found'}
            </h3>
            <p className="text-gray-600 mb-6">
              {history.length === 0
                ? 'Start using the calculators to see your calculation history here.'
                : 'Try adjusting your search or filter criteria.'}
            </p>
            {history.length === 0 && (
              <div className="flex justify-center gap-4">
                <a href="/percentage" className="btn bg-blue-600 text-white hover:bg-blue-700">
                  <Percent className="w-4 h-4 mr-2" />
                  Percentage Calculator
                </a>
                <a href="/sales" className="btn bg-green-600 text-white hover:bg-green-700">
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Sales Calculator
                </a>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredHistory.map((item) => (
              <div key={item.id} className="card hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  <input
                    type="checkbox"
                    checked={selectedItems.has(item.id)}
                    onChange={() => handleSelectItem(item.id)}
                    className="mt-1 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(item.type)}`}>
                            {getTypeIcon(item.type)}
                            <span className="ml-1 capitalize">{item.type}</span>
                          </span>
                          <span className="text-sm text-gray-500">
                            {formatDate(item.timestamp)}
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          {item.title}
                        </h3>
                        <div className="text-sm text-gray-600">
                          {item.type === 'percentage' && (
                            <span>
                              Percentage Calculation
                            </span>
                          )}
                          {item.type === 'sales_discount' && (
                            <span>
                              Sales Discount Calculation
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-blue-600">
                          {getResultDisplay(item)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {selectedItems.size > 0 ? 'Delete Selected Items?' : 'Clear All History?'}
              </h3>
              <p className="text-gray-600 mb-6">
                {selectedItems.size > 0
                  ? `Are you sure you want to delete ${selectedItems.size} selected calculation${selectedItems.size > 1 ? 's' : ''}? This action cannot be undone.`
                  : 'Are you sure you want to clear all calculation history? This action cannot be undone.'}
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button
                  onClick={selectedItems.size > 0 ? handleDeleteSelected : handleClearAll}
                  className="btn bg-red-600 text-white hover:bg-red-700"
                >
                  {selectedItems.size > 0 ? 'Delete Selected' : 'Clear All'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryPage;