const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const Papa = require('papaparse');
const crypto = require('crypto');
const fs = require('fs');
const db = require('./database');

const app = express();
const upload = multer({ dest: 'uploads/' });

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Helper function to generate transaction hash for duplicate detection
function generateTransactionHash(date, description, amount, account) {
  const data = `${date}-${description}-${amount}-${account}`;
  return crypto.createHash('md5').update(data).digest('hex');
}

// Helper function to run database queries with promises
function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

function dbGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function dbAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// ============= TRANSACTIONS API =============

// Get all transactions
app.get('/api/transactions', async (req, res) => {
  try {
    const { startDate, endDate, category, type } = req.query;
    let sql = 'SELECT * FROM transactions WHERE 1=1';
    const params = [];

    if (startDate) {
      sql += ' AND date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      sql += ' AND date <= ?';
      params.push(endDate);
    }
    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (type) {
      sql += ' AND type = ?';
      params.push(type);
    }

    sql += ' ORDER BY date DESC, id DESC';
    const transactions = await dbAll(sql, params);
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add single transaction
app.post('/api/transactions', async (req, res) => {
  try {
    const { date, description, amount, category, account, type } = req.body;
    const hash = generateTransactionHash(date, description, amount, account || 'manual');

    const result = await dbRun(
      `INSERT INTO transactions (date, description, amount, category, account, hash, type)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [date, description, amount, category, account || 'manual', hash, type || 'expense']
    );

    res.json({ id: result.lastID, message: 'Transaction added successfully' });
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      res.status(409).json({ error: 'Duplicate transaction detected' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// Update transaction
app.put('/api/transactions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { date, description, amount, category, type } = req.body;

    await dbRun(
      `UPDATE transactions
       SET date = ?, description = ?, amount = ?, category = ?, type = ?
       WHERE id = ?`,
      [date, description, amount, category, type, id]
    );

    res.json({ message: 'Transaction updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete transaction
app.delete('/api/transactions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await dbRun('DELETE FROM transactions WHERE id = ?', [id]);
    res.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============= CSV IMPORT API =============

app.post('/api/import/csv', upload.single('file'), async (req, res) => {
  try {
    const { account, bankFormat } = req.body;
    const fileContent = fs.readFileSync(req.file.path, 'utf8');

    Papa.parse(fileContent, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const transactions = [];
        const duplicates = [];
        let imported = 0;

        for (const row of results.data) {
          let date, description, amount;

          // Parse different bank formats
          switch (bankFormat) {
            case 'chase':
              date = row['Transaction Date'] || row['Post Date'];
              description = row['Description'];
              amount = parseFloat(row['Amount']);
              break;
            case 'bofa':
              date = row['Date'];
              description = row['Description'] || row['Payee'];
              amount = parseFloat(row['Amount']);
              break;
            case 'amex':
              date = row['Date'];
              description = row['Description'];
              amount = parseFloat(row['Amount']);
              break;
            case 'citi':
              date = row['Date'];
              description = row['Description'];
              amount = parseFloat(row['Debit']) || -parseFloat(row['Credit']) || 0;
              break;
            case 'wells_fargo':
              date = row['Date'];
              description = row['Description'];
              amount = parseFloat(row['Amount']);
              break;
            default: // generic format
              date = row['Date'] || row['date'] || row['Transaction Date'];
              description = row['Description'] || row['description'] || row['Memo'];
              amount = parseFloat(row['Amount'] || row['amount'] || 0);
          }

          if (!date || !description || isNaN(amount)) continue;

          const hash = generateTransactionHash(date, description, amount, account);
          const type = amount > 0 ? 'income' : 'expense';
          const absAmount = Math.abs(amount);

          try {
            await dbRun(
              `INSERT INTO transactions (date, description, amount, category, account, hash, type)
               VALUES (?, ?, ?, ?, ?, ?, ?)`,
              [date, description, absAmount, 'Uncategorized', account, hash, type]
            );
            imported++;
            transactions.push({ date, description, amount: absAmount, type });
          } catch (error) {
            if (error.message.includes('UNIQUE constraint failed')) {
              duplicates.push({ date, description, amount: absAmount });
            }
          }
        }

        // Clean up uploaded file
        fs.unlinkSync(req.file.path);

        res.json({
          message: 'Import completed',
          imported,
          duplicates: duplicates.length,
          total: results.data.length,
          transactions,
          duplicatesList: duplicates
        });
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============= CATEGORIES API =============

app.get('/api/categories', async (req, res) => {
  try {
    const categories = await dbAll('SELECT * FROM categories ORDER BY name');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/categories', async (req, res) => {
  try {
    const { name, type, color } = req.body;
    const result = await dbRun(
      'INSERT INTO categories (name, type, color) VALUES (?, ?, ?)',
      [name, type, color || '#3B82F6']
    );
    res.json({ id: result.lastID, message: 'Category added successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============= BUDGETS API =============

// Get budget for specific month
app.get('/api/budgets/:year/:month', async (req, res) => {
  try {
    const { year, month } = req.params;

    // Get monthly budgets
    const monthlyBudgets = await dbAll(
      'SELECT * FROM monthly_budgets WHERE year = ? AND month = ?',
      [year, month]
    );

    // Get default budgets
    const defaultBudgets = await dbAll('SELECT * FROM default_budgets');

    // Merge them - monthly overrides default
    const budgetMap = new Map();

    defaultBudgets.forEach(b => {
      budgetMap.set(b.category, {
        category: b.category,
        amount: b.amount,
        isDefault: true
      });
    });

    monthlyBudgets.forEach(b => {
      budgetMap.set(b.category, {
        category: b.category,
        amount: b.amount,
        isDefault: false,
        id: b.id
      });
    });

    res.json(Array.from(budgetMap.values()));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Set default budget
app.post('/api/budgets/default', async (req, res) => {
  try {
    const { category, amount } = req.body;
    await dbRun(
      `INSERT INTO default_budgets (category, amount) VALUES (?, ?)
       ON CONFLICT(category) DO UPDATE SET amount = ?`,
      [category, amount, amount]
    );
    res.json({ message: 'Default budget set successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Set monthly budget (overrides default)
app.post('/api/budgets/monthly', async (req, res) => {
  try {
    const { category, year, month, amount } = req.body;
    await dbRun(
      `INSERT INTO monthly_budgets (category, year, month, amount) VALUES (?, ?, ?, ?)
       ON CONFLICT(category, month, year) DO UPDATE SET amount = ?`,
      [category, year, month, amount, amount]
    );
    res.json({ message: 'Monthly budget set successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all default budgets
app.get('/api/budgets/defaults', async (req, res) => {
  try {
    const budgets = await dbAll('SELECT * FROM default_budgets');
    res.json(budgets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============= SAVINGS POOLS API =============

app.get('/api/savings-pools', async (req, res) => {
  try {
    const pools = await dbAll('SELECT * FROM savings_pools ORDER BY type, name');
    res.json(pools);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/savings-pools', async (req, res) => {
  try {
    const { name, type, target_amount, current_amount, description } = req.body;
    const result = await dbRun(
      `INSERT INTO savings_pools (name, type, target_amount, current_amount, description)
       VALUES (?, ?, ?, ?, ?)`,
      [name, type, target_amount || null, current_amount || 0, description || '']
    );
    res.json({ id: result.lastID, message: 'Savings pool created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/savings-pools/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, target_amount, current_amount, description } = req.body;
    await dbRun(
      `UPDATE savings_pools
       SET name = ?, type = ?, target_amount = ?, current_amount = ?, description = ?
       WHERE id = ?`,
      [name, type, target_amount, current_amount, description, id]
    );
    res.json({ message: 'Savings pool updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/savings-pools/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await dbRun('DELETE FROM savings_pools WHERE id = ?', [id]);
    res.json({ message: 'Savings pool deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============= GOALS API =============

app.get('/api/goals', async (req, res) => {
  try {
    const goals = await dbAll(`
      SELECT g.*, sp.name as pool_name, sp.current_amount as pool_balance
      FROM goals g
      LEFT JOIN savings_pools sp ON g.savings_pool_id = sp.id
      ORDER BY g.target_date
    `);
    res.json(goals);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/goals', async (req, res) => {
  try {
    const { name, target_amount, target_date, current_saved, savings_pool_id, description } = req.body;
    const result = await dbRun(
      `INSERT INTO goals (name, target_amount, target_date, current_saved, savings_pool_id, description)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, target_amount, target_date, current_saved || 0, savings_pool_id || null, description || '']
    );
    res.json({ id: result.lastID, message: 'Goal created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/goals/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, target_amount, target_date, current_saved, savings_pool_id, description } = req.body;
    await dbRun(
      `UPDATE goals
       SET name = ?, target_amount = ?, target_date = ?, current_saved = ?,
           savings_pool_id = ?, description = ?
       WHERE id = ?`,
      [name, target_amount, target_date, current_saved, savings_pool_id, description, id]
    );
    res.json({ message: 'Goal updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/goals/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await dbRun('DELETE FROM goals WHERE id = ?', [id]);
    res.json({ message: 'Goal deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Goal analysis endpoint
app.get('/api/goals/:id/analysis', async (req, res) => {
  try {
    const { id } = req.params;
    const goal = await dbGet('SELECT * FROM goals WHERE id = ?', [id]);

    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    const today = new Date();
    const targetDate = new Date(goal.target_date);
    const daysRemaining = Math.ceil((targetDate - today) / (1000 * 60 * 60 * 24));
    const monthsRemaining = daysRemaining / 30;

    const amountRemaining = goal.target_amount - goal.current_saved;
    const monthlyRequired = monthsRemaining > 0 ? amountRemaining / monthsRemaining : amountRemaining;
    const weeklyRequired = daysRemaining > 0 ? amountRemaining / (daysRemaining / 7) : amountRemaining;
    const dailyRequired = daysRemaining > 0 ? amountRemaining / daysRemaining : amountRemaining;

    // Get average monthly savings if linked to a pool
    let averageMonthlySavings = 0;
    if (goal.savings_pool_id) {
      const pool = await dbGet('SELECT * FROM savings_pools WHERE id = ?', [goal.savings_pool_id]);
      // Simple estimation based on current balance
      averageMonthlySavings = pool ? pool.current_amount / 6 : 0; // Assume 6 months average
    }

    const projectedCompletion = averageMonthlySavings > 0
      ? new Date(today.getTime() + (amountRemaining / averageMonthlySavings) * 30 * 24 * 60 * 60 * 1000)
      : null;

    const onTrack = averageMonthlySavings >= monthlyRequired;

    res.json({
      goal,
      analysis: {
        daysRemaining,
        monthsRemaining: monthsRemaining.toFixed(1),
        amountRemaining,
        monthlyRequired: monthlyRequired.toFixed(2),
        weeklyRequired: weeklyRequired.toFixed(2),
        dailyRequired: dailyRequired.toFixed(2),
        averageMonthlySavings: averageMonthlySavings.toFixed(2),
        projectedCompletion: projectedCompletion ? projectedCompletion.toISOString().split('T')[0] : null,
        onTrack,
        recommendation: onTrack
          ? 'You are on track to meet your goal!'
          : `You need to save an additional $${(monthlyRequired - averageMonthlySavings).toFixed(2)}/month to stay on track.`
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============= FUTURE EXPENSES API =============

app.get('/api/future-expenses', async (req, res) => {
  try {
    const expenses = await dbAll('SELECT * FROM future_expenses ORDER BY date');
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/future-expenses', async (req, res) => {
  try {
    const { name, amount, date, category, is_recurring, recurrence_pattern, description } = req.body;
    const result = await dbRun(
      `INSERT INTO future_expenses (name, amount, date, category, is_recurring, recurrence_pattern, description)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, amount, date, category || 'Uncategorized', is_recurring || 0, recurrence_pattern || null, description || '']
    );
    res.json({ id: result.lastID, message: 'Future expense added successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/future-expenses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, amount, date, category, is_recurring, recurrence_pattern, description } = req.body;
    await dbRun(
      `UPDATE future_expenses
       SET name = ?, amount = ?, date = ?, category = ?, is_recurring = ?, recurrence_pattern = ?, description = ?
       WHERE id = ?`,
      [name, amount, date, category, is_recurring, recurrence_pattern, description, id]
    );
    res.json({ message: 'Future expense updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/future-expenses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await dbRun('DELETE FROM future_expenses WHERE id = ?', [id]);
    res.json({ message: 'Future expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============= ANALYTICS & FORECASTING API =============

app.get('/api/analytics/spending-by-category', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    let sql = `
      SELECT category, SUM(amount) as total, COUNT(*) as count
      FROM transactions
      WHERE type = 'expense'
    `;
    const params = [];

    if (startDate) {
      sql += ' AND date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      sql += ' AND date <= ?';
      params.push(endDate);
    }

    sql += ' GROUP BY category ORDER BY total DESC';
    const data = await dbAll(sql, params);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/analytics/income-vs-expenses', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    let sql = `
      SELECT
        type,
        strftime('%Y-%m', date) as month,
        SUM(amount) as total
      FROM transactions
      WHERE 1=1
    `;
    const params = [];

    if (startDate) {
      sql += ' AND date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      sql += ' AND date <= ?';
      params.push(endDate);
    }

    sql += ' GROUP BY type, month ORDER BY month';
    const data = await dbAll(sql, params);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Forecast future balance
app.get('/api/forecast', async (req, res) => {
  try {
    const { targetDate, currentBalance } = req.query;

    // Get average monthly income and expenses from last 3 months
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    const threeMonthsAgoStr = threeMonthsAgo.toISOString().split('T')[0];

    const avgIncome = await dbGet(`
      SELECT AVG(monthly_total) as avg_income
      FROM (
        SELECT strftime('%Y-%m', date) as month, SUM(amount) as monthly_total
        FROM transactions
        WHERE type = 'income' AND date >= ?
        GROUP BY month
      )
    `, [threeMonthsAgoStr]);

    const avgExpenses = await dbGet(`
      SELECT AVG(monthly_total) as avg_expenses
      FROM (
        SELECT strftime('%Y-%m', date) as month, SUM(amount) as monthly_total
        FROM transactions
        WHERE type = 'expense' AND date >= ?
        GROUP BY month
      )
    `, [threeMonthsAgoStr]);

    // Get future expenses up to target date
    const futureExpenses = await dbAll(
      'SELECT * FROM future_expenses WHERE date <= ?',
      [targetDate]
    );

    const totalFutureExpenses = futureExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    const today = new Date();
    const target = new Date(targetDate);
    const monthsUntilTarget = (target - today) / (1000 * 60 * 60 * 24 * 30);

    const projectedIncome = (avgIncome.avg_income || 0) * monthsUntilTarget;
    const projectedExpenses = (avgExpenses.avg_expenses || 0) * monthsUntilTarget;
    const netChange = projectedIncome - projectedExpenses - totalFutureExpenses;
    const projectedBalance = parseFloat(currentBalance || 0) + netChange;

    res.json({
      currentBalance: parseFloat(currentBalance || 0),
      targetDate,
      monthsUntilTarget: monthsUntilTarget.toFixed(1),
      avgMonthlyIncome: (avgIncome.avg_income || 0).toFixed(2),
      avgMonthlyExpenses: (avgExpenses.avg_expenses || 0).toFixed(2),
      projectedIncome: projectedIncome.toFixed(2),
      projectedExpenses: projectedExpenses.toFixed(2),
      futureExpenses: totalFutureExpenses.toFixed(2),
      netChange: netChange.toFixed(2),
      projectedBalance: projectedBalance.toFixed(2)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============= DASHBOARD SUMMARY API =============

app.get('/api/dashboard/summary', async (req, res) => {
  try {
    const { month, year } = req.query;
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = new Date(year, month, 0).toISOString().split('T')[0];

    // Total income and expenses for the month
    const totals = await dbGet(`
      SELECT
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expenses
      FROM transactions
      WHERE date >= ? AND date <= ?
    `, [startDate, endDate]);

    // Spending by category
    const categorySpending = await dbAll(`
      SELECT category, SUM(amount) as total
      FROM transactions
      WHERE type = 'expense' AND date >= ? AND date <= ?
      GROUP BY category
      ORDER BY total DESC
    `, [startDate, endDate]);

    // Total savings across all pools
    const savingsTotal = await dbGet(`
      SELECT SUM(current_amount) as total_savings
      FROM savings_pools
    `);

    // Active goals count
    const goalsCount = await dbGet(`
      SELECT COUNT(*) as count
      FROM goals
      WHERE target_date >= date('now')
    `);

    res.json({
      month,
      year,
      totalIncome: totals.total_income || 0,
      totalExpenses: totals.total_expenses || 0,
      netIncome: (totals.total_income || 0) - (totals.total_expenses || 0),
      categorySpending,
      totalSavings: savingsTotal.total_savings || 0,
      activeGoals: goalsCount.count
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
