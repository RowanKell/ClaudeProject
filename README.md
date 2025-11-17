# Personal Finance Tracker

A comprehensive, full-stack budget and finance tracking application with powerful features for managing your money, setting goals, and forecasting your financial future.

## Features

### 1. **Sleek, Minimal UI**
- Clean, distraction-free interface built with React and Tailwind CSS
- Intuitive navigation with clear visual hierarchy
- Responsive design that works on desktop and mobile

### 2. **Category Budget Management**
- Set **default budgets** that apply to all months
- Override with **monthly budgets** for specific months
- Visual progress bars showing budget utilization
- Color-coded alerts when approaching or exceeding budgets

### 3. **CSV Statement Import**
- Import transactions from multiple banks with one click
- Supports: Chase, Bank of America, American Express, Citi, Wells Fargo, and generic formats
- **Automatic duplicate detection** prevents double-counting
- Bulk import with detailed results and error reporting

### 4. **Financial Goals Analyzer**
- Create goals with target amounts and dates
- **Smart analysis** tells you if you need to save more or less
- Daily, weekly, and monthly savings recommendations
- Link goals to savings pools for automated tracking

### 5. **Savings Pools**
Three distinct types of savings accounts:
- **Emergency Fund**: For unexpected expenses
- **Temporary Savings**: For rent, utilities, and short-term needs
- **Discretionary Savings**: For travel, hobbies, and lifestyle

### 6. **Future Expenses & Forecasting**
- Plan upcoming expenses with dates and amounts
- Mark expenses as recurring (monthly, yearly, etc.)
- **Balance forecasting** shows projected balance at any future date
- Accounts for average income/expenses + scheduled future expenses

### 7. **Dashboard & Analytics**
- Overview of income, expenses, and net savings
- Spending breakdown by category (pie charts and lists)
- Monthly trends and savings rate calculations
- Quick stats for daily averages and active goals

## Technology Stack

### Backend
- **Node.js** + **Express**: REST API server
- **SQLite**: Lightweight, portable database
- **Papaparse**: CSV parsing with multi-bank support
- **Crypto**: Hash-based duplicate detection

### Frontend
- **React** + **Vite**: Fast, modern frontend framework
- **React Router**: Client-side routing
- **Tailwind CSS**: Utility-first styling
- **Recharts**: Data visualization
- **Lucide React**: Beautiful icons
- **date-fns**: Date manipulation

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Step 1: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 2: Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### Step 3: Start the Backend Server

```bash
cd ../backend
npm start
```

The backend will run on `http://localhost:3001`

### Step 4: Start the Frontend Development Server

In a new terminal:

```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:5173` (or another port if 5173 is busy)

### Step 5: Access the Application

Open your browser and navigate to `http://localhost:5173`

## Usage Guide

### Getting Started

1. **Import Your First Transactions**
   - Go to "Import CSV" in the navigation
   - Select your bank format
   - Enter an account name (e.g., "Chase Sapphire")
   - Upload your CSV file
   - Review imported transactions

2. **Set Up Budgets**
   - Navigate to "Budgets"
   - Click "Set Budget" on any category
   - Choose between setting a default budget (all months) or monthly budget
   - Watch the progress bars update as you spend

3. **Create Savings Pools**
   - Go to "Savings"
   - Click "Add Savings Pool"
   - Choose type: Emergency, Temporary, or Discretionary
   - Set current balance and optional target amount

4. **Set Financial Goals**
   - Navigate to "Goals"
   - Click "Add Goal"
   - Enter goal name, target amount, and target date
   - Optionally link to a savings pool
   - Click the analysis icon to see if you're on track

5. **Plan Future Expenses**
   - Go to "Future Expenses"
   - Add upcoming bills, purchases, or payments
   - Mark recurring expenses (rent, subscriptions)
   - Use "Forecast Balance" to see your projected balance

### CSV Import Formats

The application supports these CSV column formats:

**Chase:**
- Transaction Date
- Description
- Amount

**Bank of America:**
- Date
- Description (or Payee)
- Amount

**American Express:**
- Date
- Description
- Amount

**Citi:**
- Date
- Description
- Debit / Credit (separate columns)

**Wells Fargo:**
- Date
- Description
- Amount

**Generic:**
- Date
- Description
- Amount

If your bank uses different column names, try the "Generic" format first, or rename your CSV columns to match one of the supported formats.

### Tips & Best Practices

1. **Start with Default Budgets**: Set default budgets for your regular categories first, then adjust specific months as needed.

2. **Import Regularly**: Import your statements monthly to keep your data up to date and duplicate detection working properly.

3. **Use Savings Pools**: Create at least an emergency fund pool and track your progress toward financial security.

4. **Review Goals Monthly**: Check your goals analysis monthly and adjust your savings rate as needed.

