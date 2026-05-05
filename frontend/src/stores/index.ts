import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, WishlistItem } from '../types';

interface AuthState {
    userId: number | null;
    setUserId: (userId: number) => void;
    clearUserId: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            userId: null,
            setUserId: (userId: number) => set({ userId }),
            clearUserId: () => set({ userId: null }),
        }),
        {
            name: 'auth-store',
        }
    )
);

interface CartState {
    items: CartItem[];
    addItem: (item: CartItem) => void;
    removeItem: (productId: number) => void;
    updateQuantity: (productId: number, quantity: number) => void;
    clearCart: () => void;
    getTotalPrice: () => number;
    getTotalItems: () => number;
}

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            addItem: (item: CartItem) => {
                set((state) => {
                    const existingItem = state.items.find((i) => i.product_id === item.product_id);
                    if (existingItem) {
                        return {
                            items: state.items.map((i) =>
                                i.product_id === item.product_id
                                    ? { ...i, quantity: i.quantity + item.quantity }
                                    : i
                            ),
                        };
                    }
                    return { items: [...state.items, item] };
                });
            },
            removeItem: (productId: number) => {
                set((state) => ({
                    items: state.items.filter((i) => i.product_id !== productId),
                }));
            },
            updateQuantity: (productId: number, quantity: number) => {
                set((state) => ({
                    items: state.items
                        .map((i) =>
                            i.product_id === productId
                                ? { ...i, quantity: Math.max(1, quantity) }
                                : i
                        )
                        .filter((i) => i.quantity > 0),
                }));
            },
            clearCart: () => set({ items: [] }),
            getTotalPrice: () => {
                return get().items.reduce((total, item) => total + item.price * item.quantity, 0);
            },
            getTotalItems: () => {
                return get().items.reduce((total, item) => total + item.quantity, 0);
            },
        }),
        {
            name: 'cart-store',
        }
    )
);

interface WishlistState {
    items: WishlistItem[];
    addItem: (item: WishlistItem) => void;
    removeItem: (productId: number) => void;
    isInWishlist: (productId: number) => boolean;
    clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
    persist(
        (set, get) => ({
            items: [],
            addItem: (item: WishlistItem) => {
                set((state) => {
                    const exists = state.items.some((i) => i.product_id === item.product_id);
                    if (!exists) {
                        return { items: [...state.items, item] };
                    }
                    return state;
                });
            },
            removeItem: (productId: number) => {
                set((state) => ({
                    items: state.items.filter((i) => i.product_id !== productId),
                }));
            },
            isInWishlist: (productId: number) => {
                return get().items.some((i) => i.product_id === productId);
            },
            clearWishlist: () => set({ items: [] }),
        }),
        {
            name: 'wishlist-store',
        }
    )
);
