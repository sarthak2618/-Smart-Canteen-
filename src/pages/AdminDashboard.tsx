import React, { useState, useEffect } from "react";
import { AdminLayout } from "../components/layout/AdminLayout";
import { TrendingUp, Users, ShoppingBag, IndianRupee, Clock, ArrowUpRight, ArrowDownRight, MoreVertical, CreditCard, Activity, CheckCircle2, Package } from "lucide-react";
import { cn } from "../lib/utils";
import { Link } from "react-router-dom";
import { useOrders } from "../services/orderService";

export function AdminDashboard() {
  const { orders } = useOrders();

  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
  const totalItemsSold = orders.reduce((sum, order) => sum + order.items.reduce((iSum, item) => iSum + item.orderQuantity, 0), 0);
  
  const recentOrders = orders.slice(0, 5);

  return (
    <AdminLayout>
      <div className="px-6 py-8 md:px-12 md:py-12 space-y-12 animate-in fade-in duration-700 max-w-7xl mx-auto bg-surface min-h-screen">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tighter">Command Center</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Real-time pulse of your canteen operations.</p>
          </div>
        </header>

        {/* Stats Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard 
            title="Net Revenue" 
            value={`₹${totalRevenue}`} 
            sub="Total earnings" 
            icon={<IndianRupee className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />}
            color="bg-emerald-50 dark:bg-emerald-900/20"
          />
          <StatCard 
            title="Total Orders" 
            value={orders.length.toString()} 
            sub="Customer flow" 
            icon={<ShoppingBag className="w-6 h-6 text-blue-600 dark:text-blue-400" />}
            color="bg-blue-50 dark:bg-blue-900/20"
          />
          <StatCard 
            title="Items Sold" 
            value={totalItemsSold.toString()} 
            sub="Kitchen volume" 
            icon={<Package className="w-6 h-6 text-orange-600 dark:text-orange-400" />}
            color="bg-orange-50 dark:bg-orange-900/20"
          />
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Orders List */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[3rem] shadow-sm overflow-hidden transition-colors">
             <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Recent Orders</h3>
                <Link to="/admin/menu" className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest hover:underline">Manage Menu</Link>
             </div>
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest bg-slate-50/50 dark:bg-slate-800/50">
                      <th className="px-8 py-4">Order ID</th>
                      <th className="px-8 py-4">Customer</th>
                      <th className="px-8 py-4">Items</th>
                      <th className="px-8 py-4">Amount</th>
                      <th className="px-8 py-4 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                    {recentOrders.map(order => (
                      <tr key={order.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-8 py-6 font-black text-slate-900 dark:text-white">#{order.id}</td>
                        <td className="px-8 py-6">
                          <span className="font-bold text-slate-700 dark:text-slate-300">{order.customerName}</span>
                        </td>
                        <td className="px-8 py-6">
                          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                            {order.items.map(i => `${i.name} (x${i.orderQuantity})`).join(', ')}
                          </span>
                        </td>
                        <td className="px-8 py-6">
                          <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-full font-black text-[10px] uppercase">
                            ₹{order.total}
                          </span>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">
                            {new Date(order.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {recentOrders.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-8 py-12 text-center text-slate-400 dark:text-slate-600 italic">No orders placed yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
             </div>
          </div>

          {/* Revenue Summary Extra */}
          <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 text-white flex flex-col justify-between shadow-2xl shadow-slate-200 dark:shadow-none transition-colors">
             <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Financial Summary</p>
                <h3 className="text-3xl font-black italic tracking-tighter">Profit Pulse</h3>
             </div>
             
             <div className="py-12 space-y-8">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                   <span className="text-sm font-medium text-slate-400">Net Revenue</span>
                   <span className="text-2xl font-black italic text-emerald-400">₹{totalRevenue}</span>
                </div>
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                   <span className="text-sm font-medium text-slate-400">Total Taxes (0%)</span>
                   <span className="text-sm font-bold">₹0</span>
                </div>
                <div className="flex items-center justify-between pt-4">
                   <span className="text-sm font-black uppercase tracking-widest">Net Surplus</span>
                   <span className="text-4xl font-black italic text-blue-400">₹{totalRevenue}</span>
                </div>
             </div>

             <div className="p-6 bg-white/5 rounded-3xl border border-white/10">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-blue-500 rounded-2xl flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-white" />
                   </div>
                   <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</p>
                      <p className="text-xs font-bold text-emerald-400">Operations Stable</p>
                   </div>
                </div>
             </div>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}

function StatCard({ title, value, sub, icon, color }: { title: string, value: string, sub: string, icon: React.ReactNode, color: string }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all group">
      <div className="flex items-center justify-between mb-4">
        <div className={cn("p-4 rounded-2xl transition-transform group-hover:scale-110", color)}>
          {icon}
        </div>
        <TrendingUp className="w-4 h-4 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <div>
        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">{title}</p>
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter italic">{value}</span>
        </div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">{sub}</p>
      </div>
    </div>
  );
}
