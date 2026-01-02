
import { Injectable, signal, computed, effect } from '@angular/core';

// Interfaces
export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  image: string;
  description?: string;
  active: boolean;
}

export interface CartItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'completed' | 'cancelled';
  createdAt: string; // ISO String
}

@Injectable({
  providedIn: 'root'
})
export class DataService {
  // State Signals
  products = signal<Product[]>([]);
  orders = signal<Order[]>([]);

  // Computed signals for Dashboard
  totalRevenue = computed(() => {
    return this.orders()
      .filter(o => o.status === 'completed')
      .reduce((sum, order) => sum + order.total, 0);
  });

  lowStockProducts = computed(() => {
    return this.products().filter(p => p.stock < 10 && p.active);
  });

  todayOrders = computed(() => {
    const today = new Date().toISOString().split('T')[0];
    return this.orders().filter(o => o.createdAt.startsWith(today));
  });

  constructor() {
    this.loadData();
    
    // Auto-save effect
    effect(() => {
      localStorage.setItem('bakery_products', JSON.stringify(this.products()));
    });
    effect(() => {
      localStorage.setItem('bakery_orders', JSON.stringify(this.orders()));
    });
  }

  private loadData() {
    const savedProducts = localStorage.getItem('bakery_products');
    const savedOrders = localStorage.getItem('bakery_orders');

    if (savedProducts) {
      this.products.set(JSON.parse(savedProducts));
    } else {
      // Seed initial data if empty
      this.products.set([
        { id: '1', name: 'Bánh Kem Dâu Tây', price: 350000, category: 'Bánh Kem', stock: 5, image: 'https://picsum.photos/id/1080/200/200', active: true },
        { id: '2', name: 'Croissant Bơ', price: 45000, category: 'Bánh Mì', stock: 20, image: 'https://picsum.photos/id/1062/200/200', active: true },
        { id: '3', name: 'Cupcake Chocolate', price: 30000, category: 'Cupcake', stock: 15, image: 'https://picsum.photos/id/292/200/200', active: true },
        { id: '4', name: 'Tiramisu Box', price: 85000, category: 'Tráng Miệng', stock: 2, image: 'https://picsum.photos/id/431/200/200', active: true },
        { id: '5', name: 'Bánh Mì Nguyên Cám', price: 60000, category: 'Bánh Mì', stock: 8, image: 'https://picsum.photos/id/999/200/200', active: true },
      ]);
    }

    if (savedOrders) {
      this.orders.set(JSON.parse(savedOrders));
    } else {
        // Seed some history
        this.orders.set([
            {
                id: 'ORD-001',
                customerName: 'Khách vãng lai',
                items: [{ productId: '2', productName: 'Croissant Bơ', price: 45000, quantity: 2 }],
                total: 90000,
                status: 'completed',
                createdAt: new Date(Date.now() - 86400000).toISOString() // Yesterday
            }
        ])
    }
  }

  // --- Product Actions ---
  addProduct(product: Omit<Product, 'id'>) {
    const newProduct: Product = {
      ...product,
      id: Math.random().toString(36).substr(2, 9),
    };
    this.products.update(p => [...p, newProduct]);
  }

  updateProduct(updatedProduct: Product) {
    this.products.update(products => 
      products.map(p => p.id === updatedProduct.id ? updatedProduct : p)
    );
  }

  deleteProduct(id: string) {
    // Soft delete or hard delete? Let's do hard delete for simplicity in this demo
    this.products.update(products => products.filter(p => p.id !== id));
  }

  // --- Order Actions ---
  createOrder(customerName: string, items: CartItem[]) {
    const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const newOrder: Order = {
      id: 'ORD-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
      customerName: customerName || 'Khách lẻ',
      items,
      total,
      status: 'completed', // POS orders usually completed immediately
      createdAt: new Date().toISOString()
    };

    // Deduct stock
    this.products.update(products => {
      return products.map(p => {
        const itemInCart = items.find(i => i.productId === p.id);
        if (itemInCart) {
          return { ...p, stock: Math.max(0, p.stock - itemInCart.quantity) };
        }
        return p;
      });
    });

    this.orders.update(o => [newOrder, ...o]);
  }

  updateOrderStatus(orderId: string, status: Order['status']) {
    this.orders.update(orders => 
      orders.map(o => o.id === orderId ? { ...o, status } : o)
    );
  }
}
