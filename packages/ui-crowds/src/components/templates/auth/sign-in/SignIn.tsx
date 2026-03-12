import React from "react";
import { SignInOTPForm } from "../../../organisms";
import { Container } from "../../../atoms";

/**
 * Template: SignIn
 * Renders the sign-in OTP form and manages its state.
 */

/**
 * Props for SignIn
 * @param onSubmit - Handler for email submission (OTP request)
 * @param onVerifyOTP - Handler for OTP verification
 * @param style - Custom style for container
 * @param validationErrors - External validation errors
 * @param isLoading - Loading state
 * @param successMessage - Success message to display
 * @param errorMessage - Error message to display
 * @param isFormValid - Whether the form is valid (controls button state)
 * @param emailValue - Current email value from parent form
 * @param onEmailChange - Handler for email changes
 * @param otpValue - Current OTP value from parent form
 * @param onOTPChange - Handler for OTP changes
 * @param isOTPSent - Whether OTP has been sent (controls UI step)
 * @param isVerifying - Whether OTP verification is in progress
 */
export interface SignInProps {
  onSubmit: (data: { email: string }) => void;
  onVerifyOTP?: (data: { email: string; otp: string }) => void;
  onFacebookLogin?: () => void;
  style?: React.CSSProperties;
  validationErrors?: {
    email?: string;
    otp?: string;
  };
  isLoading?: boolean;
  isFacebookLoading?: boolean;
  successMessage?: string;
  errorMessage?: string;
  isFormValid?: boolean;
  emailValue?: string;
  onEmailChange?: (email: string) => void;
  otpValue?: string;
  onOTPChange?: (otp: string) => void;
  isOTPSent?: boolean;
  isVerifying?: boolean;
}

export const SignIn: React.FC<SignInProps> = ({
  onSubmit,
  onVerifyOTP,
  onFacebookLogin,
  style,
  validationErrors,
  isLoading,
  isFacebookLoading,
  successMessage,
  errorMessage,
  isFormValid,
  emailValue,
  onEmailChange,
  otpValue,
  onOTPChange,
  isOTPSent,
  isVerifying,
}) => {
  return (
    <Container
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        ...style,
      }}
    >
      <Container style={{ width: 500, maxWidth: "100%" }}>
        <SignInOTPForm
          onSubmit={onSubmit}
          onVerifyOTP={onVerifyOTP}
          onFacebookLogin={onFacebookLogin}
          validationErrors={validationErrors}
          isLoading={isLoading}
          isFacebookLoading={isFacebookLoading}
          successMessage={successMessage}
          errorMessage={errorMessage}
          isFormValid={isFormValid}
          emailValue={emailValue}
          onEmailChange={onEmailChange}
          otpValue={otpValue}
          onOTPChange={onOTPChange}
          isOTPSent={isOTPSent}
          isVerifying={isVerifying}
        />
      </Container>
    </Container>
  );
};
