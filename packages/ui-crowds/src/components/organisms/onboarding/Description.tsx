import React from "react";
import { Label, TextArea } from "../../atoms";
import { SignUpStepFrame, IconWithLabelWithPopup } from "../../molecules";
import { InfoIcon } from "lucide-react";

/**
 * Organism: Description
 * Displays a description input for the sign-up flow, with a label, textarea, and info popup.
 */

/**
 * Props for Description
 * @param onProceed - Handler for proceed button
 * @param onBack - Handler for back button
 * @param style - Custom style
 * @param value - Textarea value
 * @param onChange - Change handler for textarea
 */
export interface DescriptionProps {
  onProceed?: () => void;
  onBack?: () => void;
  style?: React.CSSProperties;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

export const Description: React.FC<DescriptionProps> = ({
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
      <Label className="font-weight-500 font-size-xl mb-sm text-foreground d-block">
        Describe yourself and your content that you share.
      </Label>
      <TextArea
        value={value}
        onChange={onChange}
        maxLength={500}
        placeholder="Who are you and what type of content do you create? Who is your audience? Be as specific as possible, this helps Companies to get to know you better."
        className="border-radius-xl w-100 h-100 pt-sm pb-sm ps-lg pe-lg"
      />
      <IconWithLabelWithPopup
        icon={<InfoIcon size={20} />}
        label="Why do we need this?"
        popupText="This is a short description of content you're creating."
      />
    </SignUpStepFrame>
  );
};
