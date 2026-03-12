import React from "react";
import { Container } from "../atoms/Container";

/**
 * Page: AuthPage
 * Displays a page with a left side (auth form) and a right side (image).
 */

/**
 * Props for AuthPage
 * @param children - The authentication form or content to display on the left
 * @param image - The image URL to display on the right
 * @param imageAlt - Alt text for the image
 */
export interface AuthPageProps {
  children: React.ReactNode;
  image: string;
  imageAlt: string;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  children,
  image,
  imageAlt,
}) => {
  return (
    <Container className="d-flex flex-row align-items-stretch min-vh-100 p-0">
      {/* Left: Sign-in form or content */}
      <Container className="d-flex flex-ratio-1 items-center justify-center min-vh-100 p-0">
        {children}
      </Container>
      {/* Right: Image */}
      <Container className="d-flex position-relative flex-ratio-1-5 min-vh-100">
        <img
          src={image}
          alt={imageAlt}
          className="absolute inset-0 w-full h-full object-cover"
        />
      </Container>
    </Container>
  );
};
