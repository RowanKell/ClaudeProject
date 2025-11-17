const API_BASE_URL = 'http://localhost:3001/api';

export const api = {
  // Transactions
  async getTransactions(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/transactions?${queryString}`);
    return response.json();
  },

  async addTransaction(transaction) {
    const response = await fetch(`${API_BASE_URL}/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(transaction),
    });
    return response.json();
  },

  async updateTransaction(id, transaction) {
    const response = await fetch(`${API_BASE_URL}/transactions/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(transaction),
    });
    return response.json();
  },

  async deleteTransaction(id) {
    const response = await fetch(`${API_BASE_URL}/transactions/${id}`, {
      method: 'DELETE',
    });
    return response.json();
  },

  // CSV Import
  async importCSV(file, account, bankFormat) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('account', account);
    formData.append('bankFormat', bankFormat);

    const response = await fetch(`${API_BASE_URL}/import/csv`, {
      method: 'POST',
      body: formData,
    });
    return response.json();
  },

  // Categories
  async getCategories() {
    const response = await fetch(`${API_BASE_URL}/categories`);
    return response.json();
  },

  async addCategory(category) {
    const response = await fetch(`${API_BASE_URL}/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(category),
    });
    return response.json();
  },

  // Budgets
  async getBudget(year, month) {
    const response = await fetch(`${API_BASE_URL}/budgets/${year}/${month}`);
    return response.json();
  },

  async getDefaultBudgets() {
    const response = await fetch(`${API_BASE_URL}/budgets/defaults`);
    return response.json();
  },

  async setDefaultBudget(category, amount) {
    const response = await fetch(`${API_BASE_URL}/budgets/default`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, amount }),
    });
    return response.json();
  },

  async setMonthlyBudget(category, year, month, amount) {
    const response = await fetch(`${API_BASE_URL}/budgets/monthly`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, year, month, amount }),
    });
    return response.json();
  },

  // Savings Pools
  async getSavingsPools() {
    const response = await fetch(`${API_BASE_URL}/savings-pools`);
    return response.json();
  },

  async addSavingsPool(pool) {
    const response = await fetch(`${API_BASE_URL}/savings-pools`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pool),
    });
    return response.json();
  },

  async updateSavingsPool(id, pool) {
    const response = await fetch(`${API_BASE_URL}/savings-pools/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pool),
    });
    return response.json();
  },

  async deleteSavingsPool(id) {
    const response = await fetch(`${API_BASE_URL}/savings-pools/${id}`, {
      method: 'DELETE',
    });
    return response.json();
  },

  // Goals
  async getGoals() {
    const response = await fetch(`${API_BASE_URL}/goals`);
    return response.json();
  },

  async addGoal(goal) {
    const response = await fetch(`${API_BASE_URL}/goals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(goal),
    });
    return response.json();
  },

  async updateGoal(id, goal) {
    const response = await fetch(`${API_BASE_URL}/goals/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(goal),
    });
    return response.json();
  },

  async deleteGoal(id) {
    const response = await fetch(`${API_BASE_URL}/goals/${id}`, {
      method: 'DELETE',
    });
    return response.json();
  },

  async getGoalAnalysis(id) {
    const response = await fetch(`${API_BASE_URL}/goals/${id}/analysis`);
    return response.json();
  },

  // Future Expenses
  async getFutureExpenses() {
    const response = await fetch(`${API_BASE_URL}/future-expenses`);
    return response.json();
  },

  async addFutureExpense(expense) {
    const response = await fetch(`${API_BASE_URL}/future-expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(expense),
    });
    return response.json();
  },

  async updateFutureExpense(id, expense) {
    const response = await fetch(`${API_BASE_URL}/future-expenses/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(expense),
    });
    return response.json();
  },

  async deleteFutureExpense(id) {
    const response = await fetch(`${API_BASE_URL}/future-expenses/${id}`, {
      method: 'DELETE',
    });
    return response.json();
  },

  // Analytics
  async getSpendingByCategory(startDate, endDate) {
    const params = new URLSearchParams({ startDate, endDate }).toString();
    const response = await fetch(`${API_BASE_URL}/analytics/spending-by-category?${params}`);
    return response.json();
  },

  async getIncomeVsExpenses(startDate, endDate) {
    const params = new URLSearchParams({ startDate, endDate }).toString();
    const response = await fetch(`${API_BASE_URL}/analytics/income-vs-expenses?${params}`);
    return response.json();
  },

  async getForecast(targetDate, currentBalance) {
    const params = new URLSearchParams({ targetDate, currentBalance }).toString();
    const response = await fetch(`${API_BASE_URL}/forecast?${params}`);
    return response.json();
  },

  // Dashboard
  async getDashboardSummary(month, year) {
    const params = new URLSearchParams({ month, year }).toString();
    const response = await fetch(`${API_BASE_URL}/dashboard/summary?${params}`);
    return response.json();
  },
};
