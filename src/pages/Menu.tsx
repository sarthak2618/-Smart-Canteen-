import { useState } from "react";
import { Search, ShoppingBag, Plus, Filter, Info, X, Minus, ChevronRight, CheckCircle2, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import { useMenu, MenuItem } from "../services/menuService";
import { orderService, OrderItem, Order } from "../services/orderService";

export function Menu() {
  const { items, refreshMenu } = useMenu();
  const [activeCategory, setActiveCategory] = useState("All");
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [customerName, setCustomerName] = useState("");

  const categories = ["All", "Main Course", "Snacks", "Beverages"];
  
  const filteredItems = items.filter(item => {
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        // Double check stock
        if (existing.orderQuantity + 1 > item.quantity) return prev;
        return prev.map(i => i.id === item.id ? { ...i, orderQuantity: i.orderQuantity + 1 } : i);
      }
      return [...prev, { ...item, orderQuantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const updateCartQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.orderQuantity + delta);
        // Check stock limit
        if (newQty > item.quantity) return item;
        return { ...item, orderQuantity: newQty };
      }
      return item;
    }));
  };

  const handlePlaceOrder = () => {
    if (!customerName.trim()) return;
    
    setIsPlacingOrder(true);
    setTimeout(() => {
      const order = orderService.placeOrder(cart, customerName.trim());
      setLastOrder(order);
      setCart([]);
      setCustomerName("");
      setIsPlacingOrder(false);
      refreshMenu();
    }, 1500);
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.orderQuantity), 0);

  return (
    <div className="px-6 py-12 max-w-7xl mx-auto space-y-12 min-h-screen bg-surface transition-colors duration-300">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Canteen Menu</h1>
          <p className="text-slate-400 dark:text-slate-500 font-medium tracking-tight">
            Aapka Hamare Smart Canteen Mai Swagat Hai
          </p>
        </div>
        
        <button 
          onClick={() => setIsCartOpen(true)}
          className="relative group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm hover:shadow-md transition-all self-start md:self-end"
        >
          <ShoppingBag className="w-5 h-5 text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors" />
          {cart.length > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-black dark:bg-blue-600 text-white text-[9px] font-black rounded-full flex items-center justify-center animate-in zoom-in">
              {cart.reduce((sum, i) => sum + i.orderQuantity, 0)}
            </span>
          )}
        </button>
      </header>

      {/* Search & Filter Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-3 rounded-[2rem] shadow-sm flex flex-col lg:flex-row items-center gap-4 transition-colors">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 dark:text-slate-600" />
          <input 
            type="text"
            placeholder="Search items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-14 pr-6 py-4 bg-slate-50/50 dark:bg-slate-800/50 border border-transparent rounded-[1.5rem] focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-slate-100 dark:focus:border-slate-700 font-medium text-sm transition-all dark:text-slate-200 dark:placeholder-slate-600"
          />
        </div>
        
        <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-hide px-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "px-6 py-3 rounded-2xl text-[11px] font-bold transition-all shrink-0 uppercase tracking-wider",
                activeCategory === cat 
                  ? "bg-black dark:bg-blue-600 text-white shadow-lg" 
                  : "bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredItems.map((item) => (
          <div 
            key={item.id} 
            className={cn(
              "bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2rem] p-8 shadow-sm flex flex-col justify-between group transition-all hover:shadow-md relative overflow-hidden",
              (!item.isAvailable || item.quantity === 0) && "opacity-80"
            )}
          >
            <div>
              <div className="flex items-center justify-between mb-8">
                <span className="text-[10px] font-bold text-slate-300 dark:text-slate-600 uppercase tracking-[0.2em]">{item.category}</span>
                <div className="flex items-center gap-2">
                   <div className={cn("w-2 h-2 rounded-full", (item.isAvailable && item.quantity > 0) ? "bg-emerald-400" : "bg-rose-400")} />
                   <span className={cn("text-[9px] font-black uppercase tracking-widest", (item.isAvailable && item.quantity > 0) ? "text-emerald-500" : "text-rose-500")}>
                     {(item.isAvailable && item.quantity > 0) ? "Available" : "Sold Out"}
                   </span>
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {item.name} {item.category === "Main Course" ? "🍛" : item.category === "Snacks" ? "🥪" : "🥤"}
              </h3>
              
              <div className="flex items-baseline gap-2 mb-8">
                <span className="font-bold text-2xl text-slate-900 dark:text-white leading-none italic">₹{item.price}</span>
                {item.quantity > 0 && item.isAvailable && (
                  <span className="text-[11px] font-bold text-slate-300 dark:text-slate-600 uppercase tracking-tight">{item.quantity} left</span>
                )}
              </div>
            </div>

            {(!item.isAvailable || item.quantity === 0) ? (
              <div className="w-full py-4 px-6 bg-rose-50/50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-900/20 rounded-2xl flex items-center justify-center gap-2 text-[10px] font-black text-rose-500 dark:text-rose-400 uppercase tracking-widest">
                Temporarily Unavailable
              </div>
            ) : (
              <button 
                onClick={() => addToCart(item)}
                className="w-full py-5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 hover:border-blue-600 dark:hover:border-blue-500 hover:bg-blue-600 dark:hover:bg-blue-600 hover:text-white rounded-2xl font-black text-[10px] text-slate-900 dark:text-slate-200 uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add to Cart
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Floating Cart Button */}
      <AnimatePresence>
        {cart.length > 0 && (
          <motion.button
            initial={{ scale: 0, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0, opacity: 0, y: 50 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsCartOpen(true)}
            className="fixed bottom-8 right-8 z-40 bg-black dark:bg-blue-600 text-white p-6 rounded-full shadow-2xl shadow-blue-500/20 md:p-7 flex items-center justify-center group"
          >
            <div className="relative">
              <ShoppingBag className="w-6 h-6" />
              <span className="absolute -top-2 -right-2 w-6 h-6 bg-blue-600 dark:bg-black text-white text-[10px] font-black rounded-full flex items-center justify-center border-4 border-black">
                {cart.reduce((sum, i) => sum + i.orderQuantity, 0)}
              </span>
            </div>
            
            <div className="hidden md:flex flex-col items-start ml-4 pr-2">
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest leading-tight">View Cart</span>
              <span className="text-sm font-black italic">₹{cartTotal}</span>
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Cart Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
              onClick={() => setIsCartOpen(false)} 
            />
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col"
            >
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Your Order</h2>
                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">Review items and checkout</p>
              </div>
              <button onClick={() => setIsCartOpen(false)} className="p-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-2xl transition-colors">
                <X className="w-5 h-5 text-slate-400 dark:text-slate-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center">
                    <ShoppingBag className="w-8 h-8 text-slate-200 dark:text-slate-700" />
                  </div>
                  <p className="text-slate-400 dark:text-slate-600 font-bold italic">Your cart is empty.</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex items-center gap-4 group animate-in slide-in-from-bottom-2 duration-300">
                    <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex-shrink-0 flex items-center justify-center font-black text-slate-900 dark:text-white">
                      ₹{item.price}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-slate-900 dark:text-white">{item.name}</h4>
                      <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{item.category}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => updateCartQuantity(item.id, -1)}
                        className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                      >
                        <Minus className="w-3 h-3 dark:text-slate-200" />
                      </button>
                      <span className="text-sm font-black w-4 text-center dark:text-white">{item.orderQuantity}</span>
                      <button 
                        onClick={() => updateCartQuantity(item.id, 1)}
                        className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                      >
                        <Plus className="w-3 h-3 dark:text-slate-200" />
                      </button>
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 text-slate-300 dark:text-slate-600 hover:text-rose-500 dark:hover:text-rose-400 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-8 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Your Name (Required)</label>
                  <input 
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-6 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-600/10 font-bold dark:text-white dark:placeholder-slate-600"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Total Amount</span>
                  <span className="text-3xl font-black text-slate-900 dark:text-white italic">₹{cartTotal}</span>
                </div>
                <button 
                  onClick={handlePlaceOrder}
                  disabled={isPlacingOrder || !customerName.trim()}
                  className="w-full py-5 bg-blue-600 text-white font-black text-xs uppercase tracking-widest rounded-3xl shadow-xl shadow-blue-100 dark:shadow-none hover:bg-blue-700 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                >
                  {isPlacingOrder ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                    <>Confirm Order <ChevronRight className="w-4 h-4" /></>
                  )}
                </button>
              </div>
            )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    {/* Order Success Modal */}
    <AnimatePresence>
      {lastOrder && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[3rem] shadow-2xl p-10 text-center space-y-8 relative z-10"
          >
              <div className="w-24 h-24 bg-emerald-50 dark:bg-emerald-900/10 text-emerald-500 rounded-[2rem] flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-12 h-12" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Order Placed!</h2>
                <p className="text-slate-500 dark:text-slate-400 font-medium tracking-tight">Hey <span className="font-black text-slate-900 dark:text-white">{lastOrder.customerName}</span>, your order is ready.</p>
                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase tracking-widest">Order ID: #{lastOrder.id}</p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 rounded-3xl p-6 text-left space-y-4">
                <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-white dark:border-slate-700 pb-3">Summary</p>
                {lastOrder.items.map(item => (
                  <div key={item.id} className="flex justify-between items-center text-sm">
                    <span className="font-bold text-slate-600 dark:text-slate-400">{item.name} x {item.orderQuantity}</span>
                    <span className="font-black text-slate-900 dark:text-white">₹{item.price * item.orderQuantity}</span>
                  </div>
                ))}
                <div className="pt-3 border-t border-white dark:border-slate-700 flex justify-between items-center">
                  <span className="font-black text-slate-900 dark:text-slate-400 uppercase text-xs">Total paid</span>
                  <span className="text-xl font-black text-blue-600">₹{lastOrder.total}</span>
                </div>
              </div>
              <button 
                onClick={() => setLastOrder(null)}
                className="w-full py-5 bg-slate-900 dark:bg-blue-600 text-white font-black text-xs uppercase tracking-widest rounded-3xl shadow-xl hover:bg-blue-600 dark:hover:bg-blue-500 transition-all"
              >
                Continue Shopping
              </button>
           </motion.div>
        </div>
      )}
    </AnimatePresence>
    </div>
  );
}

