
import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService, Order } from '../services/data.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <div>
           <h2 class="text-2xl font-bold text-gray-800">Lịch sử đơn hàng</h2>
           <p class="text-gray-500">Xem lại các giao dịch cũ</p>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="bg-gray-50 text-gray-600 border-b border-gray-100">
              <tr>
                <th class="p-4 font-semibold">Mã đơn</th>
                <th class="p-4 font-semibold">Khách hàng</th>
                <th class="p-4 font-semibold">Ngày tạo</th>
                <th class="p-4 font-semibold">Chi tiết</th>
                <th class="p-4 font-semibold">Tổng tiền</th>
                <th class="p-4 font-semibold">Trạng thái</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-50">
              @for (order of sortedOrders(); track order.id) {
                <tr class="hover:bg-gray-50 transition-colors">
                  <td class="p-4 font-mono text-xs text-gray-500">#{{ order.id }}</td>
                  <td class="p-4 font-medium text-gray-800">{{ order.customerName }}</td>
                  <td class="p-4 text-gray-600">{{ order.createdAt | date:'dd/MM/yyyy HH:mm' }}</td>
                  <td class="p-4 text-gray-600">
                     <div class="max-w-xs truncate" title="{{ getOrderItemsText(order) }}">
                        {{ getOrderItemsText(order) }}
                     </div>
                  </td>
                  <td class="p-4 font-bold text-gray-800">{{ order.total | number:'1.0-0' }}đ</td>
                  <td class="p-4">
                    <span class="px-3 py-1 rounded-full text-xs font-bold"
                          [class.bg-green-100]="order.status === 'completed'"
                          [class.text-green-700]="order.status === 'completed'"
                          [class.bg-yellow-100]="order.status === 'pending'"
                          [class.text-yellow-700]="order.status === 'pending'"
                          [class.bg-red-100]="order.status === 'cancelled'"
                          [class.text-red-700]="order.status === 'cancelled'">
                      {{ order.status === 'completed' ? 'Hoàn thành' : (order.status === 'pending' ? 'Chờ xử lý' : 'Đã huỷ') }}
                    </span>
                  </td>
                </tr>
              }
              @if (sortedOrders().length === 0) {
                 <tr>
                    <td colspan="6" class="p-8 text-center text-gray-400">Chưa có đơn hàng nào</td>
                 </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class OrdersComponent {
  dataService = inject(DataService);

  sortedOrders = computed(() => {
     return [...this.dataService.orders()].sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
     );
  });

  getOrderItemsText(order: Order): string {
      return order.items.map(i => `${i.productName} x${i.quantity}`).join(', ');
  }
}
