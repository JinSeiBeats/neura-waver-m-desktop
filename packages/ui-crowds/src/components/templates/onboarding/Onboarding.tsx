import React, { useState, useEffect } from "react";
import { ComboBoxItem, Container, ProgressBar } from "../../atoms";
import { MultSelectionEntry } from "../../molecules/";
import {
  Location,
  Title,
  Description,
  Gender,
  Topics,
  ContentStyle,
  CommunicationStyle,
  Personality,
  ImageUpload,
  FirstOffer,
  Phonenumber,
  PhonenumberVerification,
  FirstOfferData,
} from "../../organisms";

/**
 * Template: Onboarding
 * Multi-step onboarding flow for new users, managing state and transitions between steps.
 */

/**
 * Props for Onboarding
 * @param topicEntries - Entries for topics selection
 * @param contentStyleEntries - Entries for content style selection
 * @param communicationStyleEntries - Entries for communication style selection
 * @param personalityEntries - Entries for personality selection
 * @param onComplete - Handler for completion
 * @param onCancel - Handler for cancellation
 * @param onBack - Handler for back navigation
 * @param onNext - Handler for next navigation
 * @param onStepComplete - Handler when a step is completed
 * @param onStepSkip - Handler when a step is skipped
 * @param style - Custom style for container
 */
export interface OnboardingProps {
  topicEntries: MultSelectionEntry[];
  contentStyleEntries: MultSelectionEntry[];
  communicationStyleEntries: MultSelectionEntry[];
  personalityEntries: MultSelectionEntry[];
  onComplete?: () => void;
  onCancel?: () => void;
  onBack?: () => void;
  onNext?: () => void;
  onStepComplete?: (step: string, data: any) => Promise<void>;
  onStepSkip?: (step: string) => Promise<void>;
  style?: React.CSSProperties;
}

