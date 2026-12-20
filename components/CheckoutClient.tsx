"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { FlowProgress } from "@/components/FlowProgress";
import { AddressSection } from "@/components/AddressSection";
import { PaymentMethods, type PaymentDraftState } from "@/components/PaymentMethods";
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  BagIcon,
  ChevronDownIcon,
  CloseIcon,
  LockIcon,
  ShieldCheckIcon,
  SpinnerIcon,
  TruckIcon,
} from "@/components/Icons";
import { useStore } from "@/context/StoreContext";
import {
  ALL_BANKS,
  COD_MAX_ORDER_AMOUNT,
  DELIVERY_SLOTS,
  SAVED_CARDS_MOCK,
  UPI_APPS,
} from "@/data/checkout";
import { PRODUCTS_BY_ID } from "@/data/products";
import { formatINR } from "@/lib/format";
import { STANDARD_DELIVERY_FEE } from "@/lib/pricing";
import {
  detectCardBrand,
  digitsOnly,
  validateCardNumber,
  validateCvv,
  validateExpiry,
  validateHolderName,
  validateUpiId,
} from "@/lib/validation";
import type { OrderItemSnapshot } from "@/types/store";

function generateOrderId(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `STR-${new Date().getFullYear()}-${num}`;
}

export function CheckoutClient() {
  const router = useRouter();
  const {
    cartItems,
    pricing,
    appliedCoupon,
    addresses,
    selectedAddressId,
    lastPaymentMethod,
    isHydrated,
    addAddress,
    selectAddress,
    setLastPaymentMethod,
    saveOrder,
  } = useStore();

  const [selectedSlotId, setSelectedSlotId] = useState(DELIVERY_SLOTS[0].id);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  // Payment draft — initialized cleanly from last used method (never stores card numbers!)
  const [paymentDraft, setPaymentDraft] = useState<PaymentDraftState | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState("");
  const [paymentFailure, setPaymentFailure] = useState<string | null>(null);
  const isSubmittingRef = useRef(false);

  const codAllowed = pricing.amountPayable < COD_MAX_ORDER_AMOUNT;

  // Derive active draft safely once hydrated so last-used method is respected without setState-in-effect
  const activeDraft: PaymentDraftState = useMemo(() => {
    const base: PaymentDraftState = paymentDraft ?? {
      method:
        lastPaymentMethod === "cod" && !codAllowed ? "upi" : lastPaymentMethod,
      upiMode: "app",
      upiAppId: UPI_APPS[0].id,
      upiId: "",
      cardMode: "saved",
      savedCardId: SAVED_CARDS_MOCK[0].id,
      savedCardCvv: "",
      cardNumber: "",
      cardExpiry: "",
      cardCvv: "",
      cardHolder: "",
      bankId: "",
    };

    if (base.method === "cod" && !codAllowed) {
      return { ...base, method: "upi" };
    }
    return base;
  }, [paymentDraft, lastPaymentMethod, codAllowed]);

  const patchDraft = (patch: Partial<PaymentDraftState>) => {
    setPaymentFailure(null);
    setPaymentDraft({ ...activeDraft, ...patch });
    if (patch.method) {
      setLastPaymentMethod(patch.method);
    }
  };

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];
  const selectedSlot =
    DELIVERY_SLOTS.find((s) => s.id === selectedSlotId) ?? DELIVERY_SLOTS[0];

  // Live payment validation status + clear reason when disabled
  const paymentReadiness = useMemo((): { valid: boolean; reason?: string; label: string } => {
    if (!selectedAddress) {
      return { valid: false, reason: "Select a delivery address first.", label: "" };
    }

    switch (activeDraft.method) {
      case "upi": {
        if (activeDraft.upiMode === "app") {
          const app =
            UPI_APPS.find((a) => a.id === activeDraft.upiAppId) ?? UPI_APPS[0];
          return { valid: true, label: `UPI · ${app.name}` };
        }
        const check = validateUpiId(activeDraft.upiId);
        if (!check.valid) {
          return {
            valid: false,
            reason: "Enter a valid UPI ID (e.g. name@okhdfcbank) to continue.",
            label: "",
          };
        }
        return { valid: true, label: `UPI · ${activeDraft.upiId.trim()}` };
      }

      case "card": {
        if (activeDraft.cardMode === "saved") {
          const saved =
            SAVED_CARDS_MOCK.find((c) => c.id === activeDraft.savedCardId) ??
            SAVED_CARDS_MOCK[0];
          if (!validateCvv(activeDraft.savedCardCvv).valid) {
            return {
              valid: false,
              reason: `Enter the 3-digit CVV for card ending in ${saved.last4}.`,
              label: "",
            };
          }
          const brandName =
            saved.brand === "visa"
              ? "Visa"
              : saved.brand === "mastercard"
                ? "Mastercard"
                : "RuPay";
          return { valid: true, label: `${brandName} •••• ${saved.last4}` };
        }

        if (!validateCardNumber(activeDraft.cardNumber).valid) {
          return { valid: false, reason: "Enter a valid 16-digit card number.", label: "" };
        }
        if (!validateExpiry(activeDraft.cardExpiry).valid) {
          return { valid: false, reason: "Enter a valid card expiry (MM/YY).", label: "" };
        }
        if (!validateCvv(activeDraft.cardCvv).valid) {
          return { valid: false, reason: "Enter a valid 3 or 4 digit CVV.", label: "" };
        }
        if (!validateHolderName(activeDraft.cardHolder).valid) {
          return { valid: false, reason: "Enter the cardholder name.", label: "" };
        }
        const brand = detectCardBrand(activeDraft.cardNumber);
        const brandText =
          brand === "visa"
            ? "Visa"
            : brand === "mastercard"
              ? "Mastercard"
              : brand === "rupay"
                ? "RuPay"
                : "Card";
        const last4 = digitsOnly(activeDraft.cardNumber).slice(-4);
        return { valid: true, label: `${brandText} •••• ${last4}` };
      }

      case "netbanking": {
        const bank = ALL_BANKS.find((b) => b.id === activeDraft.bankId);
        if (!bank) {
          return {
            valid: false,
            reason: "Select a bank to continue with Net Banking.",
            label: "",
          };
        }
        return { valid: true, label: `Net Banking · ${bank.name}` };
      }

      case "cod": {
        if (!codAllowed) {
          return {
            valid: false,
            reason: "Cash on delivery is only available for orders under ₹5,000.",
            label: "",
          };
        }
        return { valid: true, label: "Cash on Delivery" };
      }
    }
  }, [activeDraft, codAllowed, selectedAddress]);

  const canPay =
    isHydrated && cartItems.length > 0 && paymentReadiness.valid && !isProcessing;

  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const handlePay = async () => {
    // Synchronous guard prevents rapid double-taps before React re-renders
    if (isSubmittingRef.current || !canPay || !selectedAddress) return;
    isSubmittingRef.current = true;
    setIsProcessing(true);
    setPaymentFailure(null);

    try {
      setProcessingStage("Verifying order details...");
      await wait(550);

      setProcessingStage(
        activeDraft.method === "cod"
          ? "Confirming cash on delivery order..."
          : "Authorising mocked payment..."
      );
      await wait(650);

      // Mock failure path for testing Screen 4/5 retry UX
      if (
        activeDraft.method === "upi" &&
        activeDraft.upiMode === "id" &&
        activeDraft.upiId.trim().toLowerCase() === "fail@upi"
      ) {
        setPaymentFailure(
          "Your bank declined the mocked request for fail@upi. No money was deducted. Try another UPI ID or switch payment method."
        );
        return;
      }

      setProcessingStage("Confirming your order...");
      await wait(450);

      const itemsSnapshot: OrderItemSnapshot[] = cartItems
        .map((item) => {
          const product = PRODUCTS_BY_ID.get(item.productId);
          if (!product) return null;
          const color =
            product.colorways.find((c) => c.id === item.colorwayId) ??
            product.colorways[0];
          return {
            key: item.key,
            productId: product.id,
            name: product.name,
            brand: product.brand,
            image: product.image,
            colorwayName: color.name,
            size: item.size,
            quantity: item.quantity,
            unitPrice: product.price,
            unitMrp: product.mrp,
          };
        })
        .filter((x): x is OrderItemSnapshot => Boolean(x));

      const couponActive =
        appliedCoupon && pricing.subtotal >= appliedCoupon.minOrder
          ? appliedCoupon.code
          : null;

      saveOrder({
        orderId: generateOrderId(),
        placedAtIso: new Date().toISOString(),
        paymentMethodType: activeDraft.method,
        paymentMethodLabel: paymentReadiness.label,
        address: selectedAddress,
        deliverySlot: selectedSlot,
        items: itemsSnapshot,
        breakdown: pricing,
        appliedCouponCode: couponActive,
      });

      router.push("/success");
    } finally {
      isSubmittingRef.current = false;
      setIsProcessing(false);
      setProcessingStage("");
    }
  };

  const payButtonLabel =
    activeDraft.method === "cod"
      ? `Place order · ${formatINR(pricing.amountPayable)}`
      : `Pay ${formatINR(pricing.amountPayable)}`;

  const renderSummaryLines = () => (
    <>
      {/* Compact Item Thumbnails */}
      <ul className="max-h-52 space-y-2.5 overflow-y-auto pr-1">
        {cartItems.map((item) => {
          const product = PRODUCTS_BY_ID.get(item.productId);
          if (!product) return null;
          const color =
            product.colorways.find((c) => c.id === item.colorwayId) ??
            product.colorways[0];
          return (
            <li key={item.key} className="flex items-center gap-3">
              <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg border border-border-subtle bg-stage">
                <Image
                  src={product.image}
                  alt={product.alt}
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-ink">
                  {product.name}
                </p>
                <p className="truncate text-[11px] text-ink-muted">
                  {color.name} · {item.size} · Qty {item.quantity}
                </p>
              </div>
              <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-ink">
                {formatINR(product.price * item.quantity)}
              </span>
            </li>
          );
        })}
      </ul>

      <dl className="mt-4 space-y-2.5 border-y border-border-subtle py-3.5 text-xs sm:text-sm">
        <div className="flex justify-between">
          <dt className="text-ink-secondary">Total MRP</dt>
          <dd className="font-mono font-medium tabular-nums text-ink">
            {formatINR(pricing.totalMrp)}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-secondary">Product discount</dt>
          <dd className="font-mono font-semibold tabular-nums text-savings">
            -{formatINR(pricing.productDiscount)}
          </dd>
        </div>
        {pricing.couponDiscount > 0 && appliedCoupon && (
          <div className="flex justify-between">
            <dt className="text-ink-secondary">
              Coupon ({appliedCoupon.code})
            </dt>
            <dd className="font-mono font-semibold tabular-nums text-savings">
              -{formatINR(pricing.couponDiscount)}
            </dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-ink-secondary">Delivery</dt>
          <dd className="font-mono tabular-nums">
            {pricing.qualifiesForFreeDelivery ? (
              <span className="font-semibold text-savings">
                <span className="mr-1.5 text-[11px] font-normal text-ink-muted line-through">
                  {formatINR(STANDARD_DELIVERY_FEE)}
                </span>
                FREE
              </span>
            ) : (
              <span className="font-medium text-ink">
                {formatINR(pricing.deliveryFee)}
              </span>
            )}
          </dd>
        </div>
      </dl>

      <div className="flex items-baseline justify-between pt-3.5">
        <span className="font-display text-base font-bold text-ink">
          Amount payable
        </span>
        <span className="font-mono text-2xl font-bold tabular-nums text-ink">
          {formatINR(pricing.amountPayable)}
        </span>
      </div>
    </>
  );

  return (
    <>
      <Header />

      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-36 focus:outline-none sm:px-6 sm:pt-7 lg:pb-14">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <FlowProgress activeStep={4} />
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Screen 04 / 05 · Checkout
          </span>
        </div>

        {!isHydrated ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7 xl:col-span-8">
              <div className="skeleton-shimmer h-36 rounded-2xl" />
              <div className="skeleton-shimmer h-28 rounded-2xl" />
              <div className="skeleton-shimmer h-80 rounded-2xl" />
            </div>
            <div className="lg:col-span-5 xl:col-span-4">
              <div className="skeleton-shimmer h-80 rounded-2xl" />
            </div>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="mx-auto max-w-lg rounded-3xl border border-dashed border-border-strong bg-surface p-10 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-stage text-accent">
              <BagIcon className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-bold text-ink">
              Nothing to check out yet
            </h1>
            <p className="mt-2 text-sm text-ink-secondary">
              Add a pair to your bag before heading to payment.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-canvas hover:bg-accent"
            >
              <span>Browse drops</span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div>
            {/* Heading + Trust Notice */}
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <Link
                  href="/bag"
                  className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:text-ink"
                >
                  <ArrowLeftIcon className="h-3.5 w-3.5" />
                  <span>Back to bag</span>
                </Link>
                <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                  Secure checkout
                </h1>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-savings/30 bg-savings-soft px-3.5 py-1.5 text-xs font-semibold text-savings">
                <ShieldCheckIcon className="h-4 w-4" />
                <span>Mocked checkout · Zero real charge</span>
              </div>
            </div>

            {/* Mock Payment Failure Banner (e.g. fail@upi) */}
            {paymentFailure && (
              <div
                role="alert"
                className="mb-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <div>
                    <p className="text-sm font-bold text-ink">
                      Payment could not be completed
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                      {paymentFailure}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handlePay}
                  disabled={!canPay}
                  className="inline-flex h-9 shrink-0 items-center rounded-full bg-accent px-4 text-xs font-semibold text-white hover:bg-accent-dark"
                >
                  Retry payment
                </button>
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
              {/* Left Column: Address, Delivery Slot, Payment Methods */}
              <div className="space-y-5 lg:col-span-7 xl:col-span-8">
                <AddressSection
                  addresses={addresses}
                  selectedAddressId={selectedAddressId}
                  onSelectAddress={selectAddress}
                  onAddAddress={addAddress}
                />

                {/* Delivery Slot Picker */}
                <section
                  aria-labelledby="delivery-slot-heading"
                  className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5"
                >
                  <div className="mb-3.5 flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-stage text-ink">
                      <TruckIcon className="h-4 w-4 text-accent" />
                    </span>
                    <div>
                      <h2
                        id="delivery-slot-heading"
                        className="font-display text-lg font-bold tracking-tight text-ink"
                      >
                        Delivery slot
                      </h2>
                      <p className="text-[11px] text-ink-muted">
                        Choose your preferred window
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label="Select delivery slot">
                    {DELIVERY_SLOTS.map((slot) => {
                      const active = selectedSlotId === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setSelectedSlotId(slot.id)}
                          className={`rounded-xl border p-3 text-left transition-all ${
                            active
                              ? "border-ink bg-canvas shadow-sm"
                              : "border-border-subtle bg-surface hover:border-border-strong"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-ink">
                              {slot.title}
                            </span>
                            {slot.badge && (
                              <span className="rounded-full bg-accent/15 px-1.5 py-0.5 text-[9px] font-semibold text-accent">
                                {slot.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 font-mono text-[11px] text-ink-secondary">
                            {slot.window}
                          </p>
                          <p className="mt-0.5 text-[11px] text-savings">
                            {slot.etaText}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </section>

                <PaymentMethods
                  amountPayable={pricing.amountPayable}
                  draft={activeDraft}
                  onChange={patchDraft}
                  disabled={isProcessing}
                />
              </div>

              {/* Right Column: Sticky Desktop Order Summary + Pay CTA */}
              <aside className="hidden lg:sticky lg:top-[116px] lg:col-span-5 lg:block xl:col-span-4">
                <div className="rounded-2xl border border-border-subtle bg-surface p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-ink">
                      Order summary
                    </h2>
                    <Link
                      href="/bag"
                      className="text-xs font-semibold text-accent hover:underline"
                    >
                      Edit bag
                    </Link>
                  </div>

                  {renderSummaryLines()}

                  <p className="mt-2 text-[11px] text-ink-muted">
                    Delivering to{" "}
                    <span className="font-semibold text-ink">
                      {selectedAddress?.label} ({selectedAddress?.pincode})
                    </span>{" "}
                    · {selectedSlot.title}
                  </p>

                  {/* Primary Pay Button */}
                  <button
                    type="button"
                    onClick={handlePay}
                    disabled={!canPay}
                    className={`mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-all ${
                      canPay
                        ? "bg-ink text-canvas hover:bg-accent active:scale-[0.99]"
                        : "cursor-not-allowed bg-stage text-ink-muted"
                    }`}
                  >
                    {isProcessing ? (
                      <>
                        <SpinnerIcon className="h-4 w-4" />
                        <span>{processingStage || "Processing..."}</span>
                      </>
                    ) : (
                      <>
                        <LockIcon className="h-4 w-4" />
                        <span>{payButtonLabel}</span>
                      </>
                    )}
                  </button>

                  {!paymentReadiness.valid && paymentReadiness.reason && (
                    <p className="mt-2 text-center text-[11px] font-medium text-accent">
                      {paymentReadiness.reason}
                    </p>
                  )}

                  <p className="mt-3 text-center text-[10px] leading-relaxed text-ink-muted">
                    This is a demo store for the Quickeee Engineering Assignment.
                    No real payment gateway is connected.
                  </p>
                </div>
              </aside>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Sticky Bottom Pay Bar + Expandable Summary Drawer */}
      {isHydrated && cartItems.length > 0 && (
        <>
          {mobileSummaryOpen && (
            <div className="fixed inset-0 z-40 flex items-end lg:hidden" role="dialog" aria-modal="true" aria-label="Order summary">
              <div
                onClick={() => setMobileSummaryOpen(false)}
                className="fixed inset-0 bg-ink/50 backdrop-blur-[2px]"
              />
              <div className="animate-sheet-up relative z-10 w-full rounded-t-3xl border-t border-border-subtle bg-surface px-5 pt-4 pb-6 shadow-2xl">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-ink">
                    Order summary ({pricing.itemCount})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setMobileSummaryOpen(false)}
                    aria-label="Close order summary"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle bg-canvas text-ink"
                  >
                    <CloseIcon className="h-4 w-4" />
                  </button>
                </div>
                {renderSummaryLines()}
              </div>
            </div>
          )}

          <div className="fixed inset-x-0 bottom-10 z-30 border-t border-border-subtle bg-surface/95 px-4 py-3 shadow-[0_-8px_24px_rgba(20,20,19,0.08)] backdrop-blur-md lg:hidden">
            {!paymentReadiness.valid && paymentReadiness.reason && (
              <p className="mb-2 truncate text-center text-[11px] font-medium text-accent">
                {paymentReadiness.reason}
              </p>
            )}
            <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setMobileSummaryOpen(true)}
                className="text-left"
              >
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-muted">
                  <span>View summary</span>
                  <ChevronDownIcon className="h-3.5 w-3.5 rotate-180" />
                </span>
                <p className="font-mono text-xl font-bold tabular-nums text-ink">
                  {formatINR(pricing.amountPayable)}
                </p>
              </button>

              <button
                type="button"
                onClick={handlePay}
                disabled={!canPay}
                className={`inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-all ${
                  canPay
                    ? "bg-ink text-canvas hover:bg-accent"
                    : "cursor-not-allowed bg-stage text-ink-muted"
                }`}
              >
                {isProcessing ? (
                  <>
                    <SpinnerIcon className="h-4 w-4" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <LockIcon className="h-3.5 w-3.5" />
                    <span>{payButtonLabel}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </>
      )}

      {/* Calm Full-Screen Processing Shield (blocks double taps completely) */}
      {isProcessing && (
        <div
          role="status"
          aria-live="assertive"
          className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/85 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-sm rounded-3xl border border-border-subtle bg-surface p-8 text-center shadow-2xl">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-stage text-ink">
              <SpinnerIcon className="h-7 w-7 text-accent" />
            </div>
            <h2 className="font-display text-xl font-bold text-ink">
              {processingStage || "Processing payment..."}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              Please don&apos;t refresh or tap back while we complete your mocked order of{" "}
              <strong className="font-mono text-ink">
                {formatINR(pricing.amountPayable)}
              </strong>
              .
            </p>
          </div>
        </div>
      )}
    </>
  );
}
