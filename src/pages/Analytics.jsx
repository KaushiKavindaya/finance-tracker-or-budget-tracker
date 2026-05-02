import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { TrendingUp, Target, Award, BarChart2 } from 'lucide-react';

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [monthlyData, setMonthlyData] = useState([]);
  const [insights, setInsights] = useState({
    savingsRate: 0,
    topCategory: 'None',
    totalSaved: 0
  });

  // Currency Settings
  const appCurrency = localStorage.getItem('app_currency') || 'INR';
  const appLocale = localStorage.getItem('app_locale') || 'en-IN';
  const formatMoney = (amount) => new Intl.NumberFormat(appLocale, { style: 'currency', currency: appCurrency, maximumFractionDigits: 0 }).format(amount);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    const { data: transactions, error } = await supabase
      .from('transactions')
      .select('*, categories(name)')
      .order('date', { ascending: true }); // Oldest first for the chart timeline

    if (error) {
      console.error(error);
      setLoading(false);
      return;
    }

    // 1. Process Data for the Monthly Bar Chart
    const monthlyGroups = transactions.reduce((acc, t) => {
      // Get YYYY-MM format
      const monthYear = t.date.substring(0, 7); 
      
      if (!acc[monthYear]) {
        // Convert '2023-10' to 'Oct 23'
        const dateObj = new Date(t.date);
        const monthLabel = dateObj.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        acc[monthYear] = { name: monthLabel, sortKey: monthYear, Income: 0, Expense: 0 };
      }

      if (t.type === 'income') acc[monthYear].Income += Number(t.amount);
      if (t.type === 'expense') acc[monthYear].Expense += Math.abs(Number(t.amount));
      
      return acc;
    }, {});

    const chartData = Object.values(monthlyGroups).sort((a, b) => a.sortKey.localeCompare(b.sortKey));
    setMonthlyData(chartData);

    // 2. Calculate Deep Insights (All Time)
    let totalIncome = 0;
    let totalExpense = 0;
    const categoryTotals = {};

    transactions.forEach(t => {
      if (t.type === 'income') totalIncome += Number(t.amount);
      if (t.type === 'expense') {
        const amt = Math.abs(Number(t.amount));
        totalExpense += amt;
        const catName = t.categories?.name || 'Uncategorized';
        categoryTotals[catName] = (categoryTotals[catName] || 0) + amt;
      }
    });

    const totalSaved = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? ((totalSaved / totalIncome) * 100).toFixed(1) : 0;
    
    // Find highest spending category
    let topCategory = 'None';
    let maxSpend = 0;
    for (const [cat, amount] of Object.entries(categoryTotals)) {
      if (amount > maxSpend) {
        maxSpend = amount;
        topCategory = cat;
      }
    }

    setInsights({ savingsRate, topCategory, totalSaved });
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 min-h-screen">
      
      <header>
        <h1 className="text-4xl font-black text-gray-900 tracking-tight flex items-center gap-3">
          <BarChart2 className="text-purple-600" size={36} /> Analytics
        </h1>
        <p className="text-gray-500 font-medium mt-1">Deep dive into your financial habits.</p>
      </header>

      {/* INSIGHT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex items-center gap-6">
          <div className="p-4 bg-green-50 text-green-600 rounded-2xl"><Target size={28} /></div>
          <div>
            <p className="text-sm font-black text-gray-400 uppercase tracking-widest">Savings Rate</p>
            <h3 className="text-3xl font-black text-gray-900 mt-1">{insights.savingsRate}%</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex items-center gap-6">
          <div className="p-4 bg-purple-50 text-purple-600 rounded-2xl"><TrendingUp size={28} /></div>
          <div>
            <p className="text-sm font-black text-gray-400 uppercase tracking-widest">Total Saved</p>
            <h3 className="text-3xl font-black text-green-600 mt-1">{formatMoney(insights.totalSaved)}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex items-center gap-6">
          <div className="p-4 bg-red-50 text-red-600 rounded-2xl"><Award size={28} /></div>
          <div>
            <p className="text-sm font-black text-gray-400 uppercase tracking-widest">Top Expense</p>
            <h3 className="text-2xl font-black text-gray-900 mt-1 truncate max-w-[150px]">{insights.topCategory}</h3>
          </div>
        </div>
      </div>

      {/* MONTHLY TREND CHART */}
      <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
        <h2 className="text-xl font-black text-gray-800 mb-8">Income vs Expenses (Monthly)</h2>
        
        {monthlyData.length > 0 ? (
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} barSize={30}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontWeight: 'bold' }} dy={10} />
                <YAxis 
                  axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontWeight: 'bold' }}
                  tickFormatter={(value) => `${appCurrency === 'INR' ? '₹' : '$'}${value >= 1000 ? (value/1000).toFixed(1) + 'k' : value}`}
                />
                <Tooltip 
                  cursor={{ fill: '#f3f4f6' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                  formatter={(value) => formatMoney(value)}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontWeight: 'bold' }} />
                
                {/* The Bars */}
                <Bar dataKey="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Expense" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-[400px] flex items-center justify-center border-2 border-dashed border-gray-100 rounded-2xl text-gray-400 font-bold">
            Not enough data to generate trends.
          </div>
        )}
      </div>

    </div>
  );
};

export default Analytics;