import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Calendar, TrendingDown } from 'lucide-react';
import { api } from '../api';

export default function FutureExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [showForecast, setShowForecast] = useState(false);
  const [forecastData, setForecastData] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    date: '',
    category: '',
    is_recurring: false,
    recurrence_pattern: '',
    description: ''
  });

  const [forecastForm, setForecastForm] = useState({
    targetDate: '',
    currentBalance: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [expensesData, categoriesData] = await Promise.all([
        api.getFutureExpenses(),
        api.getCategories()
      ]);
      setExpenses(expensesData);
      setCategories(categoriesData.filter(c => c.type === 'expense'));
    } catch (error) {
      console.error('Failed to load future expenses:', error);
    } finally {
      setLoading(false);
    }
  }

  function openModal(expense = null) {
    if (expense) {
      setEditingExpense(expense);
      setFormData({
        name: expense.name,
        amount: expense.amount,
        date: expense.date,
        category: expense.category,
        is_recurring: expense.is_recurring === 1,
        recurrence_pattern: expense.recurrence_pattern || '',
        description: expense.description || ''
      });
    } else {
      setEditingExpense(null);
      setFormData({
        name: '',
        amount: '',
        date: '',
        category: '',
        is_recurring: false,
        recurrence_pattern: '',
        description: ''
      });
    }
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editingExpense) {
        await api.updateFutureExpense(editingExpense.id, formData);
      } else {
        await api.addFutureExpense(formData);
      }
      setShowModal(false);
      loadData();
    } catch (error) {
      console.error('Failed to save future expense:', error);
      alert('Failed to save future expense');
    }
  }

  async function handleDelete(id) {
    if (confirm('Are you sure you want to delete this future expense?')) {
      try {
        await api.deleteFutureExpense(id);
        loadData();
      } catch (error) {
        console.error('Failed to delete future expense:', error);
      }
    }
  }

  async function handleForecast(e) {
    e.preventDefault();
    try {
      const data = await api.getForecast(forecastForm.targetDate, forecastForm.currentBalance);
      setForecastData(data);
    } catch (error) {
      console.error('Failed to generate forecast:', error);
      alert('Failed to generate forecast');
    }
  }

  const upcomingExpenses = expenses.filter(
    exp => new Date(exp.date) >= new Date()
  ).sort((a, b) => new Date(a.date) - new Date(b.date));

  const pastExpenses = expenses.filter(
    exp => new Date(exp.date) < new Date()
  ).sort((a, b) => new Date(b.date) - new Date(a.date));

  const totalUpcoming = upcomingExpenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Future Expenses</h1>
          <p className="text-sm text-gray-600 mt-1">
            Total Upcoming: <span className="font-bold text-red-600">${totalUpcoming.toFixed(2)}</span>
          </p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowForecast(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
          >
            <TrendingDown className="w-4 h-4" />
            <span>Forecast Balance</span>
          </button>
          <button
            onClick={() => openModal()}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* Upcoming Expenses */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Upcoming Expenses</h2>
        {loading ? (
          <div className="flex items-center justify-center h-32 bg-white rounded-lg shadow">
            <div className="text-gray-500">Loading...</div>
          </div>
        ) : upcomingExpenses.length === 0 ? (
          <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center text-gray-500">
            No upcoming expenses. Click "Add Expense" to add one.
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {upcomingExpenses.map(expense => {
                  const daysUntil = Math.ceil(
                    (new Date(expense.date) - new Date()) / (1000 * 60 * 60 * 24)
                  );
                  return (
                    <tr key={expense.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="text-gray-900 font-medium">{expense.date}</div>
                        <div className="text-gray-500 text-xs">
                          {daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `In ${daysUntil} days`}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="text-gray-900 font-medium">{expense.name}</div>
                        {expense.description && (
                          <div className="text-gray-500 text-xs">{expense.description}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                          {expense.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {expense.is_recurring ? (
                          <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                            Recurring
                          </span>
                        ) : (
                          <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                            One-time
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-red-600">
                        ${parseFloat(expense.amount).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => openModal(expense)}
                          className="text-blue-600 hover:text-blue-900 mr-3"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(expense.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Past Expenses */}
      {pastExpenses.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Past Expenses</h2>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
              <p className="text-sm text-gray-600">Expenses that have already occurred</p>
            </div>
            <div className="divide-y divide-gray-200 max-h-64 overflow-y-auto">
              {pastExpenses.map(expense => (
                <div key={expense.id} className="px-6 py-3 flex items-center justify-between hover:bg-gray-50">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <span className="text-sm font-medium text-gray-900">{expense.name}</span>
                      <span className="text-xs text-gray-500">{expense.date}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm font-medium text-gray-900">
                      ${parseFloat(expense.amount).toFixed(2)}
                    </span>
                    <button
                      onClick={() => handleDelete(expense.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {editingExpense ? 'Edit Future Expense' : 'Add Future Expense'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Car Insurance, Rent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-gray-500">$</span>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="is_recurring"
                  checked={formData.is_recurring}
                  onChange={(e) => setFormData({ ...formData, is_recurring: e.target.checked })}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="is_recurring" className="text-sm text-gray-700">
                  Recurring expense
                </label>
              </div>

              {formData.is_recurring && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Recurrence Pattern
                  </label>
                  <input
                    type="text"
                    value={formData.recurrence_pattern}
                    onChange={(e) => setFormData({ ...formData, recurrence_pattern: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Monthly, Yearly"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  {editingExpense ? 'Update' : 'Add'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Forecast Modal */}
      {showForecast && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Balance Forecast</h2>

            {!forecastData ? (
              <form onSubmit={handleForecast} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Current Balance
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-gray-500">$</span>
                    <input
                      type="number"
                      step="0.01"
                      value={forecastForm.currentBalance}
                      onChange={(e) => setForecastForm({ ...forecastForm, currentBalance: e.target.value })}
                      className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Target Date
                  </label>
                  <input
                    type="date"
                    value={forecastForm.targetDate}
                    onChange={(e) => setForecastForm({ ...forecastForm, targetDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                  >
                    Generate Forecast
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForecast(false)}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <p className="text-sm text-blue-600">Current Balance</p>
                    <p className="text-2xl font-bold text-blue-900">
                      ${parseFloat(forecastData.currentBalance).toFixed(2)}
                    </p>
                  </div>

                  <div className="bg-green-50 rounded-lg p-4">
                    <p className="text-sm text-green-600">Projected Balance</p>
                    <p className={`text-2xl font-bold ${
                      parseFloat(forecastData.projectedBalance) >= 0 ? 'text-green-900' : 'text-red-900'
                    }`}>
                      ${parseFloat(forecastData.projectedBalance).toFixed(2)}
                    </p>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">Projected Income</p>
                    <p className="text-xl font-bold text-gray-900">
                      ${parseFloat(forecastData.projectedIncome).toFixed(2)}
                    </p>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">Projected Expenses</p>
                    <p className="text-xl font-bold text-gray-900">
                      ${parseFloat(forecastData.projectedExpenses).toFixed(2)}
                    </p>
                  </div>

                  <div className="bg-yellow-50 rounded-lg p-4">
                    <p className="text-sm text-yellow-600">Future Expenses</p>
                    <p className="text-xl font-bold text-yellow-900">
                      ${parseFloat(forecastData.futureExpenses).toFixed(2)}
                    </p>
                  </div>

                  <div className="bg-purple-50 rounded-lg p-4">
                    <p className="text-sm text-purple-600">Net Change</p>
                    <p className={`text-xl font-bold ${
                      parseFloat(forecastData.netChange) >= 0 ? 'text-green-900' : 'text-red-900'
                    }`}>
                      {parseFloat(forecastData.netChange) >= 0 ? '+' : ''}${parseFloat(forecastData.netChange).toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                  <p className="text-sm text-blue-800">
                    Based on your average income and expenses over the last 3 months, plus your scheduled future expenses,
                    your balance on <strong>{forecastData.targetDate}</strong> is projected to be{' '}
                    <strong className={parseFloat(forecastData.projectedBalance) >= 0 ? 'text-green-700' : 'text-red-700'}>
                      ${parseFloat(forecastData.projectedBalance).toFixed(2)}
                    </strong>.
                  </p>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setForecastData(null);
                      setForecastForm({ targetDate: '', currentBalance: '' });
                    }}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    New Forecast
                  </button>
                  <button
                    onClick={() => {
                      setShowForecast(false);
                      setForecastData(null);
                      setForecastForm({ targetDate: '', currentBalance: '' });
                    }}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
