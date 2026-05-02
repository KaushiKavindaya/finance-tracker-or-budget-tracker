import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { X, ArrowRightLeft, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

const TransactionModal = ({ categories, accounts, isOpen, onClose, onSave }) => {
  const [loading, setLoading] = useState(false);
  const [currencySymbol, setCurrencySymbol] = useState('₹'); 
  
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    category_id: '',
    account_id: '',
    to_account_id: '', 
    type: 'expense'
  });

  useEffect(() => {
    if (isOpen) {
      const savedCurrency = localStorage.getItem('app_currency') || 'INR';
      const symbols = { 'INR': '₹', 'USD': '$', 'EUR': '€', 'GBP': '£', 'LKR': 'Rs' };
      setCurrencySymbol(symbols[savedCurrency] || '$');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredCategories = categories.filter(cat => cat.type === formData.type);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (parseFloat(formData.amount) <= 0) {
      alert("Please enter an amount greater than 0");
      setLoading(false);
      return;
    }

    const finalAmount = formData.type === 'expense' 
      ? -Math.abs(formData.amount) 
      : Math.abs(formData.amount);

    const payload = {
      description: formData.description,
      amount: finalAmount,
      date: formData.date,
      type: formData.type,
      account_id: formData.account_id || null,
      category_id: formData.type === 'transfer' ? null : (formData.category_id || null),
      to_account_id: formData.type === 'transfer' ? (formData.to_account_id || null) : null
    };

    const { error } = await supabase.from('transactions').insert([payload]);

    if (error) {
      alert("Error saving transaction: " + error.message);
    } else {
      setFormData({ amount: '', description: '', date: new Date().toISOString().split('T')[0], category_id: '', account_id: '', to_account_id: '', type: 'expense' });
      onSave(); 
      onClose(); 
    }
    setLoading(false);
  };

  // Shared CSS class for all inputs to ensure high contrast and consistency
  const inputStyle = "w-full border border-gray-300 bg-white rounded-2xl p-4 outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all font-bold text-gray-900 placeholder:text-gray-400";

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      {/* Added max-h-[95vh] and overflow-y-auto to prevent the modal from getting cut off */}
      <div className="bg-white rounded-[32px] w-full max-w-lg max-h-[95vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in duration-200">
        
        {/* Modal Header */}
        <div className="px-8 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/80 sticky top-0 z-10">
          <h2 className="text-xl font-black text-gray-900">New Transaction</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-500 hover:text-gray-900">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          
          {/* 3-Way Toggle Switch */}
          <div className="flex bg-gray-100 p-1.5 rounded-2xl">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'expense', category_id: '' })}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                formData.type === 'expense' ? 'bg-white text-red-600 shadow-sm border border-gray-200' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              <ArrowDownLeft size={16} /> Expense
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'income', category_id: '' })}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                formData.type === 'income' ? 'bg-white text-green-600 shadow-sm border border-gray-200' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              <ArrowUpRight size={16} /> Income
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'transfer', category_id: '' })}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                formData.type === 'transfer' ? 'bg-white text-purple-600 shadow-sm border border-gray-200' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              <ArrowRightLeft size={16} /> Transfer
            </button>
          </div>

          {/* Amount Input (High Contrast) */}
          <div className="text-center py-2">
            <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">How much?</label>
            <div className="flex items-center justify-center gap-2">
              <span className="text-5xl font-black text-gray-400">{currencySymbol}</span>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                className="w-48 text-6xl font-black border-none focus:ring-0 p-0 text-left text-gray-900 placeholder:text-gray-300 outline-none bg-transparent"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-gray-600 uppercase tracking-widest ml-1">Description</label>
            <input
              type="text"
              required
              placeholder="e.g. Weekly Groceries"
              className={inputStyle}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          {/* Dynamic Grid: Accounts & Categories */}
          <div className="grid grid-cols-2 gap-4">
            
            {/* FROM Account */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-gray-600 uppercase tracking-widest ml-1">
                {formData.type === 'transfer' ? 'From Account' : 'Account'}
              </label>
              <select
                required
                className={inputStyle}
                value={formData.account_id}
                onChange={(e) => setFormData({ ...formData, account_id: e.target.value })}
              >
                <option value="">Select...</option>
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>{acc.name}</option>
                ))}
              </select>
            </div>

            {/* Condition: TO ACCOUNT vs CATEGORY */}
            {formData.type === 'transfer' ? (
              <div className="space-y-1.5">
                <label className="text-xs font-black text-gray-600 uppercase tracking-widest ml-1">To Account</label>
                <select
                  required
                  className={inputStyle}
                  value={formData.to_account_id}
                  onChange={(e) => setFormData({ ...formData, to_account_id: e.target.value })}
                >
                  <option value="">Select...</option>
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>{acc.name}</option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-xs font-black text-gray-600 uppercase tracking-widest ml-1">Category</label>
                <select
                  required
                  className={inputStyle}
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                >
                  <option value="">Select...</option>
                  {filteredCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Date Picker */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-gray-600 uppercase tracking-widest ml-1">Date</label>
            <input
              type="date"
              required
              className={inputStyle}
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black hover:bg-gray-800 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-gray-200 disabled:opacity-50 text-lg mt-2"
          >
            {loading ? 'Processing...' : 'Save Transaction'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TransactionModal;