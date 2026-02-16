import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Home from './components/Home';
import About from './components/About';
import Contact from './components/Contact';
import DatabaseExample from './components/DatabaseExample';
import NotFound from './components/NotFound';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Navigation />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/database" element={<DatabaseExample />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <footer style={{ 
          backgroundColor: '#333', 
          color: 'white', 
          textAlign: 'center', 
          padding: '1rem', 
          marginTop: '20px' 
        }}>
          &copy; 2024 My React Router Example
        </footer> 
      </div>
    </Router>
  );
}

export default App;
