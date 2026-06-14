import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Policies from './pages/Policies';
import TestApi from './pages/TestApi';
import Landing from './pages/Landing';
import SimulatorView from './pages/SimulatorView';

function App() {
  return (
    <Router>
      <div className="app-container">
        <nav className="navbar">
          <div className="navbar-brand text-gradient">
            <ShieldAlert size={28} color="#3b82f6" />
            <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
              <span>API Sentinel</span>
            </Link>
          </div>
          <div className="nav-links">
            <Link to="/admin" className="nav-link text-sm text-secondary" style={{ opacity: 0.5 }}>
              Secret Admin
            </Link>
          </div>
        </nav>

        <main>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/simulate/:id" element={<SimulatorView />} />
            {/* Secret Admin Routes */}
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/admin/policies" element={<Policies />} />
            <Route path="/admin/test" element={<TestApi />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
