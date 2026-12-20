"use client";

import React, { useEffect, useState } from "react";
import { INDIAN_STATES } from "@/data/checkout";
import { digitsOnly, validateAddressFields } from "@/lib/validation";
import { CheckIcon, CloseIcon, MapPinIcon, PlusIcon } from "@/components/Icons";
import type { DeliveryAddress } from "@/types/store";

interface AddressSectionProps {
  addresses: DeliveryAddress[];
  selectedAddressId: string;
  onSelectAddress: (id: string) => void;
  onAddAddress: (address: Omit<DeliveryAddress, "id">) => void;
}

export function AddressSection({
  addresses,
  selectedAddressId,
  onSelectAddress,
  onAddAddress,
}: AddressSectionProps) {
  const [mode, setMode] = useState<"view" | "change" | "add">("view");
  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];

  const [form, setForm] = useState({
    label: "Home" as DeliveryAddress["label"],
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "Maharashtra",
    pincode: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (mode === "view") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMode("view");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode]);

  const handleFieldChange = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateAddressFields(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onAddAddress({
      label: form.label,
      fullName: form.fullName.trim(),
      phone: digitsOnly(form.phone),
      line1: form.line1.trim(),
      line2: form.line2.trim() || undefined,
      city: form.city.trim(),
      state: form.state,
      pincode: digitsOnly(form.pincode),
    });

    setForm({
      label: "Home",
      fullName: "",
      phone: "",
      line1: "",
      line2: "",
      city: "",
      state: "Maharashtra",
      pincode: "",
    });
    setErrors({});
    setMode("view");
  };

  return (
    <section
      aria-labelledby="delivery-address-heading"
      className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-stage text-ink">
            <MapPinIcon className="h-4 w-4 text-accent" />
          </span>
          <div>
            <h2
              id="delivery-address-heading"
              className="font-display text-lg font-bold tracking-tight text-ink"
            >
              Delivery address
            </h2>
            <p className="text-[11px] text-ink-muted">
              Mocked address book · Safe for demo
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {mode === "view" ? (
            <>
              <button
                type="button"
                onClick={() => setMode("change")}
                className="inline-flex h-9 items-center rounded-full border border-border-subtle bg-canvas px-3.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
              >
                Change
              </button>
              <button
                type="button"
                onClick={() => setMode("add")}
                className="inline-flex h-9 items-center gap-1 rounded-full bg-ink px-3.5 text-xs font-semibold text-canvas transition-colors hover:bg-accent"
              >
                <PlusIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Add new</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setMode("view")}
              className="inline-flex h-9 items-center gap-1 rounded-full border border-border-subtle bg-canvas px-3 text-xs font-semibold text-ink-secondary transition-colors hover:border-ink hover:text-ink"
            >
              <CloseIcon className="h-3.5 w-3.5" />
              <span>Close</span>
            </button>
          )}
        </div>
      </div>

      {/* Default Compact Selected Address */}
      {mode === "view" && selectedAddress && (
        <div className="mt-4 rounded-xl border border-border-subtle bg-canvas p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-ink">
              {selectedAddress.fullName}
            </span>
            <span className="rounded-full bg-ink px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-canvas">
              {selectedAddress.label}
            </span>
            <span className="font-mono text-xs text-ink-muted">
              +91 {selectedAddress.phone}
            </span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
            {selectedAddress.line1}
            {selectedAddress.line2 ? `, ${selectedAddress.line2}` : ""},{" "}
            {selectedAddress.city}, {selectedAddress.state} –{" "}
            <span className="font-mono font-semibold text-ink">
              {selectedAddress.pincode}
            </span>
          </p>
        </div>
      )}

      {/* Saved Address Selector */}
      {mode === "change" && (
        <div className="mt-4 space-y-2.5" role="radiogroup" aria-label="Select saved delivery address">
          {addresses.map((address) => {
            const isSelected = address.id === selectedAddressId;
            return (
              <button
                key={address.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => {
                  onSelectAddress(address.id);
                  setMode("view");
                }}
                className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-all ${
                  isSelected
                    ? "border-ink bg-canvas shadow-sm"
                    : "border-border-subtle bg-surface hover:border-border-strong"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-ink">
                      {address.fullName}
                    </span>
                    <span className="rounded-full bg-stage px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-ink-secondary">
                      {address.label}
                    </span>
                    <span className="font-mono text-[11px] text-ink-muted">
                      +91 {address.phone}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                    {address.line1}
                    {address.line2 ? `, ${address.line2}` : ""}, {address.city},{" "}
                    {address.state} – {address.pincode}
                  </p>
                </div>

                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    isSelected
                      ? "border-ink bg-ink text-canvas"
                      : "border-border-strong bg-white"
                  }`}
                >
                  {isSelected && <CheckIcon className="h-3 w-3" />}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMode("add")}
            className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-border-strong bg-canvas text-xs font-semibold text-ink transition-colors hover:border-ink"
          >
            <PlusIcon className="h-4 w-4" />
            <span>Add a new address</span>
          </button>
        </div>
      )}

      {/* Add New Address Form (Mocked) */}
      {mode === "add" && (
        <form onSubmit={handleSaveNew} noValidate className="mt-4 space-y-3.5 rounded-xl border border-border-subtle bg-canvas p-4">
          <div className="flex flex-wrap items-center gap-2">
            {(["Home", "Work", "Other"] as const).map((lbl) => (
              <button
                key={lbl}
                type="button"
                aria-pressed={form.label === lbl}
                onClick={() => handleFieldChange("label", lbl)}
                className={`h-8 rounded-full border px-3 text-xs font-semibold transition-colors ${
                  form.label === lbl
                    ? "border-ink bg-ink text-canvas"
                    : "border-border-subtle bg-surface text-ink-secondary hover:border-border-strong"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="addr-name" className="mb-1 block text-xs font-semibold text-ink-secondary">
                Full name *
              </label>
              <input
                id="addr-name"
                type="text"
                autoComplete="name"
                value={form.fullName}
                onChange={(e) => handleFieldChange("fullName", e.target.value)}
                placeholder="e.g. Rohan Sharma"
                className={`h-11 w-full rounded-xl border bg-surface px-3.5 text-sm text-ink focus:outline-none ${
                  errors.fullName ? "border-accent" : "border-border-subtle focus:border-ink"
                }`}
              />
              {errors.fullName && (
                <p role="alert" className="mt-1 text-[11px] font-semibold text-accent">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="addr-phone" className="mb-1 block text-xs font-semibold text-ink-secondary">
                Mobile number *
              </label>
              <input
                id="addr-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                autoComplete="tel-national"
                value={form.phone}
                onChange={(e) => handleFieldChange("phone", digitsOnly(e.target.value))}
                placeholder="10-digit number"
                className={`h-11 w-full rounded-xl border bg-surface px-3.5 font-mono text-sm text-ink focus:outline-none ${
                  errors.phone ? "border-accent" : "border-border-subtle focus:border-ink"
                }`}
              />
              {errors.phone && (
                <p role="alert" className="mt-1 text-[11px] font-semibold text-accent">
                  {errors.phone}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="addr-line1" className="mb-1 block text-xs font-semibold text-ink-secondary">
              Flat / House no., Building, Street *
            </label>
            <input
              id="addr-line1"
              type="text"
              autoComplete="address-line1"
              value={form.line1}
              onChange={(e) => handleFieldChange("line1", e.target.value)}
              placeholder="e.g. 204, Maple Heights, MG Road"
              className={`h-11 w-full rounded-xl border bg-surface px-3.5 text-sm text-ink focus:outline-none ${
                errors.line1 ? "border-accent" : "border-border-subtle focus:border-ink"
              }`}
            />
            {errors.line1 && (
              <p role="alert" className="mt-1 text-[11px] font-semibold text-accent">
                {errors.line1}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="addr-line2" className="mb-1 block text-xs font-semibold text-ink-secondary">
              Landmark (optional)
            </label>
            <input
              id="addr-line2"
              type="text"
              autoComplete="address-line2"
              value={form.line2}
              onChange={(e) => handleFieldChange("line2", e.target.value)}
              placeholder="Near metro station or cafe"
              className="h-11 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="addr-city" className="mb-1 block text-xs font-semibold text-ink-secondary">
                City *
              </label>
              <input
                id="addr-city"
                type="text"
                autoComplete="address-level2"
                value={form.city}
                onChange={(e) => handleFieldChange("city", e.target.value)}
                placeholder="Pune"
                className={`h-11 w-full rounded-xl border bg-surface px-3.5 text-sm text-ink focus:outline-none ${
                  errors.city ? "border-accent" : "border-border-subtle focus:border-ink"
                }`}
              />
              {errors.city && (
                <p role="alert" className="mt-1 text-[11px] font-semibold text-accent">
                  {errors.city}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="addr-state" className="mb-1 block text-xs font-semibold text-ink-secondary">
                State *
              </label>
              <select
                id="addr-state"
                value={form.state}
                onChange={(e) => handleFieldChange("state", e.target.value)}
                className="h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-ink focus:outline-none"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="addr-pin" className="mb-1 block text-xs font-semibold text-ink-secondary">
                Pincode *
              </label>
              <input
                id="addr-pin"
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoComplete="postal-code"
                value={form.pincode}
                onChange={(e) => handleFieldChange("pincode", digitsOnly(e.target.value))}
                placeholder="411045"
                className={`h-11 w-full rounded-xl border bg-surface px-3.5 font-mono text-sm text-ink focus:outline-none ${
                  errors.pincode ? "border-accent" : "border-border-subtle focus:border-ink"
                }`}
              />
              {errors.pincode && (
                <p role="alert" className="mt-1 text-[11px] font-semibold text-accent">
                  {errors.pincode}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-ink px-5 text-xs font-semibold text-canvas transition-colors hover:bg-accent"
            >
              Save &amp; deliver here
            </button>
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setMode("view");
              }}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-border-subtle bg-surface px-4 text-xs font-semibold text-ink-secondary hover:border-ink hover:text-ink"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
