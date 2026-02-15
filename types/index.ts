export interface User {
  id: number;
  email: string;
  name: string;
  phone?: string;
  role: 'user' | 'admin';
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description?: string;
  price: number;
  old_price?: number;
  category_id?: number;
  brand?: string;
  images?: string;
  stock: number;
  is_new: boolean;
  is_sale: boolean;
  created_at: string;
}

export interface Order {
  id: number;
  user_id?: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total_amount: number;
  payment_method: string;
  payment_status: 'pending' | 'paid' | 'failed';
  delivery_address: string;
  delivery_city: string;
  delivery_postal_code: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  notes?: string;
  created_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  price: number;
  product?: Product;
}

export interface CartItem {
  product: Product;
  quantity: number;
}


