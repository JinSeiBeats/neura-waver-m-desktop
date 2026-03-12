import React from "react";
import { Label } from "../../atoms";
import {
  SignUpStepFrame,
  MultSelection,
  MultSelectionEntry,
} from "../../molecules";

/**
 * Organism: CommunicationStyle
 * Lets users select communication styles as part of the sign-up flow.
 */

/**
 * Props for CommunicationStyle
 * @param entries - List of selectable entries
 * @param onProceed - Handler for proceed button
 * @param onBack - Handler for back button
 * @param selectedIndices - Indices of selected entries
 * @param onChange - Handler for selection change
 * @param style - Custom style
 */
export interface CommunicationStyleProps {
  entries: MultSelectionEntry[];
  onProceed?: () => void;
  onBack?: () => void;
  selectedIndices: number[];
  onChange: (indices: number[]) => void;
  style?: React.CSSProperties;
}

export const CommunicationStyle: React.FC<CommunicationStyleProps> = ({
  entries,
  onProceed,
  onBack,
  selectedIndices,
  onChange,
  style,
}) => {
  return (
    <SignUpStepFrame
      onBack={onBack}
      onProceed={onProceed}
      proceedDisabled={selectedIndices.length === 0}
      style={style}
      size="lg"
    >
      <Label className="font-weight-500 font-size-xl mb-sm text-foreground d-block">
        How do you communicate with your audience?
      </Label>
      <Label className="font-weight-300 font-size-sm mb-xl text-nav-accent-dim d-block">
        Choose up to 3 styles, that describe how you typically talk to your
        audience - in your posts, stories, reels, etc. This is how brands get a
        direct feel for your style.
      </Label>
      <MultSelection
        entries={entries}
        selectedIndices={selectedIndices}
        maxSelections={3}
        columns={3}
        onChange={onChange}
      />
    </SignUpStepFrame>
  );
};
