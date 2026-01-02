
import { Component, inject } from '@angular/core';
import { RouterModule, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule, NgOptimizedImage } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterModule, RouterLink, RouterLinkActive, CommonModule, NgOptimizedImage],
  templateUrl: './app.component.html',
  styles: [`
    .nav-link.active {
      background-color: #ffe4e6; /* rose-100 */
      color: #be123c; /* rose-700 */
      font-weight: 600;
    }
  `]
})
export class AppComponent {
  isMobileMenuOpen = false;

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }
}
