import React, { useState, useEffect, useRef } from "react";
import { SignUpStepFrame } from "../../molecules";
import { Container, Label } from "../../atoms";
import OtpInput from "react-otp-input";
import { ClickableLink } from "../../atoms";

/**
 * Organism: PhonenumberVerification
 * Lets users enter their 6-digit verification code as part of the sign-up flow.
 */

/**
 * Props for PhonenumberVerification
 * @param onProceed - Handler for proceed button
 * @param onBack - Handler for back button
 * @param onResend - Handler for resend code button
 * @param style - Custom style
 * @param value - Input value
 * @param countdownTime - Time in seconds for the countdown
 * @param onChange - Handler for input change
 */
export interface PhonenumberVerificationProps {
  onProceed?: () => void;
  onBack?: () => void;
  onResend?: () => void;
  style?: React.CSSProperties;
  value: string;
  countdownTime: number;
  onChange: (value: string) => void;
}

export const PhonenumberVerification: React.FC<
  PhonenumberVerificationProps
> = ({
  onProceed,
  onBack,
  onResend,
  style,
  value,
  countdownTime,
  onChange,
}) => {
  const [countdown, setCountdown] = useState(countdownTime);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000); // Fixed: Use 1000ms for 1-second intervals
  };

  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const handleResend = () => {
    if (countdown === 0 && onResend) {
      onResend();
      // Clear the OTP input to start over
      onChange("");
      // Reset the timer and start countdown again
      setCountdown(countdownTime);
      startTimer();
    }
  };

  return (
    <SignUpStepFrame
      onBack={onBack}
      onProceed={onProceed}
      proceedDisabled={value.length !== 6}
      style={style}
    >
      <Label className="font-weight-500 font-size-lg text-center mb-xl text-foreground d-block">
        Enter the 6 digit code sent to your phone number.
      </Label>
      <Container className="w-100 mb-xl">
        <OtpInput
          value={value}
          onChange={(value: string) => onChange(value)}
          numInputs={6}
          inputType="text"
          containerStyle={{
            display: "flex",
            justifyContent: "center",
            gap: "1rem",
          }}
          inputStyle={{
            width: "4rem",
            height: "4rem",
            fontSize: "24px",
            margin: "0 4px",
            color: "var(--foreground)",
            backgroundColor: "var(--card)",
            border: "1px solid var(--border)",
            borderRadius: "16px",
          }}
          renderInput={(props) => <input {...props} />}
          shouldAutoFocus={true}
        />
      </Container>
      <Label className="font-weight-500 font-size-xl mb-xl text-foreground text-center font-size-md d-block">
        <span className="text-foreground">Didn't receive the code? </span>
        {countdown === 0 ? (
          <ClickableLink
            className="text-foreground font-weight-800 font-size-md"
            text="Resend"
            url="#"
            onClick={(e) => {
              e.preventDefault();
              handleResend();
            }}
            style={{ cursor: "pointer" }}
          />
        ) : (
          <span className="text-nav-accent-dim">Resend in {countdown}s</span>
        )}
      </Label>
    </SignUpStepFrame>
  );
};
