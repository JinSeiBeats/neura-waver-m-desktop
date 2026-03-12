import React from "react";
import { Label } from "../../atoms";
import {
  SignUpStepFrame,
  MultSelection,
  MultSelectionEntry,
} from "../../molecules";

/**
 * Organism: Personality
 * Lets users select personality traits as part of the sign-up flow.
 */

/**
 * Props for Personality
 * @param onProceed - Handler for proceed button
 * @param onBack - Handler for back button
 * @param style - Custom style
 * @param entries - List of selectable entries
 * @param selectedIndices - Indices of selected entries
 * @param onChange - Handler for selection change
 */
export interface PersonalityProps {
  onProceed?: () => void;
  onBack?: () => void;
  style?: React.CSSProperties;
  entries: MultSelectionEntry[];
  selectedIndices: number[];
  onChange: (index: number[]) => void;
}

export const Personality: React.FC<PersonalityProps> = ({
  onProceed,
  onBack,
  style,
  entries,
  selectedIndices,
  onChange,
}) => {
  return (
    <SignUpStepFrame
      onBack={onBack}
      onProceed={onProceed}
      proceedDisabled={selectedIndices.length === 0}
      style={style}
      size="lg"
    >
      <Label className="font-weight-500 font-size-xl mb-xl text-foreground d-block">
        Your personality profile
      </Label>
      <Label className="font-weight-300 font-size-md mb-xl text-nav-accent-dim d-block">
        Choose phrases that describe you and your vibe the most. This helps
        brands get to know you better.
      </Label>
      <MultSelection
        entries={entries}
        selectedIndices={selectedIndices}
        maxSelections={10}
        columns={4}
        onChange={onChange}
      />
    </SignUpStepFrame>
  );
};
