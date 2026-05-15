import { useState, useEffect } from 'react';
import { MenuItem, menuService } from './menuService';

export interface OrderItem extends MenuItem {
  orderQuantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  items: OrderItem[];
  total: number;
  timestamp: number;
  status: 'pending' | 'completed' | 'cancelled';
}

const STORAGE_KEY = 'canteen_wala_orders';

export const orderService = {
  getOrders: (): Order[] => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  },

  placeOrder: (items: OrderItem[], customerName: string): Order => {
    const total = items.reduce((acc, item) => acc + (item.price * item.orderQuantity), 0);
    
    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      customerName,
      items: [...items],
      total,
      timestamp: Date.now(),
      status: 'completed'
    };

    // 1. Save the order
    const orders = orderService.getOrders();
    localStorage.setItem(STORAGE_KEY, JSON.stringify([newOrder, ...orders]));

    // 2. Update stock in menuService
    items.forEach(item => {
      const currentMenu = menuService.getMenu();
      const menuItem = currentMenu.find(i => i.id === item.id);
      if (menuItem) {
        menuService.updateItem(item.id, { 
          quantity: Math.max(0, menuItem.quantity - item.orderQuantity) 
        });
      }
    });

    return newOrder;
  }
};

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);

  const refreshOrders = () => {
    setOrders(orderService.getOrders());
  };

  useEffect(() => {
    refreshOrders();
  }, []);

  return { orders, refreshOrders };
}
