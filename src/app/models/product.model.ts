export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
}

export interface PageResponse<T> {
  content: T[];
  pageable: PageableResponse;
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  sort: SortResponse;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface PageableResponse {
  pageNumber: number;
  pageSize: number;
  sort: SortResponse;
  offset: number;
  paged: boolean;
  unpaged: boolean;
}

export interface SortResponse {
  sorted: boolean;
  unsorted: boolean;
  empty: boolean;
}

export interface ProductCategory {
  id: number;
  name: string;
  description: string | null;
  parentId: number | null;
  children: ProductCategory[];
}

export interface ProductImage {
  id: number;
  url: string;
  primary: boolean;
}

export interface ProductVariant {
  id: number;
  attribute: string | null;
  value: string | null;
  additionalStock: number;
  priceDelta: number;
}

export interface Product {
  id: number;
  sellerId: number;
  sellerName: string;
  name: string;
  description: string | null;
  price: number;
  promoPrice: number | null;
  stock: number;
  active: boolean;
  categories: ProductCategory[];
  images: ProductImage[];
  variants: ProductVariant[];
  averageRating: number;
  totalSales: number;
}

export interface ProductQueryParams {
  category?: number;
  minPrice?: number;
  maxPrice?: number;
  sellerId?: number;
  hasPromo?: boolean;
  searchQuery?: string;
  page?: number;
  size?: number;
  sort?: string;
}