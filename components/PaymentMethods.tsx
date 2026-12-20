"use client";

import React from "react";
import {
  ALL_BANKS,
  COD_MAX_ORDER_AMOUNT,
  POPULAR_BANKS,
  SAVED_CARDS_MOCK,
  UPI_APPS,
} from "@/data/checkout";
import { formatINR } from "@/lib/format";
import {
  detectCardBrand,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  validateCardNumber,
  validateCvv,
  validateExpiry,
  validateHolderName,
  validateUpiId,
} from "@/lib/validation";
import {
  BankIcon,
  CashIcon,
  CheckIcon,
  CreditCardIcon,
  LockIcon,
  SmartphoneIcon,
} from "@/components/Icons";
import type { CardBrand, PaymentMethodType } from "@/types/store";

export interface PaymentDraftState {
  method: PaymentMethodType;
  // UPI
  upiMode: "app" | "id";
  upiAppId: string;
  upiId: string;
  // Card
  cardMode: "saved" | "new";
  savedCardId: string;
  savedCardCvv: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
  cardHolder: string;
  // Net Banking
  bankId: string;
}

interface PaymentMethodsProps {
  amountPayable: number;
  draft: PaymentDraftState;
  onChange: (patch: Partial<PaymentDraftState>) => void;
  disabled?: boolean;
}

function CardBrandBadge({ brand }: { brand: CardBrand }) {
  if (brand === "visa") {
    return (
      <span className="rounded bg-[#1A1F71] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider uppercase text-white">
        VISA
      </span>
    );
  }
  if (brand === "mastercard") {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-[#1F1F1F] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-white">
        <span className="flex -space-x-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#EB001B]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#F79E1B]/90" />
        </span>
        MC
      </span>
    );
  }
  if (brand === "rupay") {
    return (
      <span className="rounded bg-[#097969] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider uppercase text-white">
        RuPay
      </span>
    );
  }
  return null;
}

