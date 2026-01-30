import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import DashboardLayout from './components/DashboardLayout';
import RecruitmentModule from './components/RecruitmentModule';
import CommunicationModule from './components/CommunicationModule';
import ATSModule from './components/ATSModule';
import OnboardingModule from './components/OnboardingModule'; // Import
import MeetingModule from './components/MeetingModule';       // Import

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={
          <PrivateRoute>
            <DashboardLayout />
          </PrivateRoute>
        }>
          <Route path="recruitment" element={<RecruitmentModule />} />
          <Route path="ats" element={<ATSModule />} />
          <Route path="communication" element={<CommunicationModule />} />
          <Route path="onboarding" element={<OnboardingModule />} /> {/* Restored */}
          <Route path="meetings" element={<MeetingModule />} />       {/* Restored */}
          <Route index element={<Navigate to="/recruitment" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;