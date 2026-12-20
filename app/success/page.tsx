import React from "react";
import type { Metadata } from "next";
import { SuccessClient } from "@/components/SuccessClient";

export const metadata: Metadata = {
  title: "Order Confirmed · STRIDE.",
  description: "Your mocked order receipt, estimated delivery date, and shareable summary.",
};

export default function SuccessPage() {
  return <SuccessClient />;
}
