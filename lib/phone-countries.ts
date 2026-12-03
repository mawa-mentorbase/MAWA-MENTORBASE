export const PHONE_COUNTRIES = [
  { code: "IN", name: "India", dialCode: "+91" },
  { code: "AE", name: "United Arab Emirates", dialCode: "+971" },
  { code: "SA", name: "Saudi Arabia", dialCode: "+966" },
  { code: "KW", name: "Kuwait", dialCode: "+965" },
  { code: "QA", name: "Qatar", dialCode: "+974" },
  { code: "OM", name: "Oman", dialCode: "+968" },
  { code: "BH", name: "Bahrain", dialCode: "+973" },
  { code: "US", name: "United States", dialCode: "+1" },
] as const;

export type PhoneCountryCode = typeof PHONE_COUNTRIES[number]["code"];

export const DEFAULT_PHONE_COUNTRY: PhoneCountryCode = "IN";

export function internationalPhoneNumber(countryCode: PhoneCountryCode, nationalNumber: string) {
  const country = PHONE_COUNTRIES.find(({ code }) => code === countryCode);
  if (!country) throw new Error("Unsupported phone country code.");

  const digits = nationalNumber.replace(/\D/g, "").replace(/^0+/, "");
  return `${country.dialCode}${digits}`;
}
