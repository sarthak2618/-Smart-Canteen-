import { AdminLayout } from "../components/layout/AdminLayout";
import { Plus, Search, MoreVertical, Edit3, Trash2, X, Loader2, Minus } from "lucide-react";
import React, { useState } from "react";
import { cn } from "../lib/utils";
import { useMenu, menuService, MenuItem } from "../services/menuService";

export function AdminMenu() {
  const { items, refreshMenu } = useMenu();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Form State
  const [newItem, setNewItem] = useState({
    name: "",
    category: "Main Course",
    price: "",
    quantity: "0",
    isAvailable: true
  });

  const [idToDelete, setIdToDelete] = useState<string | null>(null);
  const [isBulkDeleteConfirmOpen, setIsBulkDeleteConfirmOpen] = useState(false);

  const categories = ["All", "Main Course", "Snacks", "Beverages"];

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleDelete = (id: string) => {
    menuService.deleteItems([id]);
    refreshMenu();
    setSelectedIds(prev => prev.filter(selectedId => selectedId !== id));
    setIdToDelete(null);
  };

  const handleBulkDelete = () => {
    menuService.deleteItems(selectedIds);
    refreshMenu();
    setSelectedIds([]);
    setIsBulkDeleteConfirmOpen(false);
  };

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedIds.length === filteredItems.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredItems.map(i => i.id));
    }
  };

  const handleToggleAvailability = (id: string, current: boolean) => {
    menuService.updateItem(id, { isAvailable: !current });
    refreshMenu();
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    setTimeout(() => {
      menuService.addItem({
        name: newItem.name,
        category: newItem.category,
        price: Number(newItem.price),
        quantity: Number(newItem.quantity),
        isAvailable: newItem.isAvailable
      });
      
      setNewItem({ name: "", category: "Main Course", price: "", quantity: "0", isAvailable: true });
      setIsAddModalOpen(false);
      setIsSubmitting(false);
      refreshMenu();
    }, 600);
  };

  return (
    <AdminLayout>
      <div className="p-margin-mobile md:p-margin-desktop space-y-stack-lg animate-in fade-in duration-700 bg-surface min-h-screen">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tighter">Menu Editor</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Manage items, pricing, and availability.</p>
          </div>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 dark:bg-blue-600 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-200 dark:shadow-none hover:bg-blue-700 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" /> Add New Item
          </button>
        </header>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] shadow-sm overflow-hidden transition-colors">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
              <div className="relative w-full md:w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-600" />
                <input 
                  type="text" 
                  placeholder="Search menu items..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-600/10 font-bold text-sm dark:text-white dark:placeholder-slate-600"
                />
              </div>
              
              {selectedIds.length > 0 && (
                <button 
                  onClick={() => setIsBulkDeleteConfirmOpen(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-rose-50 dark:bg-rose-900/10 text-rose-600 dark:text-rose-400 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-rose-100 dark:hover:bg-rose-900/20 transition-all animate-in zoom-in duration-200"
                >
                  <Trash2 className="w-4 h-4" /> Delete Selection ({selectedIds.length})
                </button>
              )}
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
               {categories.map(cat => (
                 <button 
                  key={cat} 
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0",
                    activeCategory === cat 
                      ? "bg-slate-900 dark:bg-blue-600 text-white" 
                      : "text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
                  )}
                 >
                   {cat}
                 </button>
               ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                  <th className="px-8 py-4 w-10">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded border-slate-200 dark:border-slate-700 text-blue-600 focus:ring-blue-600/20 bg-transparent dark:checked:bg-blue-600"
                      checked={filteredItems.length > 0 && selectedIds.length === filteredItems.length}
                      onChange={toggleAll}
                    />
                  </th>
                  <th className="px-8 py-4">Item Details</th>
                  <th className="px-8 py-4">Category</th>
                  <th className="px-8 py-4">Price</th>
                  <th className="px-8 py-4">Quantity</th>
                  <th className="px-8 py-4">Status</th>
                  <th className="px-8 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {filteredItems.map((item) => (
                  <tr 
                    key={item.id} 
                    className={cn(
                      "group hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors",
                      selectedIds.includes(item.id) && "bg-blue-50/30 dark:bg-blue-900/10"
                    )}
                  >
                    <td className="px-8 py-6">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 rounded border-slate-200 dark:border-slate-700 text-blue-600 focus:ring-blue-600/20 bg-transparent dark:checked:bg-blue-600"
                        checked={selectedIds.includes(item.id)}
                        onChange={() => toggleSelection(item.id)}
                      />
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900 dark:text-white">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.category}</span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="font-black text-slate-900 dark:text-white">₹{item.price}</span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => { menuService.updateItem(item.id, { quantity: Math.max(0, item.quantity - 1) }); refreshMenu(); }}
                          className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-black text-slate-900 dark:text-white w-8 text-center">{item.quantity}</span>
                        <button 
                          onClick={() => { menuService.updateItem(item.id, { quantity: item.quantity + 1 }); refreshMenu(); }}
                          className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <button 
                        onClick={() => handleToggleAvailability(item.id, item.isAvailable)}
                        className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all hover:scale-105",
                          item.isAvailable 
                            ? "bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/20" 
                            : "bg-rose-50 dark:bg-rose-900/10 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-900/20"
                        )}
                      >
                        {item.isAvailable ? 'Available' : 'Sold Out'}
                      </button>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-100 transition-opacity">
                         <button 
                          onClick={() => setIdToDelete(item.id)}
                          className="p-2 text-slate-400 dark:text-slate-600 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                         >
                           <Trash2 className="w-4 h-4" />
                         </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredItems.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-8 py-12 text-center text-slate-400 dark:text-slate-600 font-bold italic">
                      No items found matching your criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Add Item Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
           <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
              <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                 <div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Add Menu Item</h2>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Create a new culinary offering</p>
                 </div>
                 <button onClick={() => setIsAddModalOpen(false)} className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl transition-colors"><X className="w-5 h-5 text-slate-400 dark:text-slate-500" /></button>
              </div>

              <form onSubmit={handleAddItem} className="p-8 space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-2">Item Name</label>
                    <input 
                      required
                      type="text" 
                      placeholder="e.g. Grilled Paneer Sandwich"
                      value={newItem.name}
                      onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                      className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-600/10 font-bold dark:text-white dark:placeholder-slate-600"
                    />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-2">Category</label>
                      <select 
                        value={newItem.category}
                        onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                        className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-600/10 font-bold appearance-none dark:text-white"
                      >
                         <option className="dark:bg-slate-900">Main Course</option>
                         <option className="dark:bg-slate-900">Snacks</option>
                         <option className="dark:bg-slate-900">Beverages</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-2">Price (₹)</label>
                      <input 
                        required
                        type="number" 
                        value={newItem.price}
                        onChange={(e) => setNewItem({...newItem, price: e.target.value})}
                        className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-600/10 font-bold dark:text-white dark:placeholder-slate-600"
                      />
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-2">Quantity</label>
                    <input 
                      type="number" 
                      required
                      value={newItem.quantity}
                      onChange={(e) => setNewItem({...newItem, quantity: e.target.value})}
                      className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-600/10 font-bold dark:text-white dark:placeholder-slate-600"
                    />
                 </div>

                 <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-5 bg-blue-600 text-white font-black text-xs uppercase tracking-widest rounded-3xl shadow-xl shadow-blue-100 dark:shadow-none hover:bg-blue-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                 >
                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Menu Item'}
                 </button>
              </form>
           </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {idToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-sm rounded-[2rem] shadow-2xl p-8 animate-in zoom-in-95 duration-300">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-rose-50 dark:bg-rose-900/10 text-rose-600 dark:text-rose-400 rounded-2xl flex items-center justify-center mx-auto">
                <Trash2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">Delete Item?</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">This action cannot be undone. Are you sure you want to remove this item from the menu?</p>
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  onClick={() => setIdToDelete(null)}
                  className="flex-1 py-4 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-black text-xs uppercase tracking-widest rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => handleDelete(idToDelete)}
                  className="flex-1 py-4 bg-rose-600 text-white font-black text-xs uppercase tracking-widest rounded-xl shadow-lg shadow-rose-100 dark:shadow-none hover:bg-rose-700 transition-all"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete Confirmation Modal */}
      {isBulkDeleteConfirmOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-sm rounded-[2rem] shadow-2xl p-8 animate-in zoom-in-95 duration-300">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-rose-50 dark:bg-rose-900/10 text-rose-600 dark:text-rose-400 rounded-2xl flex items-center justify-center mx-auto">
                <Trash2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">Delete {selectedIds.length} Items?</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">You are about to delete multiple menu items. This action is irreversible.</p>
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  onClick={() => setIsBulkDeleteConfirmOpen(false)}
                  className="flex-1 py-4 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-black text-xs uppercase tracking-widest rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleBulkDelete}
                  className="flex-1 py-4 bg-rose-600 text-white font-black text-xs uppercase tracking-widest rounded-xl shadow-lg shadow-rose-100 dark:shadow-none hover:bg-rose-700 transition-all"
                >
                  Delete All
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