export const Onboarding: React.FC<OnboardingProps> = ({
  topicEntries,
  contentStyleEntries,
  communicationStyleEntries,
  personalityEntries,
  onComplete,
  onStepComplete,
  onStepSkip,
  style,
}) => {
  // Ensure we only run client-side code after hydration
  useEffect(() => {
    setIsClient(true);
  }, []);

  // State for current step and all form data
  const [step, setStep] = useState<
    | "location"
    | "title"
    | "description"
    | "gender"
    | "topics"
    | "contentStyle"
    | "communicationStyle"
    | "personality"
    | "imageUpload"
    | "firstOffer"
    | "phonenumber"
    | "phonenumberVerification"
  >("location");
  const [location, setLocation] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedGender, setSelectedGender] = useState<number | null>(null);
  const [selectedTopics, setSelectedTopics] = useState<number[]>([]);
  const [selectedContentStyle, setSelectedContentStyle] = useState<number[]>(
    [],
  );
  const [selectedCommunicationStyles, setSelectedCommunicationStyles] =
    useState<number[]>([]);
  const [selectedPersonalities, setSelectedPersonalities] = useState<number[]>(
    [],
  );
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [phonenumber, setPhonenumber] = useState("");
  const [phonenumberCountry, setPhonenumberCountry] = useState("DE");
  const [progress, setProgress] = useState(9);
  const [isClient, setIsClient] = useState(false);
  const [phonenumberVerification, setPhonenumberVerification] = useState("");

  // First offer data
  const [firstOfferContentType, setFirstOfferContentType] = useState("");
  const [firstOfferAmount, setFirstOfferAmount] = useState(1);
  const [firstOfferDescription, setFirstOfferDescription] = useState("");
  const [firstOfferPrice, setFirstOfferPrice] = useState("");

  // Content package options for creators
  const contentPackageOptions: ComboBoxItem[] = [
    { value: "instagram-post", label: "Instagram Post" },
    { value: "instagram-story", label: "Instagram Story" },
    { value: "instagram-reel", label: "Instagram Reel" },
    { value: "ugc", label: "UGC" },
  ];

  const firstOfferData: FirstOfferData = {
    contentType: firstOfferContentType,
    amount: firstOfferAmount,
    description: firstOfferDescription,
    price: firstOfferPrice,
    setContentType: setFirstOfferContentType,
    setPrice: setFirstOfferPrice,
    setAmount: setFirstOfferAmount,
    setDescription: setFirstOfferDescription,
  };

  // Handlers for proceeding/back between steps
  const handleBack = () => {
    previousStep();

    if (step === "phonenumberVerification") {
      setStep("phonenumber");
    } else if (step === "phonenumber") {
      setStep("firstOffer");
    } else if (step === "firstOffer") {
      setStep("imageUpload");
    } else if (step === "imageUpload") {
      setStep("personality");
    } else if (step === "personality") {
      setStep("communicationStyle");
    } else if (step === "communicationStyle") {
      setStep("contentStyle");
    } else if (step === "contentStyle") {
      setStep("topics");
    } else if (step === "topics") {
      setStep("gender");
    } else if (step === "gender") {
      setStep("description");
    } else if (step === "description") {
      setStep("title");
    } else if (step === "title") {
      setStep("location");
    }
  };

  // Handler for moving to the next step
  const handleNextStep = async (
    nextStep:
      | "location"
      | "title"
      | "description"
      | "gender"
      | "topics"
      | "contentStyle"
      | "communicationStyle"
      | "personality"
      | "imageUpload"
      | "firstOffer"
      | "phonenumber"
      | "phonenumberVerification",
    currentStepData?: any,
  ) => {
    // Get current step data before moving to next
    if (onStepComplete && step) {
      const stepData = currentStepData || getStepData(step);
      try {
        await onStepComplete(step, stepData);
      } catch (error) {
        console.error("Failed to save step data:", error);
        // Continue anyway - we don't want to block the user
      }
    }

    setStep(nextStep);
    setProgress(progress + 100 / 14);
  };

  // Helper function to get current step data
  const getStepData = (currentStep: string) => {
    switch (currentStep) {
      case "location":
        return { location };
      case "title":
        return { title };
      case "description":
        return { description };
      case "gender":
        return { selectedGender };
      case "topics":
        return { selectedTopics };
      case "contentStyle":
        return { selectedContentStyle };
      case "communicationStyle":
        return { selectedCommunicationStyles };
      case "personality":
        return { selectedPersonalities };
      case "imageUpload":
        return { selectedImages };
      case "firstOffer":
        return { firstOfferData };
      case "phonenumber":
        return { phonenumber, phonenumberCountry };
      case "phonenumberVerification":
        return { phonenumberVerification };
      default:
        return {};
    }
  };

  // Handler for moving to the previous step (decrement progress)
  const previousStep = () => {
    if (progress > 9) {
      setProgress(progress - 100 / 14);
    }
  };

  // Enhanced handler for image upload deduplication and limit
  const handleFilesSelect = (newFiles: File[]) => {
    // Deduplicate: keep only files not already present (by name and size)
    const existing = selectedImages;
    const deduped = newFiles.filter(
      (nf) =>
        !existing.some((ef) => ef.name === nf.name && ef.size === nf.size),
    );
    // Limit: only up to 6 images
    const combined = [...existing, ...deduped].slice(0, 6);
    setSelectedImages(combined);
  };

  // Create image URLs only on client side to avoid hydration issues
  const getImageUrls = () => {
    if (!isClient) return [];
    return selectedImages.map((image) => ({
      url: URL.createObjectURL(image),
      name: image.name,
    }));
  };

  return (
    <Container className="w-100" style={{ maxWidth: 500, ...style }}>
      <ProgressBar
        percentage={progress}
        className="w-100 mb-xxl bg-muted rounded-full transition-width-5 duration-300"
        barClassName="bg-primary h-100"
      />
      {/* Render the current onboarding step */}
      {step === "location" && (
        <Location
          onProceed={() => handleNextStep("title")}
          onBack={handleBack}
          style={{}}
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
      )}
      {step === "title" && (
        <Title
          onProceed={() => handleNextStep("description")}
          onBack={handleBack}
          style={{}}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      )}
      {step === "description" && (
        <Description
          onProceed={() => handleNextStep("gender")}
          onBack={handleBack}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{}}
        />
      )}
      {step === "gender" && (
        <Gender
          onProceed={() => handleNextStep("topics")}
          onBack={handleBack}
          selectedIndex={selectedGender}
          onChange={setSelectedGender}
        />
      )}
      {step === "topics" && (
        <Topics
          onProceed={() => handleNextStep("contentStyle")}
          onBack={handleBack}
          entries={topicEntries}
          selectedIndices={selectedTopics}
          onChange={setSelectedTopics}
        />
      )}
      {step === "contentStyle" && (
        <ContentStyle
          onProceed={() => handleNextStep("communicationStyle")}
          onBack={handleBack}
          entries={contentStyleEntries}
          selectedIndices={selectedContentStyle}
          onChange={setSelectedContentStyle}
        />
      )}
      {step === "communicationStyle" && (
        <CommunicationStyle
          onProceed={() => handleNextStep("personality")}
          onBack={handleBack}
          entries={communicationStyleEntries}
          selectedIndices={selectedCommunicationStyles}
          onChange={setSelectedCommunicationStyles}
        />
      )}
      {step === "personality" && (
        <Personality
          onProceed={() => handleNextStep("imageUpload")}
          onBack={handleBack}
          entries={personalityEntries}
          selectedIndices={selectedPersonalities}
          onChange={setSelectedPersonalities}
        />
      )}
      {step === "imageUpload" && (
        <ImageUpload
          onProceed={() => handleNextStep("firstOffer")}
          onBack={handleBack}
          onFilesSelect={handleFilesSelect}
          images={getImageUrls()}
          onRemoveImage={(index) =>
            setSelectedImages(selectedImages.filter((_, i) => i !== index))
          }
        />
      )}
      {step === "firstOffer" && (
        <FirstOffer
          onProceed={() => handleNextStep("phonenumber")}
          onBack={handleBack}
          contentPackageOptions={contentPackageOptions}
          data={firstOfferData}
        />
      )}
      {step === "phonenumber" && (
        <Phonenumber
          value={phonenumber}
          country={phonenumberCountry}
          onProceed={() => handleNextStep("phonenumberVerification")}
          onBack={handleBack}
          onChange={setPhonenumber}
          onSkip={async () => {
            // Skip phone verification for now
            console.log("Skipping phone verification...");
            if (onStepSkip) {
              try {
                await onStepSkip("phone_number");
                await onStepSkip("phone_verification");
              } catch (error) {
                console.error("Failed to skip phone steps:", error);
              }
            }
            if (onComplete) {
              onComplete();
            }
          }}
        />
      )}
      {step === "phonenumberVerification" && (
        <PhonenumberVerification
          value={phonenumberVerification}
          onProceed={async () => {
            console.log("Completing onboarding...");
            // Save the phone verification step data
            if (onStepComplete) {
              try {
                await onStepComplete("phone_verification", {
                  phonenumberVerification,
                });
              } catch (error) {
                console.error("Failed to save phone verification:", error);
              }
            }
            if (onComplete) {
              onComplete();
            }
          }}
          onBack={handleBack}
          onChange={setPhonenumberVerification}
          countdownTime={10}
          onResend={() => {
            setPhonenumberVerification("");
          }}
        />
      )}
    </Container>
  );
};
