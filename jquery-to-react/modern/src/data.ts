import type { Product } from "./types";

export const products: Product[] = [
  { id: "p1", name: "Aurora Hoodie",     category: "apparel", price: 79,  stock: 12 },
  { id: "p2", name: "Stratos Sneakers",  category: "apparel", price: 129, stock: 0  },
  { id: "p3", name: "Aether Headphones", category: "audio",   price: 199, stock: 7  },
  { id: "p4", name: "Echo Speaker",      category: "audio",   price: 119, stock: 3  },
  { id: "p5", name: "Lumen Lamp",        category: "home",    price: 99,  stock: 14 },
  { id: "p6", name: "Solace Throw",      category: "home",    price: 69,  stock: 0  },
  { id: "p7", name: "Tide Bottle",       category: "home",    price: 28,  stock: 22 },
  { id: "p8", name: "Glide Keyboard",    category: "audio",   price: 159, stock: 4  },
];

export const SOLD: Record<string, number> = {
  p1: 18, p2: 0, p3: 12, p4: 5, p5: 9, p6: 2, p7: 14, p8: 6,
};
