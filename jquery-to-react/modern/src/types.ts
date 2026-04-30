export type Category = "apparel" | "audio" | "home";
export type Filter = "all" | Category;

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  stock: number;
}

export interface Stats {
  total: number;
  revenue: number;
  topProduct: string;
}
