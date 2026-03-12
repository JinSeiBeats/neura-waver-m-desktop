import React from "react";
import { MuiTelInput } from "mui-tel-input";
import { Label, Container } from "../atoms/";

/**
 * Props for PhoneNumberField
 * @param labelText - Label text for the field
 * @param value - Phone number value with country code (e.g., "+1 123 456 7890")
 * @param onChange - Handler for phone number change
 * @param placeholder - Placeholder text for phone input
 * @param labelStyle - Custom style for label
 * @param labelClassName - Custom class for label
 * @param containerStyle - Custom style for container
 * @param containerClassName - Custom class for container
 * @param className - Custom class for the phone input
 * @param required - Required flag
 * @param disabled - Disabled flag
 * @param defaultCountry - Default country code (e.g., "DE")
 * @param onlyCountries - Array of allowed country codes
 * @param excludedCountries - Array of excluded country codes
 * @param forceCallingCode - Force calling code to be displayed
 * @param disableDropdown - Disable country dropdown
 * @param focusOnSelectCountry - Focus input when country is selected
 */
export interface PhoneNumberFieldProps {
  labelText?: string;
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  labelStyle?: React.CSSProperties;
  labelClassName?: string;
  containerStyle?: React.CSSProperties;
  containerClassName?: string;
  className?: string;
  required?: boolean;
  disabled?: boolean;
  defaultCountry?: string;
  onlyCountries?: string[];
  excludedCountries?: string[];
  forceCallingCode?: boolean;
  disableDropdown?: boolean;
  focusOnSelectCountry?: boolean;
}

/**
 * Molecule: PhoneNumberField
 * A comprehensive phone number input field with international country support.
 * Uses mui-tel-input library for enhanced functionality and validation.
 */
export const PhoneNumberField: React.FC<PhoneNumberFieldProps> = ({
  labelText = "",
  value = "",
  onChange,
  placeholder = "Phone Number",
  labelStyle,
  labelClassName,
  containerStyle,
  containerClassName,
  className,
  required = false,
  disabled = false,
  defaultCountry = "DE",
  onlyCountries,
  excludedCountries,
  forceCallingCode = false,
  disableDropdown = false,
  focusOnSelectCountry = true,
}) => {
  return (
    <Container
      className={`d-flex flex-col gap-xs phone-number-field ${containerClassName || ""}`}
      style={{ ...containerStyle }}
    >
      {labelText && (
        <Label
          className={`text-foreground font-size-md font-weight-700 ${labelClassName || ""}`}
          style={{ ...labelStyle }}
        >
          {labelText}
          {required && <span className="text-red ml-sm">*</span>}
        </Label>
      )}
      <MuiTelInput
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        defaultCountry={defaultCountry as any}
        onlyCountries={onlyCountries as any}
        excludedCountries={excludedCountries as any}
        forceCallingCode={forceCallingCode}
        disableDropdown={disableDropdown}
        focusOnSelectCountry={focusOnSelectCountry}
        className={className}
      />
    </Container>
  );
};
