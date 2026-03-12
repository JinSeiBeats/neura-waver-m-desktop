import React, { useState } from "react";
import { SignUpOTPForm, SignUpOTPFormData } from "../../../organisms";
import { Container } from "../../../atoms";
import { UserRole } from "@crowds/shared";

/**
 * Template: SignUp
 * Renders the sign-up OTP form and manages its state.
 */

/**
 * Props for SignUp
 * @param onSubmit - Handler for signup submission (OTP request)
 * @param onVerifyOTP - Handler for OTP verification
 * @param style - Custom style for container
 * @param validationErrors - External validation errors
 * @param isLoading - Loading state
 * @param successMessage - Success message to display
 * @param errorMessage - Error message to display
 * @param isFormValid - Whether the form is valid (controls button state)
 * @param otpValue - Current OTP value from parent form
 * @param onOTPChange - Handler for OTP changes
 * @param isOTPSent - Whether OTP has been sent (controls UI step)
 * @param isVerifying - Whether OTP verification is in progress
 */
export interface SignUpProps {
  onSubmit: (data: { name: string; email: string; role: UserRole }) => void;
  onVerifyOTP?: (data: {
    name: string;
    email: string;
    role: UserRole;
    otp: string;
  }) => void;
  onFacebookSignUp?: (role: UserRole) => void;
  style?: React.CSSProperties;
  validationErrors?: {
    name?: string;
    email?: string;
    otp?: string;
  };
  isLoading?: boolean;
  isFacebookLoading?: boolean;
  successMessage?: string;
  errorMessage?: string;
  isFormValid?: boolean;
  otpValue?: string;
  onOTPChange?: (otp: string) => void;
  isOTPSent?: boolean;
  isVerifying?: boolean;
}

export const SignUp: React.FC<SignUpProps> = ({
  onSubmit,
  onVerifyOTP,
  onFacebookSignUp,
  style,
  validationErrors,
  isLoading,
  isFacebookLoading,
  successMessage,
  errorMessage,
  isFormValid,
  otpValue,
  onOTPChange,
  isOTPSent,
  isVerifying,
}) => {
  // Local state for form data
  const [infoFormData, setInfoFormData] = useState<SignUpOTPFormData>({
    name: "",
    email: "",
    role: UserRole.enum.CREATOR,
  });

  // Handler for SignUpOTPForm submission
  const handleInfoFormSubmit = (data: {
    name: string;
    email: string;
    role: UserRole;
  }) => {
    setInfoFormData({
      name: data.name,
      email: data.email,
      role: data.role,
    });
    onSubmit(data);
  };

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
        <SignUpOTPForm
          onSubmit={handleInfoFormSubmit}
          onVerifyOTP={onVerifyOTP}
          onFacebookSignUp={onFacebookSignUp}
          credentials={infoFormData}
          validationErrors={validationErrors}
          isLoading={isLoading}
          isFacebookLoading={isFacebookLoading}
          successMessage={successMessage}
          errorMessage={errorMessage}
          isFormValid={isFormValid}
          otpValue={otpValue}
          onOTPChange={onOTPChange}
          isOTPSent={isOTPSent}
          isVerifying={isVerifying}
        />
      </Container>
    </Container>
  );
};
