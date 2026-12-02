import { Product } from './product.model';

/* storefront category item */
export interface StorefrontCategory {
  id: number;
  name: string;
  slug: string;
}

/* category horizontal product row */
export interface CategoryProductSection {
  id: number;
  title: string;
  slug: string;
  products: Product[];
}

/* sale banner announcement */
export interface SaleBanner {
  badge: string;
  title: string;
  subtitle: string;
  cta_text: string;
}

/* complete user home payload */
export interface UserHomeData {
  categories: StorefrontCategory[];
  featured_products: Product[];
  category_sections: CategoryProductSection[];
}

/* product review item */
export interface ProductReviewItem {
  id: number;
  rating: number;
  comment: string;
  created_at: string;
  user?: { id: number; name: string };
}
/* full product detail payload */
export interface ProductDetailData {
  product: Product & { reviews: ProductReviewItem[] };
  average_rating: number;
  reviews_count: number;
}