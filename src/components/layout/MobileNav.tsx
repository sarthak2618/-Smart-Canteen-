import { Link, useLocation } from "react-router-dom";
import { cn } from "../../lib/utils";
import { Home, Utensils, Zap, User } from "lucide-react";

export function MobileNav() {
  const location = useLocation();
  if (location.pathname.startsWith('/admin')) return null;

  const items = [
    { icon: Utensils, label: 'Menu', path: '/' },
    { icon: User, label: 'Account', path: '/profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-2 md:hidden bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_6px_-1px_rgb(0,0,0,0.05)] transition-colors duration-300">
      {items.map((item) => (
        <Link
          key={item.path}
          to={item.path}
          className={cn(
            "flex flex-col items-center justify-center transition-all px-4 py-1 rounded-full",
            location.pathname === item.path
              ? "text-blue-600 dark:text-blue-400 scale-110"
              : "text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
          )}
        >
          <item.icon className="w-5 h-5" strokeWidth={location.pathname === item.path ? 3 : 2} />
          <span className="text-[10px] font-black mt-1 uppercase tracking-widest">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
