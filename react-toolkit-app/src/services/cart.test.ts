import {
  addItem,
  clearCart,
  emptyCart,
  removeItem,
  setQuantity,
  totals,
} from "./cart";

const product = { productId: "p1", name: "Hoodie", price: 79 };
const product2 = { productId: "p2", name: "Sneakers", price: 129 };

describe("cart service (integration of pure functions)", () => {
  it("adds new and existing items", () => {
    let s = emptyCart();
    s = addItem(s, product);
    s = addItem(s, product, 2); // existing → +2
    s = addItem(s, product2);
    expect(s.items).toEqual([
      { ...product, quantity: 3 },
      { ...product2, quantity: 1 },
    ]);
  });

  it("rejects non-positive quantities", () => {
    expect(() => addItem(emptyCart(), product, 0)).toThrow();
  });

  it("setQuantity removes item when set to 0 or below", () => {
    let s = addItem(emptyCart(), product, 2);
    s = setQuantity(s, "p1", 0);
    expect(s.items).toHaveLength(0);
  });

  it("removeItem leaves other items untouched", () => {
    let s = addItem(emptyCart(), product);
    s = addItem(s, product2);
    s = removeItem(s, "p1");
    expect(s.items).toEqual([{ ...product2, quantity: 1 }]);
  });

  it("totals: subtotal and itemCount", () => {
    let s = addItem(emptyCart(), product, 2); // 2 × 79 = 158
    s = addItem(s, product2, 1); // + 129
    expect(totals(s)).toEqual({ itemCount: 3, subtotal: 287 });
  });

  it("clearCart returns empty state", () => {
    expect(clearCart()).toEqual(emptyCart());
  });

  it("end-to-end: add → setQty → remove → totals", () => {
    let s = emptyCart();
    s = addItem(s, product, 1);
    s = addItem(s, product2, 1);
    s = setQuantity(s, "p2", 3); // 3 × 129 = 387
    s = removeItem(s, "p1");
    expect(totals(s)).toEqual({ itemCount: 3, subtotal: 387 });
  });
});
