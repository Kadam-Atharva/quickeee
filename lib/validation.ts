import type { CardBrand } from "@/types/store";

const UPI_REGEX = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;

export function validateUpiId(raw: string): { valid: boolean; error?: string } {
  const value = raw.trim();
  if (!value) {
    return { valid: false, error: "Enter a UPI ID (e.g. name@okhdfcbank)." };
  }
  if (!value.includes("@")) {
    return { valid: false, error: "Include '@' and your bank handle (e.g. name@upi)." };
  }
  if (!UPI_REGEX.test(value)) {
    return {
      valid: false,
      error: "That UPI ID looks invalid. Use letters, numbers, dots, or hyphens before @handle.",
    };
  }
  return { valid: true };
}

export function digitsOnly(raw: string): string {
  return raw.replace(/\D/g, "");
}

/** Formats raw card digits into clean groups of four (max 16 digits). */
export function formatCardNumber(raw: string): string {
  const digits = digitsOnly(raw).slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

/** Detects Visa, Mastercard, or RuPay from Indian/global BIN prefixes. */
export function detectCardBrand(raw: string): CardBrand {
  const digits = digitsOnly(raw);
  if (!digits) return "unknown";

  // RuPay prefixes (checked before generic 6/5 prefixes where overlapping)
  if (/^(508|60|65|81|82|353|356)/.test(digits)) {
    return "rupay";
  }

  // Visa starts with 4
  if (/^4/.test(digits)) {
    return "visa";
  }

  // Mastercard: 51-55 or 2221-2720
  if (/^5[1-5]/.test(digits)) {
    return "mastercard";
  }
  if (digits.length >= 4) {
    const first4 = Number(digits.slice(0, 4));
    if (first4 >= 2221 && first4 <= 2720) {
      return "mastercard";
    }
  } else if (/^2[2-7]/.test(digits)) {
    return "mastercard";
  }

  return "unknown";
}

/** Formats MMYY digits into MM/YY. */
export function formatExpiry(raw: string): string {
  const digits = digitsOnly(raw).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function validateExpiry(raw: string): { valid: boolean; error?: string } {
  const digits = digitsOnly(raw);
  if (digits.length < 4) {
    return { valid: false, error: "Enter expiry as MM/YY." };
  }
  const month = Number(digits.slice(0, 2));
  const year = 2000 + Number(digits.slice(2, 4));

  if (month < 1 || month > 12) {
    return { valid: false, error: "Month must be between 01 and 12." };
  }

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return { valid: false, error: "This card has expired. Use another card." };
  }

  if (year > currentYear + 20) {
    return { valid: false, error: "Check the expiry year and try again." };
  }

  return { valid: true };
}

export function validateCvv(raw: string): { valid: boolean; error?: string } {
  const digits = digitsOnly(raw);
  if (digits.length < 3 || digits.length > 4) {
    return { valid: false, error: "Enter a 3 or 4 digit CVV." };
  }
  return { valid: true };
}

export function validateCardNumber(raw: string): { valid: boolean; error?: string } {
  const digits = digitsOnly(raw);
  if (digits.length < 16) {
    return { valid: false, error: "Enter all 16 digits of your card number." };
  }
  return { valid: true };
}

export function validateHolderName(raw: string): { valid: boolean; error?: string } {
  const name = raw.trim();
  if (name.length < 2) {
    return { valid: false, error: "Enter the name printed on the card." };
  }
  return { valid: true };
}

export function validateAddressFields(input: {
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (input.fullName.trim().length < 2) {
    errors.fullName = "Enter the recipient's full name.";
  }
  if (!/^[6-9]\d{9}$/.test(digitsOnly(input.phone))) {
    errors.phone = "Enter a valid 10-digit Indian mobile number.";
  }
  if (input.line1.trim().length < 6) {
    errors.line1 = "Enter house no., building, or street name.";
  }
  if (input.city.trim().length < 2) {
    errors.city = "Enter a valid city name.";
  }
  if (!input.state.trim()) {
    errors.state = "Select a state.";
  }
  if (!/^\d{6}$/.test(digitsOnly(input.pincode))) {
    errors.pincode = "Enter a valid 6-digit pincode.";
  }
  return errors;
}
