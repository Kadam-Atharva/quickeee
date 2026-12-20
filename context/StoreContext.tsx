"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { COUPONS_BY_CODE } from "@/data/coupons";
import { PRODUCTS_BY_ID } from "@/data/products";
import { calculatePriceBreakdown } from "@/lib/pricing";
import type {
  CartItem,
  Coupon,
  PriceBreakdown,
  ShoeSize,
  ToastMessage,
} from "@/types/store";

const STORAGE_KEY = "stride_store_v1";

interface PersistedState {
  cartItems: CartItem[];
  wishlistIds: string[];
  appliedCouponCode: string | null;
}

const EMPTY_STATE: PersistedState = {
  cartItems: [],
  wishlistIds: [],
  appliedCouponCode: null,
};

let memoryState: PersistedState = EMPTY_STATE;
let hasLoadedFromStorage = false;
const listeners = new Set<() => void>();

function readStorage(): PersistedState {
  if (typeof window === "undefined") return EMPTY_STATE;
  if (hasLoadedFromStorage) return memoryState;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      memoryState = {
        cartItems: Array.isArray(parsed.cartItems)
          ? parsed.cartItems.filter(
              (item) => PRODUCTS_BY_ID.has(item.productId) && item.quantity > 0
            )
          : [],
        wishlistIds: Array.isArray(parsed.wishlistIds)
          ? parsed.wishlistIds.filter((id) => PRODUCTS_BY_ID.has(id))
          : [],
        appliedCouponCode:
          typeof parsed.appliedCouponCode === "string" &&
          COUPONS_BY_CODE.has(parsed.appliedCouponCode.toUpperCase())
            ? parsed.appliedCouponCode.toUpperCase()
            : null,
      };
    }
  } catch {
    memoryState = EMPTY_STATE;
  } finally {
    hasLoadedFromStorage = true;
  }

  return memoryState;
}

