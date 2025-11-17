import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, AlertTriangle, Clock, Plane } from 'lucide-react';
import { api } from '../api';

export default function SavingsPools() {
  const [pools, setPools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPool, setEditingPool] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'emergency',
    target_amount: '',
    current_amount: '',
    description: ''
  });

  useEffect(() => {
    loadPools();
  }, []);

  async function loadPools() {
    setLoading(true);
    try {
      const data = await api.getSavingsPools();
      setPools(data);
    } catch (error) {
      console.error('Failed to load savings pools:', error);
    } finally {
      setLoading(false);
    }
  }

  function openModal(pool = null) {
    if (pool) {
      setEditingPool(pool);
      setFormData({
        name: pool.name,
        type: pool.type,
        target_amount: pool.target_amount || '',
        current_amount: pool.current_amount || '',
        description: pool.description || ''
      });
    } else {
      setEditingPool(null);
      setFormData({
        name: '',
        type: 'emergency',
        target_amount: '',
        current_amount: '',
        description: ''
      });
    }
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editingPool) {
        await api.updateSavingsPool(editingPool.id, formData);
      } else {
        await api.addSavingsPool(formData);
      }
      setShowModal(false);
      loadPools();
    } catch (error) {
      console.error('Failed to save savings pool:', error);
      alert('Failed to save savings pool');
    }
  }

  async function handleDelete(id) {
    if (confirm('Are you sure you want to delete this savings pool?')) {
      try {
        await api.deleteSavingsPool(id);
        loadPools();
      } catch (error) {
        console.error('Failed to delete savings pool:', error);
      }
    }
  }

  function getTypeIcon(type) {
    switch (type) {
      case 'emergency':
        return <AlertTriangle className="w-6 h-6" />;
      case 'temporary':
        return <Clock className="w-6 h-6" />;
      case 'discretionary':
        return <Plane className="w-6 h-6" />;
      default:
        return null;
    }
  }

  function getTypeColor(type) {
    switch (type) {
      case 'emergency':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'temporary':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'discretionary':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  }

  const poolsByType = {
    emergency: pools.filter(p => p.type === 'emergency'),
    temporary: pools.filter(p => p.type === 'temporary'),
    discretionary: pools.filter(p => p.type === 'discretionary')
  };

  const totalSavings = pools.reduce((sum, pool) => sum + (pool.current_amount || 0), 0);

  function PoolCard({ pool }) {
    const progress = pool.target_amount
      ? (pool.current_amount / pool.target_amount) * 100
      : 0;

    return (
      <div className={`border-2 rounded-lg p-5 ${getTypeColor(pool.type)}`}>
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3">
            {getTypeIcon(pool.type)}
            <div>
              <h3 className="font-semibold text-lg">{pool.name}</h3>
              {pool.description && (
                <p className="text-sm opacity-80 mt-1">{pool.description}</p>
              )}
            </div>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => openModal(pool)}
              className="p-1 hover:bg-white hover:bg-opacity-50 rounded"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleDelete(pool.id)}
              className="p-1 hover:bg-white hover:bg-opacity-50 rounded"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-baseline">
            <span className="text-sm font-medium">Current Balance</span>
            <span className="text-2xl font-bold">
              ${(pool.current_amount || 0).toFixed(2)}
            </span>
          </div>

          {pool.target_amount && (
            <>
              <div className="flex justify-between text-sm">
                <span>Target</span>
                <span className="font-semibold">${pool.target_amount.toFixed(2)}</span>
              </div>

              <div className="relative w-full h-3 bg-white bg-opacity-50 rounded-full overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-current opacity-60 transition-all"
                  style={{ width: `${Math.min(progress, 100)}%` }}
                />
              </div>

              <div className="flex justify-between text-sm">
                <span>{progress.toFixed(1)}% complete</span>
                <span className="font-semibold">
                  ${(pool.target_amount - pool.current_amount).toFixed(2)} to go
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Savings Pools</h1>
          <p className="text-sm text-gray-600 mt-1">
            Total Savings: <span className="font-bold text-green-600">${totalSavings.toFixed(2)}</span>
          </p>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Savings Pool</span>
        </button>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="text-sm text-blue-800">
          <p className="font-semibold mb-2">Types of Savings Pools:</p>
          <ul className="list-disc list-inside space-y-1">
            <li><strong>Emergency Fund:</strong> For unexpected expenses and emergencies</li>
            <li><strong>Temporary Savings:</strong> For regular bills like rent, utilities (short-term needs)</li>
            <li><strong>Discretionary Savings:</strong> For travel, hobbies, and other wants</li>
          </ul>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading savings pools...</div>
        </div>
      ) : (
        <>
          {/* Emergency Fund */}
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <h2 className="text-lg font-semibold text-gray-900">Emergency Fund</h2>
            </div>
            {poolsByType.emergency.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {poolsByType.emergency.map(pool => (
                  <PoolCard key={pool.id} pool={pool} />
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center text-gray-500">
                No emergency fund pools yet. Click "Add Savings Pool" to create one.
              </div>
            )}
          </div>

          {/* Temporary Savings */}
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <Clock className="w-5 h-5 text-yellow-600" />
              <h2 className="text-lg font-semibold text-gray-900">Temporary Savings</h2>
            </div>
            {poolsByType.temporary.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {poolsByType.temporary.map(pool => (
                  <PoolCard key={pool.id} pool={pool} />
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center text-gray-500">
                No temporary savings pools yet. Click "Add Savings Pool" to create one.
              </div>
            )}
          </div>

          {/* Discretionary Savings */}
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <Plane className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-semibold text-gray-900">Discretionary Savings</h2>
            </div>
            {poolsByType.discretionary.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {poolsByType.discretionary.map(pool => (
                  <PoolCard key={pool.id} pool={pool} />
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center text-gray-500">
                No discretionary savings pools yet. Click "Add Savings Pool" to create one.
              </div>
            )}
          </div>
        </>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {editingPool ? 'Edit Savings Pool' : 'Add Savings Pool'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="emergency">Emergency Fund</option>
                  <option value="temporary">Temporary Savings</option>
                  <option value="discretionary">Discretionary Savings</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-gray-500">$</span>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.current_amount}
                    onChange={(e) => setFormData({ ...formData, current_amount: e.target.value })}
                    className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Target Amount (Optional)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-gray-500">$</span>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.target_amount}
                    onChange={(e) => setFormData({ ...formData, target_amount: e.target.value })}
                    className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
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
                  {editingPool ? 'Update' : 'Add'}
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
    </div>
  );
}
