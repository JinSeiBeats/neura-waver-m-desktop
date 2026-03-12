import React, { useState, useEffect } from "react";
import { TextfieldWithLabel, LabelWithLink } from "../../../molecules";
import { TextButton, Label, ClickableLink, Container } from "../../../atoms";
import OtpInput from "react-otp-input";

/**
 * Organism: SignInOTPForm
 * Displays a sign-in form for requesting and verifying OTP via email.
 */

/**
 * Props for SignInOTPForm
 * @param onSubmit - Handler for email submit (OTP request)
 * @param onVerifyOTP - Handler for OTP verification
 * @param style - Custom style
 * @param className - Custom class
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
export interface SignInOTPFormProps {
  onSubmit?: (data: { email: string }) => void;
  onVerifyOTP?: (data: { email: string; otp: string }) => void;
  onFacebookLogin?: () => void;
  style?: React.CSSProperties;
  className?: string;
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

export const SignInOTPForm: React.FC<SignInOTPFormProps> = ({
  onSubmit,
  onVerifyOTP,
  onFacebookLogin,
  style,
  className,
  validationErrors,
  isLoading = false,
  isFacebookLoading = false,
  successMessage: externalSuccessMessage,
  errorMessage,
  isFormValid = true,
  emailValue = "",
  onEmailChange,
  otpValue = "",
  onOTPChange,
  isOTPSent = false,
  isVerifying = false,
}) => {
  // State for controlling message visibility with fade-out
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [showErrorMessage, setShowErrorMessage] = useState(false);

  // Internal state to manage OTP step - starts with external prop but can be overridden
  const [internalOTPSent, setInternalOTPSent] = useState(isOTPSent);
  const [internalOTPValue, setInternalOTPValue] = useState(otpValue || "");

  // Use internal state, but sync with external prop changes
  useEffect(() => {
    setInternalOTPSent(isOTPSent);
  }, [isOTPSent]);

  // Sync internal OTP value with external prop
  useEffect(() => {
    setInternalOTPValue(otpValue || "");
  }, [otpValue]);

  // Use only external success message
  const successMessage = externalSuccessMessage;

  // Button state - use external validation if provided, otherwise fallback to basic email check
  const emailError = validationErrors?.email;
  const otpError = validationErrors?.otp;

  const shouldEnableEmailButton =
    isFormValid && emailValue.trim() !== "" && !isLoading;
  const shouldEnableOTPButton = internalOTPValue.length === 6 && !isVerifying;

  // Handle success message fade-out
  useEffect(() => {
    if (successMessage) {
      setShowSuccessMessage(true);
      const timer = setTimeout(() => {
        setShowSuccessMessage(false);
      }, 5000); // Hide message after 5 seconds
      return () => clearTimeout(timer);
    } else {
      setShowSuccessMessage(false);
    }
  }, [successMessage]);

  // Handle error message fade-out
  useEffect(() => {
    if (errorMessage) {
      setShowErrorMessage(true);
      const timer = setTimeout(() => {
        setShowErrorMessage(false);
      }, 5000); // Hide message after 5 seconds
      return () => clearTimeout(timer);
    } else {
      setShowErrorMessage(false);
    }
  }, [errorMessage]);

  // Handle email form submit (OTP request)
  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shouldEnableEmailButton) return;

    onSubmit?.({ email: emailValue });
    // Automatically switch to OTP input after requesting OTP
    setInternalOTPSent(true);
  };

  // Handle OTP verification submit
  const handleOTPSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shouldEnableOTPButton) return;

    onVerifyOTP?.({ email: emailValue, otp: internalOTPValue });
  };

  // Handle email input change
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const email = e.target.value;
    onEmailChange?.(email);
  };

  // Handle OTP input change
  const handleOTPChange = (otp: string) => {
    setInternalOTPValue(otp);
    onOTPChange?.(otp);
  };

  return (
    <form
      onSubmit={internalOTPSent ? handleOTPSubmit : handleEmailSubmit}
      className={`flex flex-col gap-xl bg-card border-black-30 p-xl border-radius-3xl w-full p-xxl ${className}`}
      style={{
        ...style,
      }}
    >
      {/* Temporary: Logo */}
      <h2 className="font-weight-700 font-size-xl text-primary text-center">
        crowds
      </h2>

      {!internalOTPSent ? (
        // Step 1: Login options
        <>
          {/* Facebook Login for Instagram Creators */}
          {onFacebookLogin && (
            <>
              <TextButton
                text={
                  isFacebookLoading
                    ? "Connecting..."
                    : "Continue with Facebook for Instagram"
                }
                onClick={onFacebookLogin}
                disabled={isFacebookLoading}
                className="font-size-lg font-weight-600 cursor-pointer transition-background-2 pt-sm pb-sm pl-xl pr-xl border-none border-radius-sm"
                style={{
                  backgroundColor: "#1877F2",
                  color: "white",
                  border: "none",
                }}
              />

              <Container className="flex items-center gap-2 my-4">
                <div className="flex-1 border-t border-border"></div>
                <Label className="text-nav-accent-dim font-size-sm">or</Label>
                <div className="flex-1 border-t border-border"></div>
              </Container>
            </>
          )}

          <Container className="flex flex-col gap-sm">
            <TextfieldWithLabel
              labelText="Email"
              value={emailValue}
              inputType="email"
              onChange={handleEmailChange}
              placeholder="you@example.com"
            />
            {emailError && (
              <Label
                className="font-size-sm text-red-500"
                style={{ marginTop: -8 }}
              >
                {emailError}
              </Label>
            )}
          </Container>

          <Label
            className="font-size-sm text-nav-accent-dim"
            style={{ marginTop: -16 }}
          >
            We'll send you a verification code to your email.
          </Label>

          <TextButton
            text={isLoading ? "Sending..." : "Sign in with Email"}
            onClick={handleEmailSubmit}
            disabled={!shouldEnableEmailButton}
            className="bg-pink text-white font-size-lg font-weight-600 cursor-pointer transition-background-2 pt-sm pb-sm pl-xl pr-xl border-none border-radius-sm"
          />

          <Label
            className="font-size-sm text-nav-accent-dim text-center"
            style={{ marginTop: -16 }}
          >
            By signing in, you agree to our{" "}
            <ClickableLink
              text="Terms of Service"
              url="/terms"
              className="text-primary text-decoration-underline"
            />{" "}
            and{" "}
            <ClickableLink
              text="Privacy Policy"
              url="/privacy"
              className="text-primary text-decoration-underline  "
            />
            .
          </Label>
        </>
      ) : (
        // Step 2: OTP input
        <>
          <Container className="flex flex-col gap-sm">
            <Label className="font-size-sm text-nav-accent-dim text-center">{`Enter the verification code sent to ${emailValue}`}</Label>
            <Container className="w-50 mx-auto">
              <OtpInput
                value={internalOTPValue}
                onChange={handleOTPChange}
                numInputs={6}
                inputType="text"
                containerStyle={{
                  display: "flex",
                  justifyContent: "center",
                  gap: "0.5rem",
                }}
                inputStyle={{
                  width: "3rem",
                  height: "3rem",
                  fontSize: "20px",
                  margin: "0 2px",
                  color: "var(--foreground)",
                  backgroundColor: "#fff",
                  border: "1px solid #000",
                  borderRadius: "12px",
                }}
                renderInput={(props) => <input {...props} />}
                shouldAutoFocus={true}
              />
            </Container>
            {otpError && (
              <Label
                className="font-size-sm text-red-500"
                style={{ marginTop: -8 }}
              >
                {otpError}
              </Label>
            )}
          </Container>

          <TextButton
            text={isVerifying ? "Verifying..." : "Verify"}
            onClick={handleOTPSubmit}
            disabled={!shouldEnableOTPButton}
            className="bg-pink text-white font-size-lg font-weight-600 cursor-pointer transition-background-2 pt-sm pb-sm pl-xl pr-xl border-none border-radius-sm"
          />

          <TextButton
            text="Back to login"
            onClick={() => {
              // Reset to email step and clear OTP
              setInternalOTPSent(false);
              setInternalOTPValue("");
            }}
            className="bg-transparent text-nav-accent-dim font-size-sm font-weight-400 cursor-pointer pt-xs pb-xs pl-sm pr-sm border-none"
          />
        </>
      )}

      {!internalOTPSent && (
        <LabelWithLink
          label="Are you new to crowds?"
          target="_self"
          linkText="Sign up"
          linkUrl="/signup"
        />
      )}
    </form>
  );
};
