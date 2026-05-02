import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import TransactionModal from '../components/TransactionModal';
import { Search, Plus, Trash2, ArrowRightLeft, ArrowUpRight, ArrowDownLeft, SearchX } from 'lucide-react';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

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

  const fetchData = async () => {
    setLoading(true);
    
    // Fetch transactions and JOIN with categories and both account references
    const { data: transData, error: transErr } = await supabase
      .from('transactions')
      .select(`
        *,
        categories (name, color, type),
        from_account:accounts!transactions_account_id_fkey (name),
        to_account:accounts!transactions_to_account_id_fkey (name)
      `)
      .order('date', { ascending: false });

    if (transErr) console.error("Error fetching transactions:", transErr);

    const { data: cats } = await supabase.from('categories').select('*');
    const { data: accs } = await supabase.from('accounts').select('*');

    setTransactions(transData || []);
    setCategories(cats || []);
    setAccounts(accs || []);
    setLoading(false);
  };

  useEffect(() => { 
    fetchData(); 
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this transaction?")) return;

    const { error } = await supabase.from('transactions').delete().eq('id', id);
    if (error) {
      alert("Error deleting: " + error.message);
    } else {
      setTransactions(transactions.filter(t => t.id !== id));
    }
  };

  // Search Filter Logic
  const filteredTransactions = transactions.filter(t => {
    const searchLower = searchTerm.toLowerCase();
    const descMatch = t.description?.toLowerCase().includes(searchLower);
    const catMatch = t.categories?.name?.toLowerCase().includes(searchLower);
    return descMatch || catMatch;
  });

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 min-h-screen">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">History</h1>
          <p className="text-gray-500 font-medium mt-1">Viewing {transactions.length} total records</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-black text-white px-8 py-4 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-gray-800 transition-all shadow-xl shadow-gray-200"
        >
          <Plus size={20} /> New Record
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100 flex items-center">
        <div className="pl-4 text-gray-400">
          <Search size={20} />
        </div>
        <input 
          type="text"
          placeholder="Search by description or category..."
          className="w-full bg-transparent border-none px-4 py-3 outline-none font-bold text-gray-700 placeholder:text-gray-300"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        {searchTerm && (
          <button onClick={() => setSearchTerm('')} className="pr-4 text-gray-300 hover:text-gray-500">
            <SearchX size={20} />
          </button>
        )}
      </div>

      {/* Database Display Table */}
      <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-5 text-xs font-black text-gray-400 uppercase tracking-widest whitespace-nowrap">Transaction</th>
                <th className="px-6 py-5 text-xs font-black text-gray-400 uppercase tracking-widest whitespace-nowrap">Type</th>
                <th className="px-6 py-5 text-xs font-black text-gray-400 uppercase tracking-widest whitespace-nowrap">Category / Account</th>
                <th className="px-6 py-5 text-xs font-black text-gray-400 uppercase tracking-widest text-right whitespace-nowrap">Amount</th>
                <th className="px-6 py-5"></th> {/* Empty header for delete button */}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-20 text-center">
                    <div className="flex justify-center items-center gap-3 text-purple-600 font-bold">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600"></div>
                      Loading data...
                    </div>
                  </td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-20 text-center text-gray-400 font-bold bg-gray-50/50 border-2 border-dashed border-gray-100 m-4 rounded-2xl">
                    No transactions found.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((t) => (
                  <tr key={t.id} className="group hover:bg-gray-50/80 transition-colors">
                    
                    {/* Description and Date */}
                    <td className="px-6 py-5">
                      <div className="font-bold text-gray-800 text-base">{t.description}</div>
                      <div className="text-xs text-gray-400 font-bold mt-1">
                        {new Date(t.date).toLocaleDateString(appLocale, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </td>

                    {/* Type Icon & Label */}
                    <td className="px-6 py-5">
                      {t.type === 'income' && <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-600 px-3 py-1.5 rounded-lg font-black text-xs uppercase tracking-wider"><ArrowUpRight size={14}/> Income</span>}
                      {t.type === 'expense' && <span className="inline-flex items-center gap-1.5 bg-red-50 text-red-600 px-3 py-1.5 rounded-lg font-black text-xs uppercase tracking-wider"><ArrowDownLeft size={14}/> Expense</span>}
                      {t.type === 'transfer' && <span className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-600 px-3 py-1.5 rounded-lg font-black text-xs uppercase tracking-wider"><ArrowRightLeft size={14}/> Transfer</span>}
                    </td>

                    {/* Relational Data (Category & Accounts) */}
                    <td className="px-6 py-5">
                      {t.type === 'transfer' ? (
                        <div className="text-sm font-bold text-gray-600 flex items-center gap-2">
                          <span className="bg-gray-100 px-2 py-1 rounded-md">{t.from_account?.name || 'Unknown'}</span>
                          <ArrowRightLeft size={14} className="text-gray-300"/> 
                          <span className="bg-gray-100 px-2 py-1 rounded-md">{t.to_account?.name || 'Unknown'}</span>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-1">
                          <span className="text-sm font-black text-gray-700 flex items-center gap-2">
                            {t.categories?.color && (
                              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: t.categories.color }}></span>
                            )}
                            {t.categories?.name || 'Uncategorized'}
                          </span>
                          <span className="text-xs font-bold text-gray-400 bg-gray-100 w-max px-2 py-0.5 rounded">
                            {t.from_account?.name || 'No Account'}
                          </span>
                        </div>
                      )}
                    </td>

                    {/* Amount Formatting */}
                    <td className="px-6 py-5 text-right">
                      <span className={`text-xl font-black tracking-tight ${
                        t.type === 'income' ? 'text-green-600' : 
                        t.type === 'expense' ? 'text-red-600' : 'text-gray-800'
                      }`}>
                        {t.type === 'income' ? '+' : t.type === 'expense' ? '-' : ''}
                        {formatMoney(Math.abs(t.amount))}
                      </span>
                    </td>

                    {/* Delete Action (Hidden until hover) */}
                    <td className="px-6 py-5 text-right">
                      <button 
                        onClick={() => handleDelete(t.id)}
                        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                        title="Delete Transaction"
                      >
                        <Trash2 size={20} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Transaction Modal */}
      <TransactionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        categories={categories} 
        accounts={accounts} 
        onSave={fetchData}
      />
    </div>
  );
};

export default Transactions;