import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, TrendingUp, Calendar, DollarSign, AlertCircle } from 'lucide-react';
import { api } from '../api';

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [savingsPools, setSavingsPools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [selectedGoalAnalysis, setSelectedGoalAnalysis] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    target_amount: '',
    target_date: '',
    current_saved: '',
    savings_pool_id: '',
    description: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [goalsData, poolsData] = await Promise.all([
        api.getGoals(),
        api.getSavingsPools()
      ]);
      setGoals(goalsData);
      setSavingsPools(poolsData);
    } catch (error) {
      console.error('Failed to load goals:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadGoalAnalysis(goalId) {
    try {
      const analysis = await api.getGoalAnalysis(goalId);
      setSelectedGoalAnalysis(analysis);
    } catch (error) {
      console.error('Failed to load goal analysis:', error);
    }
  }

  function openModal(goal = null) {
    if (goal) {
      setEditingGoal(goal);
      setFormData({
        name: goal.name,
        target_amount: goal.target_amount,
        target_date: goal.target_date,
        current_saved: goal.current_saved || 0,
        savings_pool_id: goal.savings_pool_id || '',
        description: goal.description || ''
      });
    } else {
      setEditingGoal(null);
      setFormData({
        name: '',
        target_amount: '',
        target_date: '',
        current_saved: '',
        savings_pool_id: '',
        description: ''
      });
    }
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editingGoal) {
        await api.updateGoal(editingGoal.id, formData);
      } else {
        await api.addGoal(formData);
      }
      setShowModal(false);
      loadData();
    } catch (error) {
      console.error('Failed to save goal:', error);
      alert('Failed to save goal');
    }
  }

  async function handleDelete(id) {
    if (confirm('Are you sure you want to delete this goal?')) {
      try {
        await api.deleteGoal(id);
        loadData();
      } catch (error) {
        console.error('Failed to delete goal:', error);
      }
    }
  }

  function GoalCard({ goal }) {
    const progress = (goal.current_saved / goal.target_amount) * 100;
    const daysLeft = Math.ceil(
      (new Date(goal.target_date) - new Date()) / (1000 * 60 * 60 * 24)
    );
    const isPastDue = daysLeft < 0;
    const isComplete = goal.current_saved >= goal.target_amount;

    return (
      <div className={`bg-white border-2 rounded-lg p-6 ${
        isComplete ? 'border-green-500' : isPastDue ? 'border-red-500' : 'border-gray-200'
      }`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900">{goal.name}</h3>
            {goal.description && (
              <p className="text-sm text-gray-600 mt-1">{goal.description}</p>
            )}
            {goal.pool_name && (
              <span className="inline-block mt-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                Linked to: {goal.pool_name}
              </span>
            )}
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => {
                loadGoalAnalysis(goal.id);
              }}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
              title="View Analysis"
            >
              <TrendingUp className="w-5 h-5" />
            </button>
            <button
              onClick={() => openModal(goal)}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleDelete(goal.id)}
              className="p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-baseline">
            <span className="text-sm text-gray-600">Progress</span>
            <span className="text-2xl font-bold text-gray-900">
              ${goal.current_saved.toFixed(2)} / ${goal.target_amount.toFixed(2)}
            </span>
          </div>

          <div className="relative w-full h-4 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`absolute inset-y-0 left-0 transition-all ${
                isComplete ? 'bg-green-500' : 'bg-blue-500'
              }`}
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-gray-600">{progress.toFixed(1)}% complete</span>
            <span className={isPastDue ? 'text-red-600 font-semibold' : 'text-gray-600'}>
              <Calendar className="w-3 h-3 inline mr-1" />
              {isPastDue ? `${Math.abs(daysLeft)} days overdue` : `${daysLeft} days left`}
            </span>
          </div>

          <div className="pt-2 border-t border-gray-200">
            <div className="text-sm text-gray-600">
              Target Date: <span className="font-semibold text-gray-900">{goal.target_date}</span>
            </div>
            <div className="text-sm text-gray-600 mt-1">
              Remaining: <span className="font-semibold text-gray-900">
                ${(goal.target_amount - goal.current_saved).toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Financial Goals</h1>
        <button
          onClick={() => openModal()}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Goal</span>
        </button>
      </div>

      {/* Goals Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading goals...</div>
        </div>
      ) : goals.length === 0 ? (
        <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
          <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No goals yet</h3>
          <p className="text-gray-600 mb-4">
            Start by creating your first financial goal
          </p>
          <button
            onClick={() => openModal()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Create First Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map(goal => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {editingGoal ? 'Edit Goal' : 'Add Goal'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Goal Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., New Car, Vacation, Emergency Fund"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Target Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-gray-500">$</span>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.target_amount}
                    onChange={(e) => setFormData({ ...formData, target_amount: e.target.value })}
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
                  value={formData.target_date}
                  onChange={(e) => setFormData({ ...formData, target_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Saved
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-gray-500">$</span>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.current_saved}
                    onChange={(e) => setFormData({ ...formData, current_saved: e.target.value })}
                    className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Link to Savings Pool (Optional)
                </label>
                <select
                  value={formData.savings_pool_id}
                  onChange={(e) => setFormData({ ...formData, savings_pool_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">None</option>
                  {savingsPools.map(pool => (
                    <option key={pool.id} value={pool.id}>
                      {pool.name} (${pool.current_amount.toFixed(2)})
                    </option>
                  ))}
                </select>
              </div>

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
                  {editingGoal ? 'Update' : 'Add'}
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

      {/* Analysis Modal */}
      {selectedGoalAnalysis && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Goal Analysis: {selectedGoalAnalysis.goal.name}
            </h2>

            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-blue-900 mb-2">
                      {selectedGoalAnalysis.analysis.recommendation}
                    </p>
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      selectedGoalAnalysis.analysis.onTrack
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {selectedGoalAnalysis.analysis.onTrack ? '✓ On Track' : '✗ Behind Schedule'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Amount Remaining</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${selectedGoalAnalysis.analysis.amountRemaining.toFixed(2)}
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Days Remaining</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {selectedGoalAnalysis.analysis.daysRemaining}
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Required / Month</p>
                  <p className="text-2xl font-bold text-blue-600">
                    ${selectedGoalAnalysis.analysis.monthlyRequired}
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Required / Week</p>
                  <p className="text-2xl font-bold text-blue-600">
                    ${selectedGoalAnalysis.analysis.weeklyRequired}
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Required / Day</p>
                  <p className="text-2xl font-bold text-blue-600">
                    ${selectedGoalAnalysis.analysis.dailyRequired}
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Avg Monthly Savings</p>
                  <p className="text-2xl font-bold text-green-600">
                    ${selectedGoalAnalysis.analysis.averageMonthlySavings}
                  </p>
                </div>
              </div>

              {selectedGoalAnalysis.analysis.projectedCompletion && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-sm text-yellow-800">
                    <strong>Projected Completion:</strong> {selectedGoalAnalysis.analysis.projectedCompletion}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={() => setSelectedGoalAnalysis(null)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
