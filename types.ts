
export interface Category {
  id: string;
  name: string;
  created_at: string;
}

export interface Profile {
  id: string;
  username: string | null;
  role: 'admin' | 'user';
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  category_id: string | null;
  created_at: string;
  categories?: {
    name: string;
  };
}

export type ProductInsert = Omit<Product, 'id' | 'created_at' | 'categories'>;
export type CategoryInsert = Omit<Category, 'id' | 'created_at'>;
