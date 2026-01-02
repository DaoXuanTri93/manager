import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { DataService, Product } from '../services/data.service';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgOptimizedImage],
  template: `
    <div class="space-y-6">
      <div class="flex justify-between items-center flex-wrap gap-4">
        <div>
           <h2 class="text-2xl font-bold text-gray-800">Sản phẩm</h2>
           <p class="text-gray-500">Quản lý danh sách bánh và kho hàng</p>
        </div>
        <button (click)="openModal()" class="bg-rose-500 hover:bg-rose-600 text-white px-6 py-2 rounded-lg font-medium transition-colors shadow-sm flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
          </svg>
          Thêm bánh mới
        </button>
      </div>

      <!-- Filters -->
      <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4">
         <input type="text" placeholder="Tìm kiếm bánh..." #searchInput (keyup)="filterName.set(searchInput.value)" class="flex-1 border-gray-200 rounded-lg focus:ring-rose-500 focus:border-rose-500 p-2 border">
         <select (change)="filterCategory.set($any($event.target).value)" class="border-gray-200 rounded-lg focus:ring-rose-500 focus:border-rose-500 p-2 border bg-white">
            <option value="">Tất cả loại</option>
            <option value="Bánh Kem">Bánh Kem</option>
            <option value="Bánh Mì">Bánh Mì</option>
            <option value="Cupcake">Cupcake</option>
            <option value="Tráng Miệng">Tráng Miệng</option>
         </select>
      </div>

      <!-- Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        @for (product of filteredProducts(); track product.id) {
          <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-md transition-shadow relative">
             <!-- Status Badge -->
             @if (product.stock === 0) {
                 <div class="absolute top-2 right-2 bg-gray-800 text-white text-xs font-bold px-2 py-1 rounded">Hết hàng</div>
             } @else if (product.stock < 10) {
                 <div class="absolute top-2 right-2 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded">Sắp hết</div>
             }

             <div class="h-48 overflow-hidden bg-gray-100">
                <img [ngSrc]="product.image" width="400" height="400" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="{{product.name}}">
             </div>
             
             <div class="p-4">
               <div class="flex justify-between items-start mb-2">
                 <span class="text-xs font-medium text-rose-500 bg-rose-50 px-2 py-0.5 rounded-full">{{ product.category }}</span>
                 <span class="text-xs text-gray-400">ID: {{ product.id }}</span>
               </div>
               <h3 class="font-bold text-gray-800 text-lg mb-1 truncate">{{ product.name }}</h3>
               <div class="flex justify-between items-end mt-4">
                 <div>
                   <p class="text-gray-500 text-sm">Kho: <span class="font-medium text-gray-800">{{ product.stock }}</span></p>
                   <p class="text-rose-600 font-bold text-lg">{{ product.price | number:'1.0-0' }}đ</p>
                 </div>
                 <div class="flex gap-2">
                   <button (click)="editProduct(product)" class="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors" title="Sửa">
                     <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                     </svg>
                   </button>
                   <button (click)="deleteProduct(product.id)" class="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors" title="Xoá">
                     <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                     </svg>
                   </button>
                 </div>
               </div>
             </div>
          </div>
        }
      </div>
    </div>

    <!-- Modal -->
    @if (isModalOpen) {
      <div class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
        <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" (click)="closeModal()"></div>
          <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
          <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full">
            <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4" id="modal-title">
                {{ isEditing ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới' }}
              </h3>
              <form [formGroup]="productForm" class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700">Tên bánh</label>
                  <input type="text" formControlName="name" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-rose-500 focus:border-rose-500">
                </div>
                <div class="grid grid-cols-2 gap-4">
                   <div>
                      <label class="block text-sm font-medium text-gray-700">Giá (VND)</label>
                      <input type="number" formControlName="price" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-rose-500 focus:border-rose-500">
                   </div>
                   <div>
                      <label class="block text-sm font-medium text-gray-700">Số lượng kho</label>
                      <input type="number" formControlName="stock" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-rose-500 focus:border-rose-500">
                   </div>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700">Danh mục</label>
                   <select formControlName="category" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white">
                      <option value="Bánh Kem">Bánh Kem</option>
                      <option value="Bánh Mì">Bánh Mì</option>
                      <option value="Cupcake">Cupcake</option>
                      <option value="Tráng Miệng">Tráng Miệng</option>
                   </select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700">Link Hình ảnh (URL)</label>
                  <input type="text" formControlName="image" class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-rose-500 focus:border-rose-500">
                  <p class="text-xs text-gray-400 mt-1">Dùng link ảnh từ internet</p>
                </div>
              </form>
            </div>
            <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button type="button" (click)="saveProduct()" [disabled]="productForm.invalid" class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-rose-600 text-base font-medium text-white hover:bg-rose-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50">
                Lưu
              </button>
              <button type="button" (click)="closeModal()" class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm">
                Hủy
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class ProductsComponent {
  dataService = inject(DataService);
  fb: FormBuilder = inject(FormBuilder);

  filterName = signal('');
  filterCategory = signal('');
  
  isModalOpen = false;
  isEditing = false;
  currentEditId: string | null = null;

  productForm = this.fb.group({
    name: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
    category: ['Bánh Kem', Validators.required],
    stock: [0, [Validators.required, Validators.min(0)]],
    image: ['https://picsum.photos/200', Validators.required]
  });

  // Filter logic
  filteredProducts = computed(() => {
      const all = this.dataService.products();
      const name = this.filterName().toLowerCase();
      const cat = this.filterCategory();

      return all.filter(p => {
          const matchName = p.name.toLowerCase().includes(name);
          const matchCat = cat ? p.category === cat : true;
          return matchName && matchCat;
      });
  });

  openModal() {
    this.isModalOpen = true;
    this.isEditing = false;
    this.currentEditId = null;
    this.productForm.reset({
        name: '', price: 0, stock: 10, category: 'Bánh Kem', image: 'https://picsum.photos/200/200'
    });
  }

  closeModal() {
    this.isModalOpen = false;
  }

  editProduct(product: Product) {
    this.isEditing = true;
    this.currentEditId = product.id;
    this.isModalOpen = true;
    this.productForm.patchValue({
        name: product.name,
        price: product.price,
        stock: product.stock,
        category: product.category,
        image: product.image
    });
  }

  saveProduct() {
    if (this.productForm.invalid) return;

    const val = this.productForm.value;
    const productData = {
        name: val.name!,
        price: val.price!,
        stock: val.stock!,
        category: val.category!,
        image: val.image!,
        active: true
    };

    if (this.isEditing && this.currentEditId) {
        this.dataService.updateProduct({ ...productData, id: this.currentEditId });
    } else {
        this.dataService.addProduct(productData);
    }
    this.closeModal();
  }

  deleteProduct(id: string) {
      if(confirm('Bạn có chắc muốn xoá sản phẩm này?')) {
          this.dataService.deleteProduct(id);
      }
  }
}