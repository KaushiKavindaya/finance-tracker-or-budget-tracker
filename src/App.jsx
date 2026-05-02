import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Import Layout Wrapper
import Layout from './components/Layout';

// Import Pages
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';

function App() {
  return (
    <Router>
      {/* The Layout component wraps around all pages to keep the Sidebar visible */}
      <Layout>
        <Routes>
          
          {/* Main App Routes */}
          <Route path="/" element={<Dashboard />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/settings" element={<Settings />} />
          
          {/* Fallback for 404 - Page Not Found */}
          <Route path="*" element={
            <div className="flex flex-col items-center justify-center h-[70vh] text-center space-y-4">
              <h2 className="text-8xl font-black text-gray-100">404</h2>
              <p className="text-2xl font-bold text-gray-400">Oops! Page not found.</p>
              <a href="/" className="px-6 py-3 bg-purple-600 text-white font-bold rounded-2xl hover:bg-purple-700 transition-all">
                Go back Home
              </a>
            </div>
          } />
          
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;