5. **Plan Ahead**: Add all known future expenses (annual insurance, taxes, etc.) to get accurate balance forecasts.

## Database Schema

The application uses SQLite with the following tables:

- **transactions**: All financial transactions (income and expenses)
- **categories**: Spending and income categories with colors
- **monthly_budgets**: Month-specific budget overrides
- **default_budgets**: Default budgets applied to all months
- **savings_pools**: Three types of savings accounts
- **goals**: Financial goals with target amounts and dates
- **future_expenses**: Planned future expenses with dates

Database location: `backend/finance.db`

## API Endpoints

### Transactions
- `GET /api/transactions` - Get all transactions with optional filters
- `POST /api/transactions` - Add a new transaction
- `PUT /api/transactions/:id` - Update a transaction
- `DELETE /api/transactions/:id` - Delete a transaction

### CSV Import
- `POST /api/import/csv` - Import transactions from CSV

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Add a new category

### Budgets
- `GET /api/budgets/:year/:month` - Get budgets for a specific month
- `GET /api/budgets/defaults` - Get all default budgets
- `POST /api/budgets/default` - Set a default budget
- `POST /api/budgets/monthly` - Set a monthly budget

### Savings Pools
- `GET /api/savings-pools` - Get all savings pools
- `POST /api/savings-pools` - Create a new pool
- `PUT /api/savings-pools/:id` - Update a pool
- `DELETE /api/savings-pools/:id` - Delete a pool

### Goals
- `GET /api/goals` - Get all goals
- `POST /api/goals` - Create a new goal
- `PUT /api/goals/:id` - Update a goal
- `DELETE /api/goals/:id` - Delete a goal
- `GET /api/goals/:id/analysis` - Get goal analysis and recommendations

### Future Expenses
- `GET /api/future-expenses` - Get all future expenses
- `POST /api/future-expenses` - Add a future expense
- `PUT /api/future-expenses/:id` - Update a future expense
- `DELETE /api/future-expenses/:id` - Delete a future expense

### Analytics
- `GET /api/analytics/spending-by-category` - Get spending breakdown
- `GET /api/analytics/income-vs-expenses` - Get income vs expenses over time
- `GET /api/forecast` - Get balance forecast for a target date
- `GET /api/dashboard/summary` - Get dashboard summary for a month

## Development

### Project Structure

```
ClaudeProject/
├── backend/
│   ├── database.js          # Database initialization and schema
│   ├── server.js            # Express server and API routes
│   ├── package.json         # Backend dependencies
│   └── finance.db           # SQLite database (created on first run)
├── frontend/
│   ├── src/
│   │   ├── pages/          # React page components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Transactions.jsx
│   │   │   ├── Budgets.jsx
│   │   │   ├── SavingsPools.jsx
│   │   │   ├── Goals.jsx
│   │   │   ├── FutureExpenses.jsx
│   │   │   └── ImportCSV.jsx
│   │   ├── App.jsx         # Main app component with routing
│   │   ├── api.js          # API client functions
│   │   ├── index.css       # Tailwind CSS imports
│   │   └── main.jsx        # React entry point
│   ├── package.json        # Frontend dependencies
│   └── vite.config.js      # Vite configuration
└── README.md               # This file
```

### Building for Production

**Backend:**
```bash
cd backend
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
```

The built files will be in `frontend/dist/` and can be served by any static file server or integrated with the backend.

## Troubleshooting

### Port Already in Use
If port 3001 or 5173 is already in use:
- Backend: Set `PORT` environment variable: `PORT=3002 npm start`
- Frontend: Vite will automatically use the next available port

### Database Issues
If you encounter database errors:
- Delete `backend/finance.db` to reset the database
- Restart the backend server to recreate the database

### CSV Import Not Working
- Ensure your CSV file has headers in the first row
- Try the "Generic" format if your bank isn't listed
- Check that dates are in YYYY-MM-DD or MM/DD/YYYY format

### Frontend Not Connecting to Backend
- Verify backend is running on port 3001
- Check browser console for CORS errors
- Ensure `API_BASE_URL` in `frontend/src/api.js` is correct

## Ubuntu-Specific Notes

This application is fully compatible with Ubuntu and has been tested on Ubuntu systems. All dependencies (Node.js, SQLite) work seamlessly on Ubuntu.

**To install Node.js on Ubuntu:**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

## Future Enhancements

Potential features for future versions:
- Multi-currency support
- Receipt photo uploads and OCR
- Bank account linking via Plaid
- Budget templates and recommendations
- Export to PDF/Excel
- Mobile app (React Native)
- Budget sharing for families
- Investment tracking
- Debt payoff calculator

## License

MIT License - Feel free to use this for personal or commercial projects.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

**Built with ❤️ for better financial management**
