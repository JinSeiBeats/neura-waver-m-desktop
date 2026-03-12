import React from "react";
import { IconWithLabelWithPopup, SignUpStepFrame } from "../../molecules";
import { InfoIcon } from "lucide-react";
import { Label, Textfield } from "../../atoms";

/**
 * Organism: Title
 * Lets users enter a profile title as part of the sign-up flow.
 */

/**
 * Props for Title
 * @param onProceed - Handler for proceed button
 * @param onBack - Handler for back button
 * @param style - Custom style
 * @param value - Input value
 * @param onChange - Handler for input change
 */
export interface TitleProps {
  onProceed?: () => void;
  onBack?: () => void;
  style?: React.CSSProperties;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const Title: React.FC<TitleProps> = ({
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
        Describe yourself. This title will be visible on your profile.
      </Label>
      <Textfield
        value={value}
        onChange={onChange}
        placeholder="e.g. UGC & Fitness Influencer"
        showClear={true}
      />
      <IconWithLabelWithPopup
        icon={<InfoIcon size={20} />}
        label="Why do we need this?"
        popupText="This title is used to identify you in the platform and will be displayed on your profile."
      />
    </SignUpStepFrame>
  );
};
