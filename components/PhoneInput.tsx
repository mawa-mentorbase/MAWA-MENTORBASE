"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDown } from "lucide-react";
import { PHONE_COUNTRIES, type PhoneCountryCode } from "@/lib/phone-countries";
import { inputClass } from "./Field";

interface PhoneInputProps {
  name: string;
  value: string;
  countryCode: PhoneCountryCode;
  onCountryChange: (countryCode: PhoneCountryCode) => void;
  onValueChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

function CountryFlag({ code }: { code: PhoneCountryCode }) {
  return (
    <svg viewBox="0 0 24 16" aria-hidden="true" className="h-4 w-6 shrink-0 rounded-[2px] border border-black/10">
      {code === "IN" && (
        <>
          <rect width="24" height="5.34" fill="#FF9933" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.66" width="24" height="5.34" fill="#138808" />
          <circle cx="12" cy="8" r="2" fill="none" stroke="#000080" strokeWidth="0.55" />
          <path d="M12 6v4M10 8h4M10.6 6.6l2.8 2.8m0-2.8-2.8 2.8" stroke="#000080" strokeWidth="0.3" />
        </>
      )}
      {code === "AE" && (
        <>
          <rect x="6" width="18" height="5.34" fill="#00732F" />
          <rect x="6" y="5.33" width="18" height="5.34" fill="#FFFFFF" />
          <rect x="6" y="10.66" width="18" height="5.34" fill="#000000" />
          <rect width="6" height="16" fill="#FF0000" />
        </>
      )}
      {code === "SA" && (
        <>
          <rect width="24" height="16" fill="#006C35" />
          <path d="M5 10.2h14.2a1.2 1.2 0 0 0 1.1-.7l.5.2a1.5 1.5 0 0 1-1.6 1.2H5z" fill="#FFFFFF" />
          <path d="M7 6.2h2m1 0h1m1 0h2m1 0h2M6.5 7.2h1m1 0h2m1 0h1m1 0h2m1 0h1" stroke="#FFFFFF" strokeWidth="0.65" strokeLinecap="round" />
        </>
      )}
      {code === "KW" && (
        <>
          <rect width="24" height="5.34" fill="#007A3D" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.66" width="24" height="5.34" fill="#CE1126" />
          <path d="M0 0h7l4 8-4 8H0z" fill="#000000" />
        </>
      )}
      {code === "QA" && (
        <>
          <rect width="24" height="16" fill="#8A1538" />
          <path d="M0 0h8l-2 1.6 2 1.6-2 1.6 2 1.6-2 1.6 2 1.6-2 1.6 2 1.6-2 1.6 2 1.6H0z" fill="#FFFFFF" />
        </>
      )}
      {code === "OM" && (
        <>
          <rect x="6" width="18" height="5.34" fill="#FFFFFF" />
          <rect x="6" y="5.33" width="18" height="5.34" fill="#DA291C" />
          <rect x="6" y="10.66" width="18" height="5.34" fill="#008000" />
          <rect width="6" height="16" fill="#DA291C" />
        </>
      )}
      {code === "BH" && (
        <>
          <rect width="24" height="16" fill="#FFFFFF" />
          <path d="M10 0h14v16H10l2-1.6-2-1.6 2-1.6-2-1.6 2-1.6-2-1.6 2-1.6-2-1.6 2-1.6-2-1.6z" fill="#CE1126" />
        </>
      )}
      {code === "US" && (
        <>
          {Array.from({ length: 13 }, (_, index) => (
            <rect key={index} y={index * 16 / 13} width="24" height={16 / 13} fill={index % 2 === 0 ? "#B22234" : "#FFFFFF"} />
          ))}
          <rect width="10" height="8.6" fill="#3C3B6E" />
          {Array.from({ length: 9 }, (_, index) => (
            <circle key={index} cx={1.5 + (index % 3) * 3.2} cy={1.5 + Math.floor(index / 3) * 2.5} r="0.45" fill="#FFFFFF" />
          ))}
        </>
      )}
    </svg>
  );
}

export function PhoneInput({
  name,
  value,
  countryCode,
  onCountryChange,
  onValueChange,
  error,
  disabled = false,
}: PhoneInputProps) {
  const [countryListOpen, setCountryListOpen] = useState(false);
  const countryPickerRef = useRef<HTMLDivElement>(null);
  const countryButtonRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedCountryIndex = PHONE_COUNTRIES.findIndex(({ code }) => code === countryCode);
  const selectedCountry = PHONE_COUNTRIES[selectedCountryIndex];

  useEffect(() => {
    if (countryListOpen) optionRefs.current[selectedCountryIndex]?.focus();
  }, [countryListOpen, selectedCountryIndex]);

  const closeCountryList = () => {
    setCountryListOpen(false);
    countryButtonRef.current?.focus();
  };

  const handleOptionKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeCountryList();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const nextIndex = (index + direction + PHONE_COUNTRIES.length) % PHONE_COUNTRIES.length;
      optionRefs.current[nextIndex]?.focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const targetIndex = event.key === "Home" ? 0 : PHONE_COUNTRIES.length - 1;
      optionRefs.current[targetIndex]?.focus();
    }
  };

  return (
    <div
      ref={countryPickerRef}
      className="grid grid-cols-[6rem_minmax(0,1fr)] gap-2"
      onBlur={(event) => {
        const nextTarget = event.relatedTarget;
        if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) setCountryListOpen(false);
      }}
    >
      <button
        ref={countryButtonRef}
        type="button"
        aria-label={`Choose country calling code, currently ${selectedCountry.name} ${selectedCountry.dialCode}`}
        aria-haspopup="listbox"
        aria-expanded={countryListOpen}
        aria-controls={`${name}-country-list`}
        disabled={disabled}
        onClick={() => setCountryListOpen((open) => !open)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setCountryListOpen(true);
          }
        }}
        className="flex min-h-12 items-center justify-start gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2.5 text-base text-navy focus:border-navy disabled:bg-slate-100"
      >
        <span className="flex items-center gap-2">
          <CountryFlag code={countryCode} />
          <span>{selectedCountry.dialCode}</span>
        </span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-slate-500" />
      </button>
      <input
        id={name}
        name={name}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        value={value}
        disabled={disabled}
        maxLength={15}
        placeholder="Local number"
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        onChange={(event) => onValueChange(event.target.value.replace(/\D/g, ""))}
        className={`${inputClass} min-w-0`}
      />
      {countryListOpen && (
        <div
          id={`${name}-country-list`}
          role="listbox"
          aria-label="Country calling codes"
          className="col-span-2 max-h-56 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-xl"
        >
          {PHONE_COUNTRIES.map(({ code, name: countryName, dialCode }, index) => (
            <button
              key={code}
              ref={(element) => { optionRefs.current[index] = element; }}
              type="button"
              role="option"
              aria-selected={code === countryCode}
              onClick={() => {
                onCountryChange(code);
                closeCountryList();
              }}
              onKeyDown={(event) => handleOptionKeyDown(event, index)}
              className={`flex min-h-10 w-full items-center gap-2 rounded-md px-2 text-left text-sm hover:bg-mist focus-visible:bg-mist focus-visible:outline-none ${code === countryCode ? "bg-sage/10 font-semibold" : ""}`}
            >
              <CountryFlag code={code} />
              <span className="flex-1">{countryName}</span>
              <span className="text-slate-600">{dialCode}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
