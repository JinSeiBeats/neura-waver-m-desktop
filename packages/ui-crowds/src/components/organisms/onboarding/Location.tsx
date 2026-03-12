import React from "react";
import { InfoIcon } from "lucide-react";
import { IconWithLabelWithPopup, SignUpStepFrame } from "../../molecules";
import { Label, Textfield } from "../../atoms";

/**
 * Organism: Location
 * Lets users enter their location as part of the sign-up flow.
 */

/**
 * Props for Location
 * @param onProceed - Handler for proceed button
 * @param onBack - Handler for back button
 * @param style - Custom style
 * @param value - Input value
 * @param onChange - Handler for input change
 */
export interface LocationProps {
  onProceed?: () => void;
  onBack?: () => void;
  style?: React.CSSProperties;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const Location: React.FC<LocationProps> = ({
  onProceed,
  onBack,
  style,
  value,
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
        Where are you from?
      </Label>
      <Textfield
        value={value}
        onChange={onChange}
        className="w-100"
        showClear={true}
      />
      <IconWithLabelWithPopup
        icon={<InfoIcon size={20} />}
        label="Why do we need this?"
        popupText="This is your location. It will be used to show you the best events and locations."
      />
    </SignUpStepFrame>
  );
};
