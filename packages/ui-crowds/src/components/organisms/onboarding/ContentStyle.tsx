import React from "react";
import { Label } from "../../atoms";
import {
  SignUpStepFrame,
  MultSelection,
  MultSelectionEntry,
} from "../../molecules";

/**
 * Organism: ContentStyle
 * Lets users select content styles as part of the sign-up flow.
 */

/**
 * Props for ContentStyle
 * @param entries - List of selectable entries
 * @param onProceed - Handler for proceed button
 * @param onBack - Handler for back button
 * @param onChange - Handler for selection change
 * @param selectedIndices - Indices of selected entries
 * @param style - Custom style
 */
export interface ContentStyleProps {
  entries: MultSelectionEntry[];
  onProceed?: () => void;
  onBack?: () => void;
  onChange: (indices: number[]) => void;
  selectedIndices: number[];
  style?: React.CSSProperties;
}

export const ContentStyle: React.FC<ContentStyleProps> = ({
  entries,
  onProceed,
  onBack,
  onChange,
  selectedIndices,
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
        How does your content look like?
      </Label>
      <Label className="font-weight-300 font-size-sm mb-xl text-nav-accent-dim d-block">
        Choose up to 3 styles, that fit your content best - it does not matter
        if your content is raw, high quality or creative-chaotic. This is how
        brands get a feel for your style.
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
