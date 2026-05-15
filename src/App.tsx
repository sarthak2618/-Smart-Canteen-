/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { Navbar } from "./components/layout/Navbar";
import { MobileNav } from "./components/layout/MobileNav";
import { Menu } from "./pages/Menu";
import { Login } from "./pages/Login";
import { AdminDashboard } from "./pages/AdminDashboard";
import { AdminMenu } from "./pages/AdminMenu";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-screen flex flex-col pb-20 md:pb-0 font-sans bg-surface transition-colors duration-300">
            <Navbar />
            <main className="flex-1 w-full">
              <Routes>
                <Route path="/" element={<div className="max-w-7xl mx-auto w-full"><Menu /></div>} />
                <Route path="/login" element={<Login />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/menu" element={<AdminMenu />} />
              </Routes>
            </main>
            <MobileNav />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}



