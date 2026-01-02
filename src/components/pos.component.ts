
import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { DataService, Product, CartItem } from '../services/data.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-pos',
  standalone: true,
  imports: [CommonModule, FormsModule, NgOptimizedImage],
  template: `
    <div class="flex h-[calc(100vh-6rem)] gap-6">
      <!-- Left: Product List -->
      <div class="flex-1 flex flex-col min-w-0">
        <!-- Search -->
        <div class="mb-4 flex gap-2">
           <input type="text" [(ngModel)]="searchTerm" placeholder="Tìm sản phẩm..." class="flex-1 border border-gray-200 rounded-xl p-3 shadow-sm focus:ring-2 focus:ring-rose-500 outline-none">
           <select [(ngModel)]="selectedCategory" class="border border-gray-200 rounded-xl p-3 shadow-sm bg-white">
              <option value="">Tất cả</option>
              <option value="Bánh Kem">Bánh Kem</option>
              <option value="Bánh Mì">Bánh Mì</option>
              <option value="Cupcake">Cupcake</option>
           </select>
        </div>

        <!-- Grid -->
        <div class="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto p-1">
           @for (product of filteredProducts(); track product.id) {
             <div (click)="addToCart(product)" class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md hover:border-rose-300 transition-all active:scale-95 select-none h-full flex flex-col">
                <div class="h-32 bg-gray-100 relative">
                   <img [ngSrc]="product.image" width="300" height="300" class="w-full h-full object-cover" alt="{{product.name}}">
                   @if (product.stock === 0) {
                      <div class="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center text-white font-bold">HẾT HÀNG</div>
                   }
                </div>
                <div class="p-3 flex-1 flex flex-col">
                   <h4 class="font-medium text-gray-800 line-clamp-1">{{ product.name }}</h4>
                   <div class="mt-auto flex justify-between items-center">
                      <span class="text-rose-600 font-bold">{{ product.price | number:'1.0-0' }}</span>
                      <span class="text-xs text-gray-400">Kho: {{ product.stock }}</span>
                   </div>
                </div>
             </div>
           }
        </div>
      </div>

      <!-- Right: Cart -->
      <div class="w-96 bg-white rounded-2xl shadow-lg border border-gray-100 flex flex-col overflow-hidden">
         <div class="p-4 bg-rose-50 border-b border-rose-100">
            <h2 class="text-lg font-bold text-gray-800 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Đơn hàng mới
            </h2>
         </div>

         <!-- Cart Items -->
         <div class="flex-1 overflow-y-auto p-4 space-y-4">
            @if (cart().length === 0) {
                <div class="h-full flex flex-col items-center justify-center text-gray-400">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    <p>Chưa có sản phẩm nào</p>
                </div>
            }
            @for (item of cart(); track item.productId) {
               <div class="flex justify-between items-center">
                  <div class="flex-1">
                     <p class="font-medium text-gray-800 text-sm">{{ item.productName }}</p>
                     <p class="text-xs text-gray-500">{{ item.price | number:'1.0-0' }}đ</p>
                  </div>
                  <div class="flex items-center gap-3">
                     <button (click)="updateQuantity(item.productId, -1)" class="w-7 h-7 rounded-full bg-gray-100 hover:bg-rose-100 text-rose-600 flex items-center justify-center font-bold transition-colors">-</button>
                     <span class="w-4 text-center text-sm font-medium">{{ item.quantity }}</span>
                     <button (click)="updateQuantity(item.productId, 1)" class="w-7 h-7 rounded-full bg-gray-100 hover:bg-rose-100 text-rose-600 flex items-center justify-center font-bold transition-colors">+</button>
                  </div>
                  <div class="w-20 text-right font-medium text-gray-700 text-sm">
                     {{ item.price * item.quantity | number:'1.0-0' }}
                  </div>
               </div>
            }
         </div>

         <!-- Footer -->
         <div class="p-4 bg-gray-50 border-t border-gray-200">
             <div class="flex justify-between items-center mb-4">
                <span class="text-gray-600">Tổng tiền</span>
                <span class="text-2xl font-bold text-rose-600">{{ cartTotal() | number:'1.0-0' }}đ</span>
             </div>
             
             <div class="space-y-2">
                 <input type="text" [(ngModel)]="customerName" placeholder="Tên khách hàng" class="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-rose-500 focus:border-rose-500">
                 <button (click)="checkout()" [disabled]="cart().length === 0" class="w-full bg-rose-600 text-white py-3 rounded-xl font-bold hover:bg-rose-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-rose-200">
                    Thanh Toán
                 </button>
             </div>
         </div>
      </div>
    </div>
  `
})
export class PosComponent {
  dataService = inject(DataService);
  
  searchTerm = '';
  selectedCategory = '';
  
  cart = signal<CartItem[]>([]);
  customerName = '';

  filteredProducts = computed(() => {
     const all = this.dataService.products().filter(p => p.active);
     const term = this.searchTerm.toLowerCase();
     return all.filter(p => 
        p.name.toLowerCase().includes(term) && 
        (this.selectedCategory ? p.category === this.selectedCategory : true)
     );
  });

  cartTotal = computed(() => {
     return this.cart().reduce((sum, item) => sum + (item.price * item.quantity), 0);
  });

  addToCart(product: Product) {
     if (product.stock <= 0) return;

     this.cart.update(items => {
        const existing = items.find(i => i.productId === product.id);
        if (existing) {
           // Check stock limit in cart vs real stock?
           // Simple check:
           if (existing.quantity >= product.stock) {
               alert('Không đủ hàng trong kho!');
               return items;
           }
           return items.map(i => i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i);
        } else {
           return [...items, { productId: product.id, productName: product.name, price: product.price, quantity: 1 }];
        }
     });
  }

  updateQuantity(productId: string, delta: number) {
      this.cart.update(items => {
          return items.map(i => {
              if (i.productId === productId) {
                  const newQty = i.quantity + delta;
                  return { ...i, quantity: newQty };
              }
              return i;
          }).filter(i => i.quantity > 0);
      });
  }

  checkout() {
      if (this.cart().length === 0) return;
      
      this.dataService.createOrder(this.customerName, this.cart());
      
      // Reset
      this.cart.set([]);
      this.customerName = '';
      alert('Thanh toán thành công! Đơn hàng đã được lưu.');
  }
}