export function PaymentMethods({
  amountPayable,
  draft,
  onChange,
  disabled = false,
}: PaymentMethodsProps) {
  const codAllowed = amountPayable < COD_MAX_ORDER_AMOUNT;
  const detectedBrand = detectCardBrand(draft.cardNumber);

  const upiValidation =
    draft.upiMode === "id" && draft.upiId.trim().length > 0
      ? validateUpiId(draft.upiId)
      : { valid: true };
  const cardNumberValidation =
    draft.cardNumber.trim().length > 0
      ? validateCardNumber(draft.cardNumber)
      : { valid: true };
  const expiryValidation =
    draft.cardExpiry.trim().length > 0
      ? validateExpiry(draft.cardExpiry)
      : { valid: true };
  const cvvValidation =
    draft.cardCvv.trim().length > 0 ? validateCvv(draft.cardCvv) : { valid: true };
  const savedCvvValidation =
    draft.savedCardCvv.trim().length > 0
      ? validateCvv(draft.savedCardCvv)
      : { valid: true };
  const holderValidation =
    draft.cardHolder.trim().length > 0
      ? validateHolderName(draft.cardHolder)
      : { valid: true };

  const selectMethod = (method: PaymentMethodType) => {
    if (disabled) return;
    if (method === "cod" && !codAllowed) return;
    onChange({ method });
  };

  return (
    <section
      aria-labelledby="payment-methods-heading"
      className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-stage text-ink">
            <LockIcon className="h-4 w-4 text-savings" />
          </span>
          <div>
            <h2
              id="payment-methods-heading"
              className="font-display text-lg font-bold tracking-tight text-ink"
            >
              Payment method
            </h2>
            <p className="text-[11px] text-ink-muted">
              100% mocked gateway · Card details are never saved
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3" role="radiogroup" aria-label="Choose a payment method">
        {/* 1. UPI */}
        <div
          className={`overflow-hidden rounded-2xl border transition-all ${
            draft.method === "upi"
              ? "border-ink bg-canvas shadow-sm"
              : "border-border-subtle bg-surface hover:border-border-strong"
          }`}
        >
          <button
            type="button"
            role="radio"
            aria-checked={draft.method === "upi"}
            disabled={disabled}
            onClick={() => selectMethod("upi")}
            className="flex w-full items-center justify-between gap-3 p-4 text-left"
          >
            <div className="flex items-center gap-3">
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                  draft.method === "upi"
                    ? "border-ink bg-ink"
                    : "border-border-strong bg-white"
                }`}
              >
                {draft.method === "upi" && (
                  <span className="h-2 w-2 rounded-full bg-canvas" />
                )}
              </span>
              <SmartphoneIcon className="h-4 w-4 text-ink" />
              <div>
                <p className="text-sm font-bold text-ink">UPI</p>
                <p className="text-[11px] text-ink-muted">
                  Google Pay, PhonePe, Paytm or UPI ID
                </p>
              </div>
            </div>
            <span className="rounded-full bg-savings-soft px-2 py-0.5 text-[10px] font-semibold text-savings">
              Instant
            </span>
          </button>

          {draft.method === "upi" && (
            <div className="space-y-4 border-t border-border-subtle px-4 pt-4 pb-5">
              {/* Toggle between Quick Apps and UPI ID */}
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-stage/70 p-1">
                <button
                  type="button"
                  aria-pressed={draft.upiMode === "app"}
                  onClick={() => onChange({ upiMode: "app" })}
                  className={`h-9 rounded-lg text-xs font-semibold transition-colors ${
                    draft.upiMode === "app"
                      ? "bg-surface text-ink shadow-sm"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  Pay by UPI App
                </button>
                <button
                  type="button"
                  aria-pressed={draft.upiMode === "id"}
                  onClick={() => onChange({ upiMode: "id" })}
                  className={`h-9 rounded-lg text-xs font-semibold transition-colors ${
                    draft.upiMode === "id"
                      ? "bg-surface text-ink shadow-sm"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  Enter UPI ID
                </button>
              </div>

              {draft.upiMode === "app" ? (
                <div className="grid grid-cols-3 gap-2.5">
                  {UPI_APPS.map((app) => {
                    const selected = draft.upiAppId === app.id;
                    return (
                      <button
                        key={app.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onChange({ upiAppId: app.id })}
                        className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-3 text-center transition-all ${
                          selected
                            ? "border-ink bg-surface shadow-sm"
                            : "border-border-subtle bg-surface/60 hover:border-border-strong"
                        }`}
                      >
                        <span
                          className="flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-bold text-white"
                          style={{ backgroundColor: app.accent }}
                        >
                          {app.short}
                        </span>
                        <span className="text-[11px] font-semibold text-ink">
                          {app.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="upi-id-input"
                    className="mb-1.5 block text-xs font-semibold text-ink-secondary"
                  >
                    UPI ID
                  </label>
                  <input
                    id="upi-id-input"
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    value={draft.upiId}
                    onChange={(e) => onChange({ upiId: e.target.value })}
                    placeholder="atharva@okhdfcbank"
                    aria-invalid={!upiValidation.valid}
                    aria-describedby="upi-help"
                    className={`h-11 w-full rounded-xl border bg-surface px-3.5 font-mono text-sm text-ink placeholder:font-sans placeholder:text-ink-muted focus:outline-none ${
                      !upiValidation.valid
                        ? "border-accent"
                        : "border-border-subtle focus:border-ink"
                    }`}
                  />
                  {!upiValidation.valid ? (
                    <p
                      id="upi-help"
                      role="alert"
                      className="mt-1.5 text-xs font-semibold text-accent"
                    >
                      {upiValidation.error}
                    </p>
                  ) : (
                    <p id="upi-help" className="mt-1.5 text-[11px] text-ink-muted">
                      Tip: Enter <code className="font-mono font-semibold text-ink">fail@upi</code> to test the mocked payment failure &amp; retry path.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 2. Card (Saved masked + New card with brand detection) */}
        <div
          className={`overflow-hidden rounded-2xl border transition-all ${
            draft.method === "card"
              ? "border-ink bg-canvas shadow-sm"
              : "border-border-subtle bg-surface hover:border-border-strong"
          }`}
        >
          <button
            type="button"
            role="radio"
            aria-checked={draft.method === "card"}
            disabled={disabled}
            onClick={() => selectMethod("card")}
            className="flex w-full items-center justify-between gap-3 p-4 text-left"
          >
            <div className="flex items-center gap-3">
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                  draft.method === "card"
                    ? "border-ink bg-ink"
                    : "border-border-strong bg-white"
                }`}
              >
                {draft.method === "card" && (
                  <span className="h-2 w-2 rounded-full bg-canvas" />
                )}
              </span>
              <CreditCardIcon className="h-4 w-4 text-ink" />
              <div>
                <p className="text-sm font-bold text-ink">Credit / Debit Card</p>
                <p className="text-[11px] text-ink-muted">
                  Visa, Mastercard &amp; RuPay supported
                </p>
              </div>
            </div>
            <div className="hidden items-center gap-1 sm:flex">
              <CardBrandBadge brand="visa" />
              <CardBrandBadge brand="rupay" />
            </div>
          </button>

          {draft.method === "card" && (
            <div className="space-y-4 border-t border-border-subtle px-4 pt-4 pb-5">
              {/* Saved Cards vs New Card */}
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-stage/70 p-1">
                <button
                  type="button"
                  aria-pressed={draft.cardMode === "saved"}
                  onClick={() => onChange({ cardMode: "saved" })}
                  className={`h-9 rounded-lg text-xs font-semibold transition-colors ${
                    draft.cardMode === "saved"
                      ? "bg-surface text-ink shadow-sm"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  Saved cards (masked)
                </button>
                <button
                  type="button"
                  aria-pressed={draft.cardMode === "new"}
                  onClick={() => onChange({ cardMode: "new" })}
                  className={`h-9 rounded-lg text-xs font-semibold transition-colors ${
                    draft.cardMode === "new"
                      ? "bg-surface text-ink shadow-sm"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  New card
                </button>
              </div>

              {draft.cardMode === "saved" ? (
                <div className="space-y-2.5">
                  {SAVED_CARDS_MOCK.map((card) => {
                    const selected = draft.savedCardId === card.id;
                    return (
                      <div
                        key={card.id}
                        className={`rounded-xl border p-3.5 transition-all ${
                          selected
                            ? "border-ink bg-surface shadow-sm"
                            : "border-border-subtle bg-surface/60"
                        }`}
                      >
                        <button
                          type="button"
                          aria-pressed={selected}
                          onClick={() =>
                            onChange({ savedCardId: card.id, savedCardCvv: "" })
                          }
                          className="flex w-full items-center justify-between gap-2 text-left"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <CardBrandBadge brand={card.brand} />
                              <span className="text-xs font-bold text-ink">
                                {card.bankName}
                              </span>
                            </div>
                            <p className="mt-1 font-mono text-xs text-ink-secondary">
                              •••• •••• •••• {card.last4} · Exp {card.expiry}
                            </p>
                          </div>
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              selected
                                ? "border-ink bg-ink text-canvas"
                                : "border-border-strong bg-white"
                            }`}
                          >
                            {selected && <CheckIcon className="h-3 w-3" />}
                          </span>
                        </button>

                        {selected && (
                          <div className="mt-3 flex items-center gap-3 border-t border-border-subtle pt-3">
                            <label
                              htmlFor={`saved-cvv-${card.id}`}
                              className="text-xs font-semibold text-ink-secondary"
                            >
                              Enter CVV
                            </label>
                            <input
                              id={`saved-cvv-${card.id}`}
                              type="password"
                              inputMode="numeric"
                              maxLength={4}
                              autoComplete="off"
                              value={draft.savedCardCvv}
                              onChange={(e) =>
                                onChange({ savedCardCvv: digitsOnly(e.target.value) })
                              }
                              placeholder="•••"
                              className={`h-10 w-24 rounded-xl border bg-canvas px-3 text-center font-mono text-sm tracking-widest text-ink focus:outline-none ${
                                !savedCvvValidation.valid
                                  ? "border-accent"
                                  : "border-border-subtle focus:border-ink"
                              }`}
                            />
                            <span className="text-[11px] text-ink-muted">
                              Any 3 digits for demo
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="card-number-input"
                      className="mb-1 flex items-center justify-between text-xs font-semibold text-ink-secondary"
                    >
                      <span>Card number</span>
                      {detectedBrand !== "unknown" && (
                        <CardBrandBadge brand={detectedBrand} />
                      )}
                    </label>
                    <input
                      id="card-number-input"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={19}
                      value={draft.cardNumber}
                      onChange={(e) =>
                        onChange({ cardNumber: formatCardNumber(e.target.value) })
                      }
                      placeholder="4242 4242 4242 4242"
                      aria-invalid={!cardNumberValidation.valid}
                      className={`h-11 w-full rounded-xl border bg-surface px-3.5 font-mono text-sm tracking-wider text-ink placeholder:text-ink-muted focus:outline-none ${
                        !cardNumberValidation.valid
                          ? "border-accent"
                          : "border-border-subtle focus:border-ink"
                      }`}
                    />
                    {!cardNumberValidation.valid && (
                      <p role="alert" className="mt-1 text-[11px] font-semibold text-accent">
                        {cardNumberValidation.error}
                      </p>
                    )}
                    <p className="mt-1 text-[10px] text-ink-muted">
                      Prefix detects network: <span className="font-mono">4…</span> Visa · <span className="font-mono">51–55…</span> Mastercard · <span className="font-mono">60/65/81…</span> RuPay
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="card-expiry-input"
                        className="mb-1 block text-xs font-semibold text-ink-secondary"
                      >
                        Expiry (MM/YY)
                      </label>
                      <input
                        id="card-expiry-input"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        maxLength={5}
                        value={draft.cardExpiry}
                        onChange={(e) =>
                          onChange({ cardExpiry: formatExpiry(e.target.value) })
                        }
                        placeholder="08/29"
                        aria-invalid={!expiryValidation.valid}
                        className={`h-11 w-full rounded-xl border bg-surface px-3.5 font-mono text-sm text-ink focus:outline-none ${
                          !expiryValidation.valid
                            ? "border-accent"
                            : "border-border-subtle focus:border-ink"
                        }`}
                      />
                      {!expiryValidation.valid && (
                        <p role="alert" className="mt-1 text-[11px] font-semibold text-accent">
                          {expiryValidation.error}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="card-cvv-input"
                        className="mb-1 block text-xs font-semibold text-ink-secondary"
                      >
                        CVV
                      </label>
                      <input
                        id="card-cvv-input"
                        type="password"
                        inputMode="numeric"
                        autoComplete="off"
                        maxLength={4}
                        value={draft.cardCvv}
                        onChange={(e) =>
                          onChange({ cardCvv: digitsOnly(e.target.value) })
                        }
                        placeholder="•••"
                        aria-invalid={!cvvValidation.valid}
                        className={`h-11 w-full rounded-xl border bg-surface px-3.5 font-mono text-sm tracking-widest text-ink focus:outline-none ${
                          !cvvValidation.valid
                            ? "border-accent"
                            : "border-border-subtle focus:border-ink"
                        }`}
                      />
                      {!cvvValidation.valid && (
                        <p role="alert" className="mt-1 text-[11px] font-semibold text-accent">
                          {cvvValidation.error}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="card-holder-input"
                      className="mb-1 block text-xs font-semibold text-ink-secondary"
                    >
                      Name on card
                    </label>
                    <input
                      id="card-holder-input"
                      type="text"
                      autoComplete="off"
                      value={draft.cardHolder}
                      onChange={(e) => onChange({ cardHolder: e.target.value })}
                      placeholder="Atharva Kadam"
                      aria-invalid={!holderValidation.valid}
                      className={`h-11 w-full rounded-xl border bg-surface px-3.5 text-sm text-ink focus:outline-none ${
                        !holderValidation.valid
                          ? "border-accent"
                          : "border-border-subtle focus:border-ink"
                      }`}
                    />
                    {!holderValidation.valid && (
                      <p role="alert" className="mt-1 text-[11px] font-semibold text-accent">
                        {holderValidation.error}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3. Net Banking */}
        <div
          className={`overflow-hidden rounded-2xl border transition-all ${
            draft.method === "netbanking"
              ? "border-ink bg-canvas shadow-sm"
              : "border-border-subtle bg-surface hover:border-border-strong"
          }`}
        >
          <button
            type="button"
            role="radio"
            aria-checked={draft.method === "netbanking"}
            disabled={disabled}
            onClick={() => selectMethod("netbanking")}
            className="flex w-full items-center justify-between gap-3 p-4 text-left"
          >
            <div className="flex items-center gap-3">
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                  draft.method === "netbanking"
                    ? "border-ink bg-ink"
                    : "border-border-strong bg-white"
                }`}
              >
                {draft.method === "netbanking" && (
                  <span className="h-2 w-2 rounded-full bg-canvas" />
                )}
              </span>
              <BankIcon className="h-4 w-4 text-ink" />
              <div>
                <p className="text-sm font-bold text-ink">Net Banking</p>
                <p className="text-[11px] text-ink-muted">
                  All major Indian banks supported
                </p>
              </div>
            </div>
          </button>

          {draft.method === "netbanking" && (
            <div className="space-y-4 border-t border-border-subtle px-4 pt-4 pb-5">
              <div>
                <p className="mb-2 text-xs font-semibold text-ink-secondary">
                  Popular banks
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {POPULAR_BANKS.map((bank) => {
                    const selected = draft.bankId === bank.id;
                    return (
                      <button
                        key={bank.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onChange({ bankId: bank.id })}
                        className={`flex h-11 items-center gap-2 rounded-xl border px-3 text-left text-xs font-semibold transition-all ${
                          selected
                            ? "border-ink bg-ink text-canvas shadow-sm"
                            : "border-border-subtle bg-surface text-ink hover:border-border-strong"
                        }`}
                      >
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                            selected
                              ? "bg-white/20 text-white"
                              : "bg-stage text-ink-secondary"
                          }`}
                        >
                          {bank.code}
                        </span>
                        <span className="truncate">{bank.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="all-banks-select"
                  className="mb-1.5 block text-xs font-semibold text-ink-secondary"
                >
                  Or choose from all banks ({ALL_BANKS.length})
                </label>
                <select
                  id="all-banks-select"
                  value={draft.bankId}
                  onChange={(e) => onChange({ bankId: e.target.value })}
                  className="h-11 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm font-medium text-ink focus:border-ink focus:outline-none"
                >
                  <option value="">Select your bank...</option>
                  {ALL_BANKS.map((bank) => (
                    <option key={bank.id} value={bank.id}>
                      {bank.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* 4. Cash on Delivery (only under ₹5,000) */}
        <div
          className={`overflow-hidden rounded-2xl border transition-all ${
            !codAllowed
              ? "border-border-subtle bg-stage/45 opacity-80"
              : draft.method === "cod"
                ? "border-ink bg-canvas shadow-sm"
                : "border-border-subtle bg-surface hover:border-border-strong"
          }`}
        >
          <button
            type="button"
            role="radio"
            aria-checked={draft.method === "cod"}
            aria-disabled={!codAllowed}
            disabled={disabled || !codAllowed}
            onClick={() => selectMethod("cod")}
            className={`flex w-full items-center justify-between gap-3 p-4 text-left ${
              !codAllowed ? "cursor-not-allowed" : ""
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                  draft.method === "cod"
                    ? "border-ink bg-ink"
                    : "border-border-strong bg-white"
                }`}
              >
                {draft.method === "cod" && (
                  <span className="h-2 w-2 rounded-full bg-canvas" />
                )}
              </span>
              <CashIcon className={`h-4 w-4 ${codAllowed ? "text-ink" : "text-ink-muted"}`} />
              <div>
                <p className={`text-sm font-bold ${codAllowed ? "text-ink" : "text-ink-muted"}`}>
                  Cash on Delivery
                </p>
                <p className="text-[11px] text-ink-muted">
                  {codAllowed
                    ? "Pay by cash or UPI when your drop arrives"
                    : `Only available for orders under ${formatINR(COD_MAX_ORDER_AMOUNT)} (your total is ${formatINR(amountPayable)})`}
                </p>
              </div>
            </div>
            {!codAllowed && (
              <span className="shrink-0 rounded-full border border-border-subtle bg-surface px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
                Under ₹5,000
              </span>
            )}
          </button>

          {draft.method === "cod" && codAllowed && (
            <div className="border-t border-border-subtle px-4 py-3 text-xs leading-relaxed text-ink-secondary">
              Please keep exact change or a UPI app handy at delivery. Orders under{" "}
              <strong className="font-mono text-ink">₹5,000</strong> qualify for Cash on Delivery.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
