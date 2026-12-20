import React from "react";
import type { Metadata } from "next";
import { BagClient } from "@/components/BagClient";

export const metadata: Metadata = {
  title: "Your Bag · STRIDE.",
  description: "Review your sneakers, update sizes or quantities, and view your live price breakdown.",
};

export default function BagPage() {
  return <BagClient />;
}
