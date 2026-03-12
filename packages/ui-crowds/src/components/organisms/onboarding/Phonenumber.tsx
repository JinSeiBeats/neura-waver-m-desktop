import React from "react";
import { PhoneNumberField, SignUpStepFrame } from "../../molecules";
import { Label, TextButton } from "../../atoms";

/**
 * Organism: Phonenumber
 * Lets users enter their phone number as part of the sign-up flow.
 */

/**
 * Props for Phonenumber
 * @param onProceed - Handler for proceed button
 * @param onBack - Handler for back button
 * @param onSkip - Handler for skip button
 * @param style - Custom style
 * @param value - Phone number input value
 * @param country - Default country code for phone number
 * @param onChange - Handler for phone number change
 */
export interface PhonenumberProps {
  onProceed?: () => void;
  onBack?: () => void;
  onSkip?: () => void;
  style?: React.CSSProperties;
  value: string;
  country: string;
  onChange: (value: string) => void;
}

export const Phonenumber: React.FC<PhonenumberProps> = ({
  onProceed,
  onBack,
  onSkip,
  style,
  value,
  country,
  onChange,
}) => {
  return (
    <SignUpStepFrame
      onBack={onBack}
      onProceed={onProceed}
      proceedDisabled={(value || "").trim() === ""}
      style={style}
    >
      <Label className="font-weight-500 font-size-xl mb-xl text-foreground d-block">
        Add your mobile number to be notified when you receive an order
      </Label>
      <PhoneNumberField
        defaultCountry={country}
        value={value}
        onChange={onChange}
        className="border-radius-xl"
        placeholder="Enter your phone number"
      />
      {onSkip && (
        <TextButton
          text="Skip for now"
          onClick={onSkip}
          className="mt-xl w-100 text-muted"
          style={{ fontSize: "16px", padding: "12px 24px" }}
        />
      )}
    </SignUpStepFrame>
  );
};
