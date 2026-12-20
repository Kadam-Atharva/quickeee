import React from "react";
import type { Metadata } from "next";
import { CheckoutClient } from "@/components/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout & Payment · STRIDE.",
  description: "Choose your delivery address, slot, and mocked payment method safely.",
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
