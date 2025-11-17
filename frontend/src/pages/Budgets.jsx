import { useState, useEffect } from 'react';
import { api } from '../api';
import { TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';

export default function Budgets() {
  const [categories, setCategories] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [defaultBudgets, setDefaultBudgets] = useState({});
  const [spending, setSpending] = useState({});
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);
  const [editingCategory, setEditingCategory] = useState(null);
  const [budgetAmount, setBudgetAmount] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  useEffect(() => {
    loadData();
  }, [selectedMonth, selectedYear]);

  async function loadData() {
    setLoading(true);
    try {
      const [catData, budgetData, defaultData, spendingData] = await Promise.all([
        api.getCategories(),
        api.getBudget(selectedYear, selectedMonth),
        api.getDefaultBudgets(),
        api.getSpendingByCategory(
          `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-01`,
          `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-31`
        )
      ]);

      setCategories(catData.filter(c => c.type === 'expense'));
      setBudgets(budgetData);

      const defaultMap = {};
      defaultData.forEach(b => {
        defaultMap[b.category] = b.amount;
      });
      setDefaultBudgets(defaultMap);

      const spendingMap = {};
      spendingData.forEach(s => {
        spendingMap[s.category] = parseFloat(s.total);
      });
      setSpending(spendingMap);
    } catch (error) {
      console.error('Failed to load budgets:', error);
    } finally {
      setLoading(false);
    }
  }

  function getBudgetForCategory(categoryName) {
    const budget = budgets.find(b => b.category === categoryName);
    return budget ? budget.amount : (defaultBudgets[categoryName] || 0);
  }

  function isDefaultBudget(categoryName) {
    const budget = budgets.find(b => b.category === categoryName);
    return !budget || budget.isDefault;
  }

  async function handleSetBudget(e) {
    e.preventDefault();
    try {
      if (isDefault) {
        await api.setDefaultBudget(editingCategory, parseFloat(budgetAmount));
      } else {
        await api.setMonthlyBudget(editingCategory, selectedYear, selectedMonth, parseFloat(budgetAmount));
      }
      setEditingCategory(null);
      setBudgetAmount('');
      setIsDefault(false);
      loadData();
    } catch (error) {
      console.error('Failed to set budget:', error);
      alert('Failed to set budget');
    }
  }

  function openBudgetForm(categoryName) {
    setEditingCategory(categoryName);
    const currentBudget = getBudgetForCategory(categoryName);
    setBudgetAmount(currentBudget || '');
    setIsDefault(isDefaultBudget(categoryName));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading budgets...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Budget Management</h1>
        <div className="flex items-center space-x-4">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {[...Array(12)].map((_, i) => (
              <option key={i + 1} value={i + 1}>
                {new Date(2000, i).toLocaleString('default', { month: 'long' })}
              </option>
            ))}
          </select>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {[2024, 2025, 2026].map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-semibold mb-1">How budgets work:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Set a <strong>default budget</strong> to apply the same budget across all months</li>
              <li>Set a <strong>monthly budget</strong> to override the default for a specific month</li>
              <li>Categories marked with "(Default)" are using the default budget</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Budget Overview */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Category Budgets</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {categories.map(category => {
            const budget = getBudgetForCategory(category.name);
            const spent = spending[category.name] || 0;
            const remaining = budget - spent;
            const percentUsed = budget > 0 ? (spent / budget) * 100 : 0;
            const isOverBudget = spent > budget;
            const usingDefault = isDefaultBudget(category.name);

            return (
              <div key={category.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-lg font-semibold text-gray-900">{category.name}</h3>
                      {usingDefault && (
                        <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded">
                          Default
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex items-center space-x-4 text-sm">
                      <span className="text-gray-600">
                        Budget: <strong className="text-gray-900">${budget.toFixed(2)}</strong>
                      </span>
                      <span className={spent > budget ? 'text-red-600' : 'text-gray-600'}>
                        Spent: <strong>${spent.toFixed(2)}</strong>
                      </span>
                      <span className={remaining < 0 ? 'text-red-600' : 'text-green-600'}>
                        Remaining: <strong>${Math.abs(remaining).toFixed(2)}</strong>
                        {remaining < 0 && ' over'}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => openBudgetForm(category.name)}
                    className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Set Budget
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="relative w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`absolute inset-y-0 left-0 transition-all ${
                      isOverBudget ? 'bg-red-500' : percentUsed > 80 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${Math.min(percentUsed, 100)}%` }}
                  />
                </div>
                <div className="mt-1 text-xs text-gray-500 text-right">
                  {percentUsed.toFixed(1)}% used
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Budget Form Modal */}
      {editingCategory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Set Budget for {editingCategory}
            </h2>
            <form onSubmit={handleSetBudget} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Budget Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-gray-500">$</span>
                  <input
                    type="number"
                    step="0.01"
                    value={budgetAmount}
                    onChange={(e) => setBudgetAmount(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isDefault"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="isDefault" className="text-sm text-gray-700">
                  Set as default budget (applies to all months)
                </label>
              </div>

              {!isDefault && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-800">
                    This budget will only apply to {new Date(2000, selectedMonth - 1).toLocaleString('default', { month: 'long' })} {selectedYear}
                  </p>
                </div>
              )}

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Save Budget
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingCategory(null);
                    setBudgetAmount('');
                    setIsDefault(false);
                  }}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
