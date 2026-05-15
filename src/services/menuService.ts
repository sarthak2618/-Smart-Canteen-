import { useState, useEffect } from 'react';

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  isAvailable: boolean;
}

const STORAGE_KEY = 'canteen_wala_menu';

const initialMenu: MenuItem[] = [
  { id: '1', name: "Classic Burger", category: "Main Course", price: 120, quantity: 50, isAvailable: true },
  { id: '2', name: "Iced Americano", category: "Beverages", price: 80, quantity: 100, isAvailable: true },
  { id: '3', name: "Veggie Wrap", category: "Snacks", price: 90, quantity: 0, isAvailable: false },
];

export const menuService = {
  getMenu: (): MenuItem[] => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialMenu));
      return initialMenu;
    }
    return JSON.parse(saved);
  },

  addItem: (item: Omit<MenuItem, 'id'>): MenuItem => {
    const menu = menuService.getMenu();
    const newItem = { ...item, id: Math.random().toString(36).substr(2, 9) };
    const updatedMenu = [...menu, newItem];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedMenu));
    return newItem;
  },

  deleteItems: (ids: string[]): void => {
    const menu = menuService.getMenu();
    const updatedMenu = menu.filter((i) => !ids.includes(i.id));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedMenu));
  },

  updateItem: (id: string, updates: Partial<MenuItem>): void => {
    const menu = menuService.getMenu();
    const updatedMenu = menu.map((i) => (i.id === id ? { ...i, ...updates } : i));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedMenu));
  },
};

export function useMenu() {
  const [items, setItems] = useState<MenuItem[]>([]);

  const refreshMenu = () => {
    setItems(menuService.getMenu());
  };

  useEffect(() => {
    refreshMenu();
  }, []);

  return { items, refreshMenu };
}
