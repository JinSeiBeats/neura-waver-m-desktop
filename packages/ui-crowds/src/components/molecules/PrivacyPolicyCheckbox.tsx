import React, { useId } from "react";
import { Checkbox, Label, ClickableLink, Container } from "../atoms/";

/**
 * Props for PrivacyPolicyCheckbox
 * @param checked - Checkbox state
 * @param onChange - Change handler (returns checked state)
 * @param privacyPolicyUrl - URL for privacy policy
 * @param style - Custom style for label
 * @param labelStyle - Custom style for inner label
 * @param linkStyle - Custom style for link
 */
export interface PrivacyPolicyCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  privacyPolicyUrl: string;
  style?: React.CSSProperties;
  labelStyle?: React.CSSProperties;
  linkStyle?: React.CSSProperties;
}

/**
 * Molecule: PrivacyPolicyCheckbox
 * Checkbox with a label and a link to the privacy policy.
 * Toggling occurs when the checkbox or the text is clicked, not the link.
 */
export const PrivacyPolicyCheckbox: React.FC<PrivacyPolicyCheckboxProps> = ({
  checked,
  onChange,
  privacyPolicyUrl,
  style,
  labelStyle,
  linkStyle,
}) => {
  // Generate unique id for checkbox/label association
  const checkboxId = useId();
  return (
    <Label
      htmlFor={checkboxId}
      className="flex items-center gap-xs cursor-pointer"
      style={{ ...style }}
    >
      <Checkbox id={checkboxId} checked={checked} onChange={onChange} />
      <Container
        className="text-nav-accent-dim font-size-md"
        style={{ ...labelStyle }}
      >
        I have read and accept the{" "}
        <ClickableLink
          text="Privacy Policy."
          url={privacyPolicyUrl}
          className="text-foreground font-size-md font-weight-600"
          style={{ ...linkStyle }}
          onClick={(e) => {
            e.stopPropagation();
          }}
        />
      </Container>
    </Label>
  );
};
