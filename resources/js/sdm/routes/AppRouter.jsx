import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import AppLayout from '../components/AppLayout';
import SmoothScrollProvider from '../components/SmoothScrollProvider';

import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import DashboardPage from '../pages/DashboardPage';
import SurveyPage from '../pages/SurveyPage';
import RoadmapPage from '../pages/RoadmapPage';
import ValidationFirstPage from '../pages/ValidationFirstPage';
import MaterialsPage from '../pages/MaterialsPage';
import ValidationSecondPage from '../pages/ValidationSecondPage';
import NextStepsPage from '../pages/NextStepsPage';
import PortfolioPage from '../pages/PortfolioPage';
import JobsPage from '../pages/JobsPage';
import ProfilePage from '../pages/ProfilePage';
import A2uiPlaygroundPage from '../pages/A2uiPlaygroundPage';

function PrivateShell({ children }) {
  return (
    <ProtectedRoute>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  );
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <SmoothScrollProvider>
        <Routes>
          {/* Halaman Publik */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Halaman Terproteksi (Wajib Login) */}
          <Route path="/dashboard" element={<PrivateShell><DashboardPage /></PrivateShell>} />
          <Route path="/survey" element={<PrivateShell><SurveyPage /></PrivateShell>} />
          <Route path="/roadmap" element={<PrivateShell><RoadmapPage /></PrivateShell>} />
          <Route path="/validation-1" element={<PrivateShell><ValidationFirstPage /></PrivateShell>} />
          <Route path="/materials" element={<PrivateShell><MaterialsPage /></PrivateShell>} />
          <Route path="/validation-2" element={<PrivateShell><ValidationSecondPage /></PrivateShell>} />
          <Route path="/next-steps" element={<PrivateShell><NextStepsPage /></PrivateShell>} />
          <Route path="/portfolio" element={<PrivateShell><PortfolioPage /></PrivateShell>} />
          <Route path="/jobs" element={<PrivateShell><JobsPage /></PrivateShell>} />
          <Route path="/profile" element={<PrivateShell><ProfilePage /></PrivateShell>} />
          <Route path="/a2ui" element={<PrivateShell><A2uiPlaygroundPage /></PrivateShell>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </SmoothScrollProvider>
    </BrowserRouter>
  );
}
