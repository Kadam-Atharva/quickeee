import type { DeliveryAddress, DeliverySlot, SavedCardMock } from "@/types/store";

export const COD_MAX_ORDER_AMOUNT = 5000;

export const INITIAL_ADDRESSES: DeliveryAddress[] = [
  {
    id: "addr-home",
    label: "Home",
    fullName: "Atharva Kadam",
    phone: "9876543210",
    line1: "402, Courtyard Residency, Baner Road",
    line2: "Near Balewadi High Street",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411045",
  },
  {
    id: "addr-work",
    label: "Work",
    fullName: "Atharva Kadam",
    phone: "9876543210",
    line1: "Floor 5, Tech Park Annex, Kharadi",
    line2: "Opposite EON Free Zone",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411014",
  },
];

export const DELIVERY_SLOTS: DeliverySlot[] = [
  {
    id: "slot-standard",
    title: "Standard Express",
    window: "9:00 AM – 8:00 PM",
    etaText: "Arrives in 2–3 days",
    badge: "Fastest",
  },
  {
    id: "slot-morning",
    title: "Morning Slot",
    window: "8:00 AM – 12:00 PM",
    etaText: "Arrives in 3 days",
  },
  {
    id: "slot-evening",
    title: "Evening Slot",
    window: "5:00 PM – 9:00 PM",
    etaText: "Arrives in 3 days",
  },
];

export const UPI_APPS = [
  { id: "gpay", name: "Google Pay", short: "GPay", accent: "#1A73E8" },
  { id: "phonepe", name: "PhonePe", short: "Pe", accent: "#5F259F" },
  { id: "paytm", name: "Paytm", short: "Paytm", accent: "#00BAF2" },
] as const;

export const SAVED_CARDS_MOCK: SavedCardMock[] = [
  {
    id: "card-hdfc",
    bankName: "HDFC Bank Debit",
    brand: "visa",
    last4: "4242",
    expiry: "09/28",
    holderName: "Atharva Kadam",
  },
  {
    id: "card-icici",
    bankName: "ICICI Credit",
    brand: "mastercard",
    last4: "8819",
    expiry: "04/29",
    holderName: "Atharva Kadam",
  },
];

export const POPULAR_BANKS = [
  { id: "hdfc", name: "HDFC Bank", code: "HDFC" },
  { id: "icici", name: "ICICI Bank", code: "ICICI" },
  { id: "sbi", name: "State Bank of India", code: "SBI" },
  { id: "axis", name: "Axis Bank", code: "AXIS" },
  { id: "kotak", name: "Kotak Mahindra", code: "KOTAK" },
  { id: "pnb", name: "Punjab National Bank", code: "PNB" },
] as const;

export const ALL_BANKS = [
  ...POPULAR_BANKS,
  { id: "bob", name: "Bank of Baroda", code: "BOB" },
  { id: "canara", name: "Canara Bank", code: "CANARA" },
  { id: "indusind", name: "IndusInd Bank", code: "INDUS" },
  { id: "idfc", name: "IDFC FIRST Bank", code: "IDFC" },
  { id: "yes", name: "Yes Bank", code: "YES" },
  { id: "federal", name: "Federal Bank", code: "FED" },
  { id: "union", name: "Union Bank of India", code: "UNION" },
  { id: "indian", name: "Indian Bank", code: "INDIAN" },
  { id: "sc", name: "Standard Chartered", code: "SC" },
  { id: "hsbc", name: "HSBC India", code: "HSBC" },
] as const;

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "West Bengal",
] as const;
