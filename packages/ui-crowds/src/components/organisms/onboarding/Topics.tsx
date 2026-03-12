import React from "react";
import { Label } from "../../atoms";
import {
  SignUpStepFrame,
  MultSelection,
  MultSelectionEntry,
} from "../../molecules";

/**
 * Organism: Topics
 * Lets users select content topics as part of the sign-up flow.
 */

/**
 * Props for Topics
 * @param entries - List of selectable entries
 * @param onProceed - Handler for proceed button
 * @param onBack - Handler for back button
 * @param style - Custom style
 * @param selectedIndices - Indices of selected entries
 * @param onChange - Handler for selection change
 */
export interface TopicsProps {
  entries: MultSelectionEntry[];
  onProceed?: () => void;
  onBack?: () => void;
  style?: React.CSSProperties;
  selectedIndices: number[];
  onChange: (indices: number[]) => void;
}

export const Topics: React.FC<TopicsProps> = ({
  entries,
  onProceed,
  onBack,
  style,
  selectedIndices,
  onChange,
}) => {
  return (
    <SignUpStepFrame
      onBack={onBack}
      onProceed={onProceed}
      proceedDisabled={selectedIndices.length === 0}
      style={style}
    >
      <Label className="font-weight-500 font-size-xl mb-xl text-foreground d-block">
        What kind of content do you create?
      </Label>
      <MultSelection
        entries={entries}
        selectedIndices={selectedIndices}
        maxSelections={entries.length}
        columns={2}
        onChange={onChange}
      />
    </SignUpStepFrame>
  );
};
