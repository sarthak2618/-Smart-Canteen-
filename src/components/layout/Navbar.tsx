import { Link, useLocation } from "react-router-dom";
import { cn } from "../../lib/utils";
import { Search, Bell, UserCircle, LogIn, ShieldCheck, Sun, Moon } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

export function Navbar() {
  const location = useLocation();
  const { user, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isPathAdmin = location.pathname.startsWith('/admin');

  const navItems = isPathAdmin ? [
    { label: 'Dashboard', path: '/admin' },
    { label: 'Menu', path: '/admin/menu' },
  ] : [
    { label: 'Menu', path: '/' },
  ];

  return (
    <nav className="flex justify-between items-center px-margin-mobile md:px-margin-desktop py-4 w-full sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300">
      <div className="flex items-center gap-4">
        <Link to="/" className="font-black text-2xl text-slate-900 dark:text-white tracking-tighter">Canteen<span className="text-blue-600">Wala</span></Link>
        <div className="hidden md:flex gap-6 ml-10">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "transition-all font-black text-xs uppercase tracking-widest pb-1 border-b-2",
                location.pathname === item.path
                  ? "text-blue-600 border-blue-600"
                  : "text-slate-400 dark:text-slate-500 border-transparent hover:text-slate-900 dark:hover:text-slate-200"
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-2">
          <button 
            onClick={toggleTheme}
            className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 dark:bg-slate-800 rounded-xl transition-all border border-transparent dark:border-slate-700"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search..."
              className="pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl text-sm w-48 lg:w-64 focus:outline-none focus:ring-2 focus:ring-blue-600/10 transition-all font-medium dark:text-slate-200 dark:placeholder-slate-500"
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={toggleTheme}
            className="md:hidden p-2 text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-xl transition-all"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
          {user ? (
            <>
              <button className="p-2 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 border-2 border-white dark:border-slate-900 rounded-full"></span>
              </button>
              <Link to={isAdmin ? "/admin" : "/profile"} className="flex items-center gap-2 p-1 pl-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-all">
                <span className="text-xs font-black text-slate-700 dark:text-slate-300 hidden sm:block">
                  {user.displayName?.split(' ')[0] || 'Admin'}
                </span>
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-black border-2 border-white dark:border-slate-800 shadow-sm">
                   {user.displayName?.[0] || <UserCircle className="w-5 h-5" />}
                </div>
              </Link>
            </>
          ) : (
            <Link 
              to="/login" 
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white transition-all shadow-lg active:scale-95"
            >
              <LogIn className="w-4 h-4" />
              <span className="hidden sm:inline">Admin Login</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
