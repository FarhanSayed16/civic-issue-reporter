// src/components/MainLayout.jsx
import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Header, Loader } from '../components';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { Toaster } from "@/components/ui/sonner"

const MainLayout = () => {
  const location = useLocation();
  return (
    <div className="flex flex-col min-h-screen bg-neutral-50">
      <Toaster richColors />
      <Header />
      {/* pt-14 = 56px to clear the fixed h-14 header */}
      <div className="flex flex-1 pt-14">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <main className="flex-1 p-6 bg-mainBg overflow-auto">
            <Outlet/>
          </main>
          <Footer/>
        </div>
      </div>
    </div>
  );
};

export default MainLayout;