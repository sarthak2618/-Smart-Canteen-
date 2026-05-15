import { ReactNode, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, UtensilsCrossed, Hourglass, Package, BarChart3, Settings, LogOut, ChevronRight, UserCircle } from "lucide-react";
import { cn } from "../../lib/utils";
import { useAuth } from "../../context/AuthContext";

interface AdminLayoutProps {
  children: ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading, logout } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/login");
    }
  }, [user, loading, navigate]);

  if (loading) return null;
  if (!user) return null;

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", to: "/admin" },
    { icon: UtensilsCrossed, label: "Menu", to: "/admin/menu" },
  ];

  return (
    <div className="flex h-full min-h-[calc(100vh-64px)] bg-surface">
      {/* Sidebar - Professional Polish Style */}
      <aside className="hidden lg:flex flex-col w-64 bg-slate-900 text-white shrink-0 sticky top-16 h-[calc(100vh-64px)] z-30">
        <div className="p-6 flex flex-col h-full">
          <div className="mb-8">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-4 px-2">Admin Terminal</h3>
            <nav className="space-y-1">
              {navItems.map((item) => {
                 const isActive = location.pathname === item.to;
                 return (
                   <Link 
                     key={item.to}
                     to={item.to} 
                     className={cn(
                       "flex items-center justify-between px-4 py-3 rounded-xl transition-all font-bold text-sm group",
                       isActive 
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-900/40" 
                        : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                     )}
                   >
                     <div className="flex items-center gap-3">
                       <item.icon className="w-5 h-5 flex-shrink-0" />
                       <span>{item.label}</span>
                     </div>
                     {isActive && <ChevronRight className="w-4 h-4 opacity-50" />}
                   </Link>
                 );
              })}
            </nav>
          </div>

          <div className="mt-auto space-y-4">
             <div className="pt-6 border-t border-slate-800/50">
               <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-600 mb-4 px-2">System</h3>
               <nav className="space-y-1">
                 <button className="flex w-full items-center gap-3 px-4 py-2 text-slate-400 font-bold text-xs hover:text-white transition-colors group">
                   <Settings className="w-4 h-4" />
                   <span>Settings</span>
                 </button>
                 <button 
                  onClick={() => logout()}
                  className="flex w-full items-center gap-3 px-4 py-2 text-rose-400/70 font-bold text-xs hover:text-rose-400 transition-colors group"
                 >
                   <LogOut className="w-4 h-4" />
                   <span>Logout</span>
                 </button>
               </nav>
             </div>
             
             {/* User Profile Hook */}
             <div className="p-4 bg-slate-800/30 rounded-2xl border border-slate-800/50">
               <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-black text-xs border-2 border-slate-700 overflow-hidden">
                    {user?.photoURL ? <img src={user.photoURL} alt="" /> : user?.displayName?.[0] || <UserCircle className="w-4 h-4" />}
                 </div>
                 <div className="overflow-hidden text-ellipsis whitespace-nowrap">
                   <p className="text-xs font-black leading-none mb-1 text-white">{user?.displayName || 'Admin'}</p>
                   <p className="text-[10px] font-bold text-slate-500 leading-none">{user?.email || 'N/A'}</p>
                 </div>
               </div>
             </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
