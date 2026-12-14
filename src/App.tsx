import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { LandingPage } from '@/routes/Landing';
import { LiveSystemPage } from '@/routes/LiveSystem';
import { AIConsolePage } from '@/routes/AIConsole';
import { AdminPage } from '@/routes/Admin';
import { ReportsPage } from '@/routes/Reports';

const App: React.FC = () => (
  <BrowserRouter>
    <div className="min-h-screen bg-[#0a0e27] text-white selection:bg-cyan-500/30">
      <Navbar />
      <div className="fixed bottom-0 inset-x-0 z-[100] bg-amber-200 text-center text-xs text-black py-1 font-semibold">
        Simulation only · No ambulance sent · Use demo IDs only · <span lang="ar" dir="rtl">محاكاة فقط · لا يتم إرسال إسعاف</span>
      </div>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/system" element={<LiveSystemPage />} />
        <Route path="/ai-console" element={<AIConsolePage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  </BrowserRouter>
);

export default App;
