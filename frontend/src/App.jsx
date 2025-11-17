import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, CreditCard, TrendingUp, Target, Calendar, PiggyBank, Upload } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budgets from './pages/Budgets';
import SavingsPools from './pages/SavingsPools';
import Goals from './pages/Goals';
import FutureExpenses from './pages/FutureExpenses';
import ImportCSV from './pages/ImportCSV';
import './App.css';

function Navigation() {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/transactions', icon: CreditCard, label: 'Transactions' },
    { path: '/budgets', icon: TrendingUp, label: 'Budgets' },
    { path: '/savings', icon: PiggyBank, label: 'Savings' },
    { path: '/goals', icon: Target, label: 'Goals' },
    { path: '/future-expenses', icon: Calendar, label: 'Future Expenses' },
    { path: '/import', icon: Upload, label: 'Import CSV' },
  ];

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <PiggyBank className="w-8 h-8 text-blue-600" />
            <h1 className="text-xl font-bold text-gray-900">Finance Tracker</h1>
          </div>
          <div className="flex space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden md:inline">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/budgets" element={<Budgets />} />
            <Route path="/savings" element={<SavingsPools />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/future-expenses" element={<FutureExpenses />} />
            <Route path="/import" element={<ImportCSV />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