function updateStorage(updater: (prev: PersistedState) => PersistedState) {
  const prev = readStorage();
  const next = updater(prev);
  memoryState = next;
  hasLoadedFromStorage = true;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors (e.g. private browsing quota limits).
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      hasLoadedFromStorage = false;
      listener();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

const subscribeNoop = () => () => {};

interface StoreContextValue {
  cartItems: CartItem[];
  wishlistIds: string[];
  appliedCoupon: Coupon | null;
  pricing: PriceBreakdown;
  isHydrated: boolean;
  bagBumpCount: number;
  toasts: ToastMessage[];
  addToCart: (productId: string, colorwayId: string, size: ShoeSize, quantity?: number) => void;
  updateQuantity: (itemKey: string, delta: number) => void;
  removeFromCart: (itemKey: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  applyCouponCode: (code: string) => { ok: boolean; error?: string };
  removeCoupon: () => void;
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function makeCartKey(productId: string, colorwayId: string, size: ShoeSize): string {
  return `${productId}__${colorwayId}__${size}`;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  // useSyncExternalStore keeps SSR and initial client hydration perfectly in sync
  // while enabling instant localStorage persistence and cross-tab updates.
  const storeState = useSyncExternalStore(subscribe, readStorage, () => EMPTY_STATE);
  const isHydrated = useSyncExternalStore(subscribeNoop, () => true, () => false);

  const [bagBumpCount, setBagBumpCount] = useState(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, "id">) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const entry: ToastMessage = { ...toast, id };
      setToasts((prev) => [...prev.slice(-2), entry]);
      const timer = setTimeout(() => dismissToast(id), 3600);
      toastTimersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  const appliedCoupon = useMemo(() => {
    if (!storeState.appliedCouponCode) return null;
    return COUPONS_BY_CODE.get(storeState.appliedCouponCode) ?? null;
  }, [storeState.appliedCouponCode]);

  const pricing = useMemo(
    () => calculatePriceBreakdown(storeState.cartItems, PRODUCTS_BY_ID, appliedCoupon),
    [storeState.cartItems, appliedCoupon]
  );

  const addToCart = useCallback(
    (productId: string, colorwayId: string, size: ShoeSize, quantity = 1) => {
      const product = PRODUCTS_BY_ID.get(productId);
      if (!product) return;
      const colorway =
        product.colorways.find((c) => c.id === colorwayId) ?? product.colorways[0];
      const key = makeCartKey(productId, colorway.id, size);

      updateStorage((prev) => {
        const existingIndex = prev.cartItems.findIndex((item) => item.key === key);
        if (existingIndex >= 0) {
          const nextItems = [...prev.cartItems];
          const updatedQty = Math.min(10, nextItems[existingIndex].quantity + quantity);
          nextItems[existingIndex] = { ...nextItems[existingIndex], quantity: updatedQty };
          return { ...prev, cartItems: nextItems };
        }
        return {
          ...prev,
          cartItems: [
            ...prev.cartItems,
            {
              key,
              productId,
              colorwayId: colorway.id,
              size,
              quantity: Math.min(10, Math.max(1, quantity)),
              addedAt: Date.now(),
            },
          ],
        };
      });

      setBagBumpCount((count) => count + 1);
      pushToast({
        message: "Added to bag",
        description: `${product.name} · ${colorway.name} · ${size}`,
        actionLabel: "View bag",
        actionHref: "/bag",
        tone: "success",
      });
    },
    [pushToast]
  );

  const updateQuantity = useCallback((itemKey: string, delta: number) => {
    updateStorage((prev) => ({
      ...prev,
      cartItems: prev.cartItems
        .map((item) =>
          item.key === itemKey
            ? { ...item, quantity: Math.min(10, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0),
    }));
  }, []);

  const removeFromCart = useCallback((itemKey: string) => {
    updateStorage((prev) => ({
      ...prev,
      cartItems: prev.cartItems.filter((item) => item.key !== itemKey),
    }));
  }, []);

  const clearCart = useCallback(() => {
    updateStorage((prev) => ({
      ...prev,
      cartItems: [],
      appliedCouponCode: null,
    }));
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = PRODUCTS_BY_ID.get(productId);
      if (!product) return;

      const exists = readStorage().wishlistIds.includes(productId);
      updateStorage((prev) => ({
        ...prev,
        wishlistIds: exists
          ? prev.wishlistIds.filter((id) => id !== productId)
          : [...prev.wishlistIds, productId],
      }));

      pushToast({
        message: exists ? "Removed from wishlist" : "Saved to wishlist",
        description: product.name,
        tone: "default",
      });
    },
    [pushToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => storeState.wishlistIds.includes(productId),
    [storeState.wishlistIds]
  );

  const applyCouponCode = useCallback(
    (rawCode: string): { ok: boolean; error?: string } => {
      const normalized = rawCode.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, error: "Enter a coupon code to apply." };
      }
      const coupon = COUPONS_BY_CODE.get(normalized);
      if (!coupon) {
        return { ok: false, error: `"${normalized}" isn't a valid code. Check spelling and try again.` };
      }
      if (pricing.subtotal < coupon.minOrder) {
        const diff = coupon.minOrder - pricing.subtotal;
        return { ok: false, error: `Add ₹${diff.toLocaleString("en-IN")} more to unlock ${coupon.code}.` };
      }
      updateStorage((prev) => ({ ...prev, appliedCouponCode: coupon.code }));
      return { ok: true };
    },
    [pricing.subtotal]
  );

  const removeCoupon = useCallback(() => {
    updateStorage((prev) => ({ ...prev, appliedCouponCode: null }));
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      cartItems: storeState.cartItems,
      wishlistIds: storeState.wishlistIds,
      appliedCoupon,
      pricing,
      isHydrated,
      bagBumpCount,
      toasts,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      applyCouponCode,
      removeCoupon,
      pushToast,
      dismissToast,
    }),
    [
      storeState.cartItems,
      storeState.wishlistIds,
      appliedCoupon,
      pricing,
      isHydrated,
      bagBumpCount,
      toasts,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      applyCouponCode,
      removeCoupon,
      pushToast,
      dismissToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside a <StoreProvider>");
  }
  return ctx;
}
