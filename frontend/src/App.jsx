import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, CreditCard, TrendingUp, Target, Calendar, PiggyBank, Upload, Wallet } from 'lucide-react';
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
    { path: '/', icon: LayoutDashboard, label: 'Dashboard', color: 'from-blue-500 to-blue-600' },
    { path: '/transactions', icon: CreditCard, label: 'Transactions', color: 'from-purple-500 to-purple-600' },
    { path: '/budgets', icon: TrendingUp, label: 'Budgets', color: 'from-green-500 to-green-600' },
    { path: '/savings', icon: PiggyBank, label: 'Savings', color: 'from-pink-500 to-pink-600' },
    { path: '/goals', icon: Target, label: 'Goals', color: 'from-orange-500 to-orange-600' },
    { path: '/future-expenses', icon: Calendar, label: 'Future', color: 'from-indigo-500 to-indigo-600' },
    { path: '/import', icon: Upload, label: 'Import', color: 'from-teal-500 to-teal-600' },
  ];

  return (
    <nav className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 shadow-xl">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="bg-white/20 backdrop-blur-sm p-2 rounded-xl">
              <Wallet className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">
                Finance Tracker
              </h1>
              <p className="text-xs text-white/80">Manage your money smartly</p>
            </div>
          </div>

          {/* Navigation Items */}
          <div className="flex space-x-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`group relative flex items-center space-x-2 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-white text-purple-600 shadow-lg scale-105'
                      : 'text-white/90 hover:bg-white/20 hover:text-white hover:scale-105'
                  }`}
                >
                  <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${isActive ? 'text-purple-600' : ''}`} />
                  <span className="hidden lg:inline text-sm font-semibold">{item.label}</span>

                  {/* Active indicator */}
                  {isActive && (
                    <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-purple-600 rounded-full" />
                  )}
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
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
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
