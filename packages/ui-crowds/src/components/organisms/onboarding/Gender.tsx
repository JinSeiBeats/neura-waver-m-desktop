import React from "react";
import { Label } from "../../atoms";
import { SignUpStepFrame, SingleCheckboxSelection } from "../../molecules";

/**
 * Organism: Gender
 * Lets users select their gender as part of the sign-up flow.
 */

/**
 * Props for Gender
 * @param onProceed - Handler for proceed button
 * @param onBack - Handler for back button
 * @param style - Custom style
 * @param selectedIndex - Index of selected gender
 * @param onChange - Handler for selection change
 */
export interface GenderProps {
  onProceed?: () => void;
  onBack?: () => void;
  style?: React.CSSProperties;
  selectedIndex: number | null;
  onChange: (index: number | null) => void;
}

export const Gender: React.FC<GenderProps> = ({
  onProceed,
  onBack,
  style,
  selectedIndex,
  onChange,
}) => {
  return (
    <SignUpStepFrame
      onBack={onBack}
      onProceed={onProceed}
      proceedDisabled={selectedIndex === null}
      style={style}
    >
      <Label className="font-weight-500 font-size-xl mb-xl text-foreground d-block">
        What is your gender?
      </Label>
      <SingleCheckboxSelection
        entries={["Male", "Female", "Other / Prefer not to say"]}
        selectedIndex={selectedIndex}
        onChange={onChange}
      />
    </SignUpStepFrame>
  );
};
