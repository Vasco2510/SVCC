import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface CartItem {
    barcode: string;
    name: string;
    price: number;
    quantity: number;
    unit: string;
}

interface CartState {
    items: CartItem[];
    total: number;
    addItem: (item: Omit<CartItem, 'quantity'>) => void;
    removeItem: (barcode: string) => void;
    updateQuantity: (barcode: string, quantity: number) => void;
    clearCart: () => void;
}

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            total: 0,
            addItem: (newItem) => {
                const { items } = get();
                const existingItem = items.find((i) => i.barcode === newItem.barcode);

                if (existingItem) {
                    const updatedItems = items.map((i) =>
                        i.barcode === newItem.barcode
                            ? { ...i, quantity: i.quantity + 1 }
                            : i
                    );
                    set({
                        items: updatedItems,
                        total: calculateTotal(updatedItems),
                    });
                } else {
                    const updatedItems = [...items, { ...newItem, quantity: 1 }];
                    set({
                        items: updatedItems,
                        total: calculateTotal(updatedItems),
                    });
                }
            },
            removeItem: (barcode) => {
                const { items } = get();
                const updatedItems = items.filter((i) => i.barcode !== barcode);
                set({
                    items: updatedItems,
                    total: calculateTotal(updatedItems),
                });
            },
            updateQuantity: (barcode, quantity) => {
                const { items } = get();
                if (quantity <= 0) {
                    // Remove item if quantity is 0 or less
                    const updatedItems = items.filter((i) => i.barcode !== barcode);
                    set({
                        items: updatedItems,
                        total: calculateTotal(updatedItems),
                    });
                    return;
                }

                const updatedItems = items.map((i) =>
                    i.barcode === barcode ? { ...i, quantity } : i
                );
                set({
                    items: updatedItems,
                    total: calculateTotal(updatedItems),
                });
            },
            clearCart: () => set({ items: [], total: 0 }),
        }),
        {
            name: 'svcc-cart-storage',
            storage: createJSONStorage(() => localStorage),
        }
    )
);

function calculateTotal(items: CartItem[]): number {
    return items.reduce((acc, item) => acc + item.price * item.quantity, 0);
}
