import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from './components/ui/sonner';
import './App.css';
import LandingPage from './pages/LandingPage';
import CandidateRegister from './pages/CandidateRegister';
import TakeTest from './pages/TakeTest';
import TakeInterview from './pages/TakeInterview';
import HRDashboard from './pages/HRDashboard';
import CandidateDetail from './pages/CandidateDetail';

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/apply" element={<CandidateRegister />} />
          <Route path="/test/:candidateId" element={<TakeTest />} />
          <Route path="/interview/:candidateId" element={<TakeInterview />} />
          <Route path="/hr-dashboard" element={<HRDashboard />} />
          <Route path="/candidate/:candidateId" element={<CandidateDetail />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </>
  );
}

export default App;
