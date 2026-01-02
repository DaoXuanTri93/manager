import { Component, inject, ElementRef, ViewChild, AfterViewInit, effect, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../services/data.service';

declare const d3: any;

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <div>
          <h2 class="text-2xl font-bold text-gray-800">Xin chào, Admin! 👋</h2>
          <p class="text-gray-500">Đây là báo cáo hoạt động hôm nay của cửa hàng.</p>
        </div>
        <div class="bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-100 text-sm font-medium text-gray-600">
          {{ currentDate | date:'dd/MM/yyyy' }}
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl p-6 text-white shadow-lg shadow-rose-200">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-rose-100 text-sm font-medium mb-1">Doanh thu hôm nay</p>
              <h3 class="text-3xl font-bold">{{ todayRevenue() | number:'1.0-0' }}đ</h3>
            </div>
            <div class="p-2 bg-white bg-opacity-20 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div class="mt-4 flex items-center text-sm text-rose-100">
            <span>{{ todayOrdersCount() }} đơn hàng mới</span>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-gray-500 text-sm font-medium mb-1">Tổng sản phẩm</p>
              <h3 class="text-3xl font-bold text-gray-800">{{ totalProducts() }}</h3>
            </div>
            <div class="p-2 bg-blue-50 text-blue-600 rounded-lg">
               <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
          </div>
          <div class="mt-4 text-sm">
             <span class="text-green-500 font-medium">Đang kinh doanh</span>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-gray-500 text-sm font-medium mb-1">Cảnh báo hết hàng</p>
              <h3 class="text-3xl font-bold text-gray-800">{{ dataService.lowStockProducts().length }}</h3>
            </div>
             <div class="p-2 bg-orange-50 text-orange-600 rounded-lg">
               <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
          </div>
          <div class="mt-4 text-sm">
             <span class="text-orange-500 font-medium">Cần nhập thêm</span>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Chart Section -->
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 class="text-lg font-bold text-gray-800 mb-4">Doanh thu 7 ngày qua</h3>
            <div #chartContainer class="w-full h-64"></div>
        </div>

        <!-- Low Stock Table -->
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
           <h3 class="text-lg font-bold text-gray-800 mb-4">Sản phẩm sắp hết</h3>
           <div class="overflow-x-auto">
             <table class="w-full text-left text-sm text-gray-600">
                <thead>
                  <tr class="border-b border-gray-100">
                    <th class="pb-3 font-semibold">Sản phẩm</th>
                    <th class="pb-3 font-semibold text-right">Kho còn</th>
                    <th class="pb-3 font-semibold text-right">Giá</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-50">
                  @for (product of dataService.lowStockProducts(); track product.id) {
                    <tr>
                      <td class="py-3 font-medium text-gray-800">{{ product.name }}</td>
                      <td class="py-3 text-right text-rose-600 font-bold">{{ product.stock }}</td>
                      <td class="py-3 text-right">{{ product.price | number:'1.0-0' }}đ</td>
                    </tr>
                  }
                  @if (dataService.lowStockProducts().length === 0) {
                      <tr>
                          <td colspan="3" class="py-4 text-center text-gray-400">Kho hàng ổn định</td>
                      </tr>
                  }
                </tbody>
             </table>
           </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements AfterViewInit, OnInit {
  dataService = inject(DataService);
  currentDate = new Date();
  
  @ViewChild('chartContainer') chartContainer!: ElementRef;

  // Computed local stats
  todayRevenue = computed(() => {
    return this.dataService.todayOrders().reduce((acc, curr) => acc + curr.total, 0);
  });

  todayOrdersCount = computed(() => this.dataService.todayOrders().length);

  totalProducts = computed(() => this.dataService.products().length);

  ngOnInit() {
      // Refresh date
      this.currentDate = new Date();
  }

  ngAfterViewInit() {
    // Initial chart render
    setTimeout(() => this.renderChart(), 100);
    
    // Re-render when data changes
    effect(() => {
       const orders = this.dataService.orders(); // dependency
       this.renderChart();
    });
  }

  renderChart() {
    if (!this.chartContainer) return;
    
    // Process data: Group last 7 days revenue
    const data = [];
    const today = new Date();
    for(let i=6; i>=0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        
        // Sum revenue for this day
        const dayRevenue = this.dataService.orders()
            .filter(o => o.createdAt.startsWith(dateStr) && o.status === 'completed')
            .reduce((sum, o) => sum + o.total, 0);
            
        data.push({
            date: d.toLocaleDateString('vi-VN', {day: '2-digit', month: '2-digit'}),
            value: dayRevenue
        });
    }

    const element = this.chartContainer.nativeElement;
    d3.select(element).selectAll("*").remove();

    const margin = {top: 20, right: 20, bottom: 30, left: 60};
    const width = element.clientWidth - margin.left - margin.right;
    const height = element.clientHeight - margin.top - margin.bottom;

    const svg = d3.select(element).append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

    const x = d3.scaleBand()
        .range([0, width])
        .padding(0.3);
    const y = d3.scaleLinear()
        .range([height, 0]);

    x.domain(data.map((d: any) => d.date));
    y.domain([0, d3.max(data, (d: any) => d.value) || 100000]);

    // Add Bars with animation
    svg.selectAll(".bar")
        .data(data)
        .enter().append("rect")
        .attr("class", "bar")
        .attr("x", (d: any) => x(d.date))
        .attr("width", x.bandwidth())
        .attr("y", height) // Start from bottom
        .attr("height", 0) // Start with 0 height
        .attr("fill", "#fb7185") // rose-400
        .attr("rx", 4)
        .transition()
        .duration(800)
        .attr("y", (d: any) => y(d.value))
        .attr("height", (d: any) => height - y(d.value));

    // Add X Axis
    svg.append("g")
        .attr("transform", "translate(0," + height + ")")
        .call(d3.axisBottom(x))
        .selectAll("text")
        .attr("class", "text-xs text-gray-500");

    // Add Y Axis
    svg.append("g")
        .call(d3.axisLeft(y).ticks(5).tickFormat((d: any) => d/1000 + 'k'))
        .attr("class", "text-xs text-gray-400");
  }
}