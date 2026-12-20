import React from "react";
import type { Metadata } from "next";
import { CouponsClient } from "@/components/CouponsClient";

export const metadata: Metadata = {
  title: "Coupons & Offers · STRIDE.",
  description: "Find and apply the best flat or percentage coupon to save more on your bag.",
};

export default function CouponsPage() {
  return <CouponsClient />;
}
