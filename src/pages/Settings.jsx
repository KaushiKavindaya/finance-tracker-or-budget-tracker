import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Tag, Trash2, Wallet, Plus, AlertCircle, Info, Globe } from 'lucide-react';

const Settings = () => {
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // App Preferences
  const [currency, setCurrency] = useState('INR');

  // Form states
  const [catName, setCatName] = useState('');
  const [catType, setCatType] = useState('expense');
  const [catColor, setCatColor] = useState('#6366f1');
  const [accName, setAccName] = useState('');

  // Available Currencies
  const currencies = [
    { code: 'INR', name: 'Indian Rupee (₹)', locale: 'en-IN' },
    { code: 'USD', name: 'US Dollar ($)', locale: 'en-US' },
    { code: 'EUR', name: 'Euro (€)', locale: 'en-IE' },
    { code: 'GBP', name: 'British Pound (£)', locale: 'en-GB' },
    { code: 'LKR', name: 'Sri Lankan Rupee (Rs)', locale: 'en-LK' },
  ];

  useEffect(() => {
    // Load saved currency from local storage on mount
    const savedCurrency = localStorage.getItem('app_currency') || 'INR';
    setCurrency(savedCurrency);
    
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: cats } = await supabase.from('categories').select('*');
      const { data: accs } = await supabase.from('accounts').select('*');
      setCategories(cats || []);
      setAccounts(accs || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Handle Currency Change
  const handleCurrencyChange = (e) => {
    const newCurrency = e.target.value;
    setCurrency(newCurrency);
    localStorage.setItem('app_currency', newCurrency);
    
    // Find locale for better formatting (e.g. 1,00,000 for INR vs 100,000 for USD)
    const selectedObj = currencies.find(c => c.code === newCurrency);
    if(selectedObj) {
      localStorage.setItem('app_locale', selectedObj.locale);
    }
    
    alert(`Currency updated to ${newCurrency}. Refreshing other pages will apply this change.`);
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    const { data, error } = await supabase.from('categories').insert([{ name: catName, type: catType, color: catColor }]).select();
    if (!error) { setCategories([...categories, data[0]]); setCatName(''); }
  };

  const handleAddAccount = async (e) => {
    e.preventDefault();
    const { data, error } = await supabase.from('accounts').insert([{ name: accName }]).select();
    if (!error) { setAccounts([...accounts, data[0]]); setAccName(''); }
  };

  const handleDelete = async (table, id) => {
    if (!window.confirm("Are you sure?")) return;
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (!error) {
      if (table === 'categories') setCategories(categories.filter(c => c.id !== id));
      else setAccounts(accounts.filter(a => a.id !== id));
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-10 min-h-screen">
      {/* Header */}
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Settings</h1>
          <p className="text-gray-500 font-medium">Manage preferences, categories, and accounts</p>
        </div>
        <div className="bg-blue-50 text-blue-600 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2">
          <Info size={14} /> Dev Mode
        </div>
      </header>

      {/* --- PREFERENCES SECTION --- */}
      <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-black text-gray-800 flex items-center gap-3 mb-1">
            <div className="p-2 bg-green-50 rounded-xl text-green-600">
              <Globe size={20} />
            </div>
            Global Currency
          </h2>
          <p className="text-sm text-gray-500 font-medium ml-12">
            This affects how money is displayed across the Dashboard and Transactions.
          </p>
        </div>

        <div className="w-full md:w-64">
          <select 
            className="w-full border-2 border-gray-50 bg-gray-50 p-4 rounded-2xl outline-none focus:border-green-400 focus:bg-white transition-all font-bold cursor-pointer appearance-none"
            value={currency}
            onChange={handleCurrencyChange}
          >
            {currencies.map(c => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* --- LEFT: CATEGORIES --- */}
        <div className="space-y-10">
          <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
            <h2 className="text-xl font-black text-gray-800 flex items-center gap-3">
              <div className="p-2 bg-purple-50 rounded-xl text-purple-600"><Tag size={20} /></div>
              Add Category
            </h2>
            <form onSubmit={handleAddCategory} className="space-y-4">
              <input className="w-full border-2 border-gray-50 bg-gray-50 p-4 rounded-2xl font-bold" placeholder="Name" value={catName} onChange={e => setCatName(e.target.value)} required />
              <div className="flex gap-4">
                <select className="flex-1 border-2 border-gray-50 bg-gray-50 p-4 rounded-2xl font-bold" value={catType} onChange={e => setCatType(e.target.value)}>
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                  <option value="transfer">Transfer</option>
                </select>
                <input type="color" className="w-20 h-[60px] rounded-2xl border-none cursor-pointer bg-transparent" value={catColor} onChange={e => setCatColor(e.target.value)} />
              </div>
              <button className="w-full bg-purple-600 text-white font-black py-4 rounded-2xl hover:bg-purple-700">Add Category</button>
            </form>
          </div>
          
          {['income', 'expense', 'transfer'].map(type => (
            <div key={type} className="space-y-4">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">{type}s</h3>
              <div className="flex flex-wrap gap-3">
                {categories.filter(c => c.type === type).map(cat => (
                  <div key={cat.id} className="flex items-center gap-3 bg-white border px-4 py-2 rounded-2xl group">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }}></span>
                    <span className="font-bold text-gray-700">{cat.name}</span>
                    <button onClick={() => handleDelete('categories', cat.id)} className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100"><Trash2 size={16}/></button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* --- RIGHT: ACCOUNTS --- */}
        <div className="space-y-10">
          <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-6">
            <h2 className="text-xl font-black text-gray-800 flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-xl text-blue-600"><Wallet size={20} /></div>
              Add Account
            </h2>
            <form onSubmit={handleAddAccount} className="flex gap-2">
              <input className="flex-1 border-2 border-gray-50 bg-gray-50 p-4 rounded-2xl font-bold" placeholder="Account Name" value={accName} onChange={e => setAccName(e.target.value)} required />
              <button className="bg-black text-white px-8 rounded-2xl font-black">Add</button>
            </form>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Your Accounts</h3>
            <div className="grid grid-cols-1 gap-3">
              {accounts.map(acc => (
                <div key={acc.id} className="flex justify-between bg-white p-5 rounded-[24px] border group">
                  <span className="font-bold text-gray-800 text-lg">{acc.name}</span>
                  <button onClick={() => handleDelete('accounts', acc.id)} className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100"><Trash2 size={20}/></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;