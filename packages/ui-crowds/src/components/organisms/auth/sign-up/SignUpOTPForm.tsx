import React, { useState, useEffect } from "react";
import {
  ToggleStateSwitch,
  TextfieldWithLabel,
  PrivacyPolicyCheckbox,
  LabelWithLink,
} from "../../../molecules";
import { TextButton, Label, Container, ClickableLink } from "../../../atoms";
import { UserRole } from "@crowds/shared";
import OtpInput from "react-otp-input";

/**
 * Organism: SignUpOTPForm
 * Displays a sign-up form for collecting user info and verifying OTP via email.
 */

/**
 * Data for SignUpOTPForm
 * @param name - User's full name
 * @param email - User's email
 * @param role - User's role (creator, business, or agency)
 */
export interface SignUpOTPFormData {
  name: string;
  email: string;
  role: UserRole;
}

/**
 * Props for SignUpOTPForm
 * @param credentials - Initial form values
 * @param onSubmit - Handler for signup submit (OTP request)
 * @param onVerifyOTP - Handler for OTP verification
 * @param toggleStates - Available role options for toggle switch
 * @param style - Custom style
 * @param className - Custom class
 * @param validationErrors - External validation errors
 * @param isLoading - Loading state for signup
 * @param successMessage - Success message to display
 * @param errorMessage - Error message to display
 * @param isFormValid - Whether the form is valid (controls button state)
 * @param otpValue - Current OTP value from parent form
 * @param onOTPChange - Handler for OTP changes
 * @param isOTPSent - Whether OTP has been sent (controls UI step)
 * @param isVerifying - Whether OTP verification is in progress
 */
export interface SignUpOTPFormProps {
  credentials?: SignUpOTPFormData;
  onSubmit?: (data: { name: string; email: string; role: UserRole }) => void;
  onVerifyOTP?: (data: {
    name: string;
    email: string;
    role: UserRole;
    otp: string;
  }) => void;
  toggleStates?: string[];
  style?: React.CSSProperties;
  className?: string;
  validationErrors?: {
    name?: string;
    email?: string;
    otp?: string;
  };
  isLoading?: boolean;
  isFacebookLoading?: boolean;
  onFacebookSignUp?: (role: UserRole) => void;
  successMessage?: string;
  errorMessage?: string;
  isFormValid?: boolean;
  otpValue?: string;
  onOTPChange?: (otp: string) => void;
  isOTPSent?: boolean;
  isVerifying?: boolean;
}

export const SignUpOTPForm: React.FC<SignUpOTPFormProps> = ({
  credentials = {
    name: "",
    email: "",
    role: UserRole.enum.CREATOR,
  },
  onSubmit,
  onVerifyOTP,
  onFacebookSignUp,
  toggleStates = [
    UserRole.enum.CREATOR,
    UserRole.enum.BUSINESS,
    UserRole.enum.AGENCY,
  ],
  style,
  className,
  validationErrors,
  isLoading = false,
  isFacebookLoading = false,
  successMessage: externalSuccessMessage,
  errorMessage,
  isFormValid = true,
  otpValue = "",
  onOTPChange,
  isOTPSent = false,
  isVerifying = false,
}) => {
  // Local state for form fields
  const [name, setName] = useState(credentials.name || "");
  const [email, setEmail] = useState(credentials.email || "");
  const [role, setRole] = useState(credentials.role);
  const [checked, setChecked] = useState(false);
  const [internalOTPValue, setInternalOTPValue] = useState(otpValue || "");

  // State for controlling message visibility with fade-out
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [showErrorMessage, setShowErrorMessage] = useState(false);

  // Internal state to manage OTP step - starts with external prop but can be overridden
  const [internalOTPSent, setInternalOTPSent] = useState(isOTPSent);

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

  // Validation logic
  const nameError = validationErrors?.name;
  const emailError = validationErrors?.email;
  const otpError = validationErrors?.otp;

  // Form validation logic
  const isSignUpFormValid =
    isFormValid &&
    (name || "").trim() !== "" &&
    (email || "").trim() !== "" &&
    checked &&
    !isLoading;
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

  // Handle signup form submit (OTP request)
  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignUpFormValid) return;

    onSubmit?.({ name, email, role });
    // Automatically switch to OTP input after requesting OTP
    setInternalOTPSent(true);
  };

  // Handle OTP verification submit
  const handleOTPSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shouldEnableOTPButton) return;

    onVerifyOTP?.({ name, email, role, otp: internalOTPValue });
  };

  // Handle OTP input change
  const handleOTPChange = (otp: string) => {
    setInternalOTPValue(otp);
    onOTPChange?.(otp);
  };

  return (
    <form
      onSubmit={internalOTPSent ? handleOTPSubmit : handleSignUpSubmit}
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
        // Step 1: Signup form
        <>
          <ToggleStateSwitch
            options={toggleStates}
            defaultSelected={0}
            onToggle={(index, value) => setRole(value as UserRole)}
          />

          {/* Facebook Signup for Instagram Creators */}
          {onFacebookSignUp && (
            <>
              <TextButton
                text={
                  isFacebookLoading
                    ? "Connecting..."
                    : "Continue with Facebook for Instagram"
                }
                onClick={() => onFacebookSignUp(role)}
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
                <Label className="text-nav-accent-dim font-size-sm">
                  or continue with email
                </Label>
                <div className="flex-1 border-t border-border"></div>
              </Container>
            </>
          )}

          <Container className="flex flex-col gap-sm">
            <TextfieldWithLabel
              labelText="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. John Doe"
            />
            {nameError && (
              <Label
                className="font-size-sm text-red-500"
                style={{ marginTop: -8 }}
              >
                {nameError}
              </Label>
            )}
          </Container>

          <Container className="flex flex-col gap-sm">
            <TextfieldWithLabel
              labelText="Email"
              value={email}
              inputType="email"
              onChange={(e) => setEmail(e.target.value)}
              placeholder="johndoe@mail.com"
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

          <PrivacyPolicyCheckbox
            checked={checked}
            onChange={setChecked}
            privacyPolicyUrl=""
          />

          <TextButton
            text={isLoading ? "Creating Account..." : "Create Account"}
            onClick={handleSignUpSubmit}
            disabled={!isSignUpFormValid}
            className="bg-pink text-white font-size-lg font-weight-600 cursor-pointer transition-background-2 pt-sm pb-sm pl-xl pr-xl border-none border-radius-sm"
          />

          <LabelWithLink
            label="Already have an account?"
            target="_self"
            linkText="Login"
            linkUrl="/login"
          />

          <Label
            className="font-size-sm text-nav-accent-dim text-center"
            style={{ marginTop: -16 }}
          >
            By creating an account, you agree to our{" "}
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
        // Step 2: OTP verification
        <>
          <Container className="flex flex-col gap-sm">
            <Label className="font-size-sm text-nav-accent-dim text-center">{`Enter the verification code sent to ${email}`}</Label>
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
            text={isVerifying ? "Verifying..." : "Verify & Create Account"}
            onClick={handleOTPSubmit}
            disabled={!shouldEnableOTPButton}
            className="bg-pink text-white font-size-lg font-weight-600 cursor-pointer transition-background-2 pt-sm pb-sm pl-xl pr-xl border-none border-radius-sm"
          />

          <TextButton
            text="Back to signup"
            onClick={() => {
              // Reset to signup step and clear OTP
              setInternalOTPSent(false);
              setInternalOTPValue("");
            }}
            className="bg-transparent text-nav-accent-dim font-size-sm font-weight-400 cursor-pointer pt-xs pb-xs pl-sm pr-sm border-none"
          />
        </>
      )}
    </form>
  );
};
