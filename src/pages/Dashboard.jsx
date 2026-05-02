import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend 
} from 'recharts';
import { 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Wallet, 
  TrendingUp,
  Clock,
  ArrowRightLeft
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({ income: 0, expenses: 0, balance: 0 });
  const [chartData, setChartData] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. Get Currency Settings from Local Storage
  const appCurrency = localStorage.getItem('app_currency') || 'INR';
  const appLocale = localStorage.getItem('app_locale') || 'en-IN';

  // 2. Helper function to format money dynamically
  const formatMoney = (amount) => {
    return new Intl.NumberFormat(appLocale, {
      style: 'currency',
      currency: appCurrency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    
    // Fetch all transactions with categories
    const { data: transactions, error } = await supabase
      .from('transactions')
      .select('*, categories(name, color)')
      .order('date', { ascending: false });

    if (error) {
      console.error(error);
      setLoading(false);
      return;
    }

    // Calculate Totals (Ignoring 'transfer' so it doesn't inflate income/expenses)
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + Number(t.amount), 0);
    
    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => acc + Math.abs(Number(t.amount)), 0);

    setStats({
      income,
      expenses,
      balance: income - expenses
    });

    // Format Data for Pie Chart (Expenses by Category)
    const categoryMap = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => {
        const catName = t.categories?.name || 'Uncategorized';
        acc[catName] = (acc[catName] || 0) + Math.abs(Number(t.amount));
        return acc;
      }, {});

    const formattedChartData = Object.keys(categoryMap).map(key => ({
      name: key,
      value: categoryMap[key]
    }));

    setChartData(formattedChartData);

    // Get Recent 5 Transactions
    setRecentTransactions(transactions.slice(0, 5));
    setLoading(false);
  };

  // Modern Color Palette for Chart
  const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center p-10">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Financial Overview</h1>
        <p className="text-gray-500 font-medium mt-1">Here's what's happening with your money.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Income" 
          amount={formatMoney(stats.income)} 
          icon={<ArrowUpCircle className="text-green-500" size={24} />} 
          trend="Inflow"
          color="text-green-600"
        />
        <StatCard 
          title="Total Expenses" 
          amount={formatMoney(stats.expenses)} 
          icon={<ArrowDownCircle className="text-red-500" size={24} />} 
          trend="Outflow"
          color="text-red-600"
        />
        <StatCard 
          title="Net Balance" 
          amount={formatMoney(stats.balance)} 
          icon={<Wallet className="text-purple-500" size={24} />} 
          trend="Available"
          color="text-gray-900"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Spending Chart */}
        <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-black flex items-center gap-3">
              <div className="p-2 bg-purple-50 rounded-xl text-purple-600">
                <TrendingUp size={20} />
              </div>
              Spending Breakdown
            </h2>
          </div>
          
          {chartData.length > 0 ? (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={110}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => formatMoney(value)}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                  />
                  <Legend iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center text-gray-400 font-bold text-sm bg-gray-50 rounded-2xl border-2 border-dashed border-gray-100">
              No expense data to display
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-black flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-xl text-blue-600">
                <Clock size={20} />
              </div>
              Recent Activity
            </h2>
          </div>
          
          <div className="space-y-3">
            {recentTransactions.map((t) => (
              <div key={t.id} className="flex items-center justify-between p-4 bg-gray-50/50 hover:bg-gray-100/80 rounded-[20px] transition-colors group">
                <div className="flex items-center gap-4">
                  
                  {/* Dynamic Icon based on Type */}
                  <div className={`w-12 h-12 rounded-[16px] flex items-center justify-center font-black text-sm
                    ${t.type === 'income' ? 'bg-green-100 text-green-600' : 
                      t.type === 'expense' ? 'bg-red-100 text-red-600' : 
                      'bg-purple-100 text-purple-600'}`}
                  >
                    {t.type === 'transfer' ? <ArrowRightLeft size={18} /> : (t.categories?.name?.substring(0,2).toUpperCase() || 'TX')}
                  </div>
                  
                  <div>
                    <p className="font-bold text-gray-800 text-sm md:text-base">{t.description}</p>
                    <p className="text-xs font-medium text-gray-400 mt-0.5">{t.date}</p>
                  </div>
                </div>

                {/* Amount Formatting */}
                <p className={`font-black text-sm md:text-base
                  ${t.type === 'income' ? 'text-green-600' : 
                    t.type === 'expense' ? 'text-red-600' : 
                    'text-gray-800'}`}
                >
                  {t.type === 'income' ? '+' : t.type === 'expense' ? '-' : ''}
                  {formatMoney(Math.abs(t.amount))}
                </p>
              </div>
            ))}

            {recentTransactions.length === 0 && (
              <p className="text-center text-gray-400 font-bold text-sm py-10 bg-gray-50 rounded-[20px] border-2 border-dashed border-gray-100">
                No recent transactions.
              </p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

// Sub-component for the Top Cards
const StatCard = ({ title, amount, icon, trend, color }) => (
  <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-gray-50 rounded-2xl">
        {icon}
      </div>
      <span className="text-xs font-black text-gray-400 bg-gray-50 px-3 py-1.5 rounded-xl uppercase tracking-widest">
        {trend}
      </span>
    </div>
    <div>
      <p className="text-sm font-bold text-gray-400 tracking-wide">{title}</p>
      <h3 className={`text-3xl font-black mt-1 ${color}`}>
        {amount}
      </h3>
    </div>
  </div>
);

export default Dashboard;