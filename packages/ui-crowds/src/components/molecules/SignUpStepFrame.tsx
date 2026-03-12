import React from "react";
import { ArrowLeft } from "lucide-react";
import { IconButton, TextButton, CustomCard, Container } from "../atoms/";

/**
 * Props for SignUpStepFrame
 * @param onBack - Handler for back button
 * @param onProceed - Handler for proceed button
 * @param proceedDisabled - Disable proceed button
 * @param topButtonText - Optional text for top button
 * @param topButtonStyle - Custom style for top button
 * @param topButtonOnClick - Handler for top button click
 * @param style - Custom style for frame
 * @param children - Content inside the frame
 * @param size - Frame size ("sm" | "md" | "lg" | "xl" | number | string)
 */
export interface SignUpStepFrameProps {
  onBack?: () => void;
  onProceed?: () => void;
  proceedDisabled?: boolean;
  topButtonText?: string;
  topButtonStyle?: React.CSSProperties;
  topButtonOnClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  style?: React.CSSProperties;
  children: React.ReactNode;
  /**
   * Size of the frame: "sm" | "md" | "lg" | "xl" | number (pixels) | string (CSS width)
   * Default: "md"
   */
  size?: "sm" | "md" | "lg" | "xl" | number | string;
}

// Map size prop to width
const sizeToWidth: Record<string, string> = {
  sm: "420px",
  md: "600px",
  lg: "900px",
  xl: "1200px",
};

// Get frame width from size prop
function getFrameWidth(size: SignUpStepFrameProps["size"]) {
  if (typeof size === "number") return `${size}px`;
  if (typeof size === "string" && !["sm", "md", "lg", "xl"].includes(size))
    return size;
  return sizeToWidth[size || "md"];
}

/**
 * Molecule: SignUpStepFrame
 * Frame for sign-up steps, with back/proceed buttons and optional top button. Supports custom sizing.
 */
export const SignUpStepFrame: React.FC<SignUpStepFrameProps> = ({
  onBack,
  onProceed,
  proceedDisabled,
  topButtonText,
  topButtonStyle,
  topButtonOnClick = () => {},
  style,
  children,
  size = "md",
}) => {
  return (
    <Container className="flex flex-col items-center justify-center">
      <Container
        className="w-full min-w-40 position-relative"
        style={{ width: getFrameWidth(size), minWidth: 200, ...style }}
      >
        <CustomCard className="flex flex-col items-center gap-8 bg-card border-black-30 p-xxl border-radius-xxl box-shadow-xl">
          <Container className="w-full">
            <Container className="flex flex-row items-center gap-md mb-xl">
              <IconButton
                icon={<ArrowLeft size={28} color="#000" />}
                ariaLabel="Back"
                onClick={(e) => {
                  e.preventDefault();
                  onBack?.(); // Call back handler
                }}
                className="bg-muted"
                style={{ width: 48, height: 48 }}
              />
              {topButtonText && (
                <TextButton
                  text={topButtonText}
                  onClick={topButtonOnClick}
                  className="flex items-center justify-center bg-muted text-foreground border-border border-radius-md pt-md pb-xl font-weight-600 font-size-lg cursor-pointer min-h-14 box-shadow-lg flex-ratio-1"
                  style={{ ...topButtonStyle }}
                />
              )}
            </Container>
            {children}
            <Container className="w-full flex justify-center mt-xxl">
              <Container className="flex flex-row gap-xl w-80">
                <TextButton
                  text="Back"
                  onClick={(e) => {
                    e.preventDefault();
                    onBack?.(); // Call back handler
                  }}
                  className="flex flex-ratio-1-5 items-center justify-center bg-muted border-textfield text-foreground border-none border-radius-xl pt-md pb-xl font-weight-600 font-size-lg cursor-pointer min-h-14 box-shadow-lg"
                />
                <TextButton
                  text="Continue"
                  onClick={(e) => {
                    e.preventDefault();
                    onProceed?.(); // Call proceed handler
                  }}
                  disabled={proceedDisabled}
                  className="flex flex-ratio-2 items-center justify-center bg-foreground text-white border-textfield border-radius-xl font-weight-600 font-size-lg cursor-pointer transition-background-2 min-h-14 box-shadow-lg"
                />
              </Container>
            </Container>
          </Container>
        </CustomCard>
      </Container>
    </Container>
  );
};
