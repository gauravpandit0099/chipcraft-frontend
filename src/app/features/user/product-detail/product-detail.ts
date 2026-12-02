import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { UserHomeService } from '../../../core/services/user-home';
import { AuthService } from '../../../core/services/auth';
import { ToasterService } from '../../../core/services/toaster';
import { ProductDetailData } from '../../../core/models/user-home.model';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css'
})
export class ProductDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private homeService = inject(UserHomeService);
  private toaster = inject(ToasterService);
  auth = inject(AuthService);

  storageUrl = environment.apiUrl.replace('/api', '');
  detail = signal<ProductDetailData | null>(null);
  loading = signal(true);
  activeImage = signal<string | null>(null);
  rating = 5;
  comment = '';
  submittingReview = signal(false);
  zoomActive = signal(false);
  zoomOrigin = signal('50% 50%');

  /* load product details by route id */
  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (id) this.loadDetail(id);
    });
  }

  /* fetch product detail and reviews */
  loadDetail(id: number): void {
    try {
      this.loading.set(true);
      this.homeService.getProductDetail(id).subscribe({
        next: (res) => {
          this.detail.set(res.data);
          const img = res.data.product.image;
          this.activeImage.set(img ? `${this.storageUrl}/${img}` : null);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.router.navigate(['/products']);
        }
      });
    } catch {
      this.loading.set(false);
    }
  }

  /* submit rating and review */
  submitReview(): void {
    try {
      const productId = this.detail()?.product.id;
      if (!productId || this.submittingReview()) return;
      if (!this.auth.isAuthenticated()) {
        this.toaster.info('Please sign in to write a review');
        this.router.navigate(['/login']);
        return;
      }
      if (!this.comment.trim()) {
        this.toaster.error('Please write a review comment');
        return;
      }
      this.submittingReview.set(true);
      this.homeService.submitReview(productId, { rating: this.rating, comment: this.comment.trim() }).subscribe({
        next: (res) => {
          this.toaster.success(res.message);
          this.comment = '';
          this.submittingReview.set(false);
          this.loadDetail(productId);
        },
        error: () => this.submittingReview.set(false)
      });
    } catch {
      this.submittingReview.set(false);
    }
  }

  /* quick cart feedback */
  addToCart(name: string): void {
    this.toaster.success(`${name} added to cart`);
  }

  /* quick wishlist feedback */
  addToWishlist(name: string): void {
    this.toaster.info(`${name} saved to wishlist`);
  }

  /* update zoom origin from cursor position */
  onImageMove(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    this.zoomOrigin.set(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
    this.zoomActive.set(true);
  }

  /* reset zoom when cursor leaves */
  onImageLeave(): void {
    this.zoomActive.set(false);
    this.zoomOrigin.set('50% 50%');
  }
}