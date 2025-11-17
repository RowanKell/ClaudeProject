import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Sparkles, PiggyBank, Wallet, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { api } from '../api';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, [selectedMonth, selectedYear]);

  async function loadDashboard() {
    setLoading(true);
    try {
      const data = await api.getDashboardSummary(selectedMonth, selectedYear);
      setSummary(data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-purple-600 flex items-center space-x-3">
          <Sparkles className="w-6 h-6 animate-spin" />
          <span className="text-lg font-medium">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  const COLORS = [
    '#8B5CF6', '#EC4899', '#3B82F6', '#10B981', '#F59E0B',
    '#EF4444', '#14B8A6', '#F97316', '#6366F1', '#A855F7'
  ];

  const categoryChartData = summary?.categorySpending?.map((cat, idx) => ({
    name: cat.category,
    value: parseFloat(cat.total),
    color: COLORS[idx % COLORS.length]
  })) || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Financial Dashboard
          </h1>
          <p className="text-gray-600 mt-1">Your complete financial overview</p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="px-4 py-2.5 border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white shadow-sm hover:shadow-md transition-all"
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
            className="px-4 py-2.5 border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white shadow-sm hover:shadow-md transition-all"
          >
            {[2024, 2025, 2026].map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Income Card */}
        <div className="relative overflow-hidden bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl shadow-xl p-6 transform hover:scale-105 transition-all duration-300">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                <ArrowUpCircle className="w-6 h-6 text-white" />
              </div>
              <TrendingUp className="w-8 h-8 text-white/30" />
            </div>
            <p className="text-sm text-white/80 font-medium">Total Income</p>
            <p className="text-3xl font-bold text-white mt-1">
              ${summary?.totalIncome?.toFixed(2) || '0.00'}
            </p>
          </div>
        </div>

        {/* Total Expenses Card */}
        <div className="relative overflow-hidden bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl shadow-xl p-6 transform hover:scale-105 transition-all duration-300">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                <ArrowDownCircle className="w-6 h-6 text-white" />
              </div>
              <TrendingDown className="w-8 h-8 text-white/30" />
            </div>
            <p className="text-sm text-white/80 font-medium">Total Expenses</p>
            <p className="text-3xl font-bold text-white mt-1">
              ${summary?.totalExpenses?.toFixed(2) || '0.00'}
            </p>
          </div>
        </div>

        {/* Net Income Card */}
        <div className={`relative overflow-hidden bg-gradient-to-br ${summary?.netIncome >= 0 ? 'from-blue-500 to-indigo-600' : 'from-orange-500 to-red-600'} rounded-2xl shadow-xl p-6 transform hover:scale-105 transition-all duration-300`}>
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <DollarSign className="w-8 h-8 text-white/30" />
            </div>
            <p className="text-sm text-white/80 font-medium">Net Income</p>
            <p className="text-3xl font-bold text-white mt-1">
              ${summary?.netIncome?.toFixed(2) || '0.00'}
            </p>
          </div>
        </div>

        {/* Total Savings Card */}
        <div className="relative overflow-hidden bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl shadow-xl p-6 transform hover:scale-105 transition-all duration-300">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                <PiggyBank className="w-6 h-6 text-white" />
              </div>
              <Sparkles className="w-8 h-8 text-white/30" />
            </div>
            <p className="text-sm text-white/80 font-medium">Total Savings</p>
            <p className="text-3xl font-bold text-white mt-1">
              ${summary?.totalSavings?.toFixed(2) || '0.00'}
            </p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending by Category */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-purple-100">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <div className="w-2 h-8 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full mr-3"></div>
            Spending by Category
          </h2>
          {categoryChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={categoryChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={800}
                >
                  {categoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => `$${value.toFixed(2)}`}
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderRadius: '12px',
                    border: '2px solid #E9D5FF',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-80 flex flex-col items-center justify-center text-gray-400">
              <Sparkles className="w-16 h-16 mb-3 opacity-30" />
              <p>No spending data for this month</p>
            </div>
          )}
        </div>

        {/* Category Breakdown */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-purple-100">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
            <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-indigo-500 rounded-full mr-3"></div>
            Category Breakdown
          </h2>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
            {summary?.categorySpending?.map((cat, idx) => (
              <div key={cat.category} className="group bg-gradient-to-r from-gray-50 to-white p-4 rounded-xl border border-gray-100 hover:border-purple-200 hover:shadow-md transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-4 h-4 rounded-full shadow-lg"
                      style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                    />
                    <span className="text-sm font-semibold text-gray-900 group-hover:text-purple-600 transition-colors">
                      {cat.category}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 bg-purple-50 px-3 py-1 rounded-full">
                    ${parseFloat(cat.total).toFixed(2)}
                  </span>
                </div>
              </div>
            )) || (
              <div className="text-center py-8 text-gray-400">
                <Sparkles className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p>No data available</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="bg-gradient-to-br from-white/80 to-purple-50/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-purple-100">
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
          <div className="w-2 h-8 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full mr-3"></div>
          Quick Stats
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-5 border-2 border-purple-100 hover:border-purple-300 transition-all">
            <p className="text-sm text-gray-600 font-medium mb-1">Active Goals</p>
            <p className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              {summary?.activeGoals || 0}
            </p>
          </div>
          <div className="bg-white rounded-xl p-5 border-2 border-blue-100 hover:border-blue-300 transition-all">
            <p className="text-sm text-gray-600 font-medium mb-1">Average Daily Spending</p>
            <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              ${((summary?.totalExpenses || 0) / new Date(selectedYear, selectedMonth, 0).getDate()).toFixed(2)}
            </p>
          </div>
          <div className="bg-white rounded-xl p-5 border-2 border-green-100 hover:border-green-300 transition-all">
            <p className="text-sm text-gray-600 font-medium mb-1">Savings Rate</p>
            <p className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
              {summary?.totalIncome > 0
                ? ((summary.netIncome / summary.totalIncome) * 100).toFixed(1)
                : '0.0'}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
