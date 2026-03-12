import React, { useState } from "react";
import {
  SignUpStepFrame,
  NumberfieldWithLabel,
  ComboBoxWithLabel,
  PriceFieldWithLabel,
  TextAreaWithLabel,
  Popup,
} from "../../molecules";
import {
  Label,
  Container,
  ComboBoxItem,
  ClickableLink,
  TextList,
  CustomButton,
} from "../../atoms";

export interface FirstOfferData {
  contentType: string;
  amount: number;
  description: string;
  price: string;
  setContentType: (value: string) => void;
  setPrice: (value: string) => void;
  setAmount: (value: number) => void;
  setDescription: (value: string) => void;
}

/**
 * Organism: FirstOffer
 * Lets users enter their first offer as part of the sign-up flow.
 */

/**
 * Props for FirstOffer
 * @param onProceed - Handler for proceed button
 * @param onBack - Handler for back button
 * @param style - Custom style
 * @param contentPackageOptions - Available content package types
 * @param data - First offer data and setter functions
 */
export interface FirstOfferProps {
  onProceed?: () => void;
  onBack?: () => void;
  style?: React.CSSProperties;
  contentPackageOptions: ComboBoxItem[];
  data: FirstOfferData;
}

export const FirstOffer: React.FC<FirstOfferProps> = ({
  onProceed,
  onBack,
  style,
  contentPackageOptions,
  data,
}) => {
  const {
    contentType,
    amount,
    description,
    price,
    setContentType,
    setPrice,
    setAmount,
    setDescription,
  } = data;

  const [showDescriptionHelp, setShowDescriptionHelp] = useState(false);

  const handleDescriptionHelpClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
  ) => {
    e.preventDefault();
    setShowDescriptionHelp(true);
  };

  return (
    <>
      <SignUpStepFrame
        onBack={onBack}
        onProceed={onProceed}
        proceedDisabled={
          !contentType || amount < 1 || !price || price === "0,00"
        }
        size="md"
        style={style}
      >
        <Label className="font-weight-500 font-size-xl text-foreground d-block">
          Add your first offer/ content package
        </Label>
        <Label className="font-weight-300 font-size-sm mb-xl text-nav-accent-dim d-block">
          Your offer/ content package will be displayed on your profile and can
          be bought by brands. For each successful booking Crowds will take a
          transaction fee of 3,49€. We don't take any other fees.
        </Label>

        <Container className="w-100 d-flex flex-row justify-between mb-xl">
          <ComboBoxWithLabel
            items={contentPackageOptions}
            value={contentType}
            onChange={setContentType}
            labelText="Content Package Type"
            placeholder="Select content type..."
            size="lg"
            className="w-50 d-flex flex-col items-start"
            labelClassName="font-weight-500 font-size-sm text-foreground d-block"
            comboBoxClassName="w-100"
            triggerClassName="border-black-100 border-radius-xl bg-card text-foreground font-size-md pt-xs pb-xs pl-sm pr-sm w-100 h-4rem d-flex items-center justify-between transition-all-2 box-shadow-lg"
            contentClassName="bg-card border-radius-xl border-textfield box-shadow-lg z-index-5 overflow-hidden"
            contentStyle={{ width: "var(--radix-select-trigger-width)" }}
            itemClassName="position-relative d-flex items-center justify-center p-sm border-radius-lg font-size-md text-foreground cursor-pointer focus:outline-none focus:ring-0 focus:border-none transition-all-5 dropdown-item-hover"
            selectedItemClassName="bg-muted"
            scrollButtonClassName="d-flex items-center justify-center h-6 bg-card text-nav-accent-dim cursor-default"
            viewportClassName="p-xs"
            iconClassName="text-nav-accent-dim"
          />
          <PriceFieldWithLabel
            value={price}
            onChange={setPrice}
            labelText="Price"
            labelClassName="font-weight-500 font-size-sm text-foreground d-block mb-sm mt-sm "
            fieldClassName=" items-center justify-between"
            placeholder="0,00"
            currency="€"
            showClear={true}
            className="w-40"
            inputClassName="border-black-100 border-radius-xl box-shadow-lg"
          />
        </Container>
        <Container className="w-100 flex justify-between mb-xl">
          <NumberfieldWithLabel
            value={amount}
            onChange={setAmount}
            min={1}
            max={10}
            step={1}
            fieldClassName="border-black-100 border-radius-xl bg-card w-70 h-100 p-sm text-center font-size-lg text-foreground justify-end mt-md box-shadow-lg"
            labelClassName="font-weight-500 font-size-sm text-foreground d-block"
          />
        </Container>

        <TextAreaWithLabel
          labelText="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter your content package description..."
          textAreaClassName="w-100"
          labelClassName="font-weight-500 font-size-sm text-foreground d-block"
          maxLength={1000}
          minLength={10}
          rows={5}
          showCount={true}
        />

        <ClickableLink
          text="How to write a good description?"
          url="/"
          className="font-weight-400 font-size-sm text-nav-accent-dim text-decoration-underline d-block mt-negative-xl"
          onClick={handleDescriptionHelpClick}
        />
      </SignUpStepFrame>

      {/* Description Help Popup */}
      {showDescriptionHelp && (
        <Popup
          title="How to write a good description?"
          onClose={() => setShowDescriptionHelp(false)}
          className="items-center justify-center border-radius-xl "
        >
          <Container className="w-100 flex flex-col pl-xl pr-xl">
            <Label className="font-weight-400 font-size-sm text-foreground d-block">
              Descriptions help you stand out from the crowds and let brands
              know what they will receive when buying your content packages.
            </Label>
            <Container className="w-100 flex flex-col pl-xl pr-xl bg-green-super-light border-green-light border-radius-xl mt-xl box-shadow-lg">
              <Label className="font-weight-400 font-size-sm text-green-light d-block mt-md">
                A quality description covers the following:
              </Label>
              <TextList
                items={[
                  "Describes everything the brand will receive when buying the content package",
                  "Allows you to stand out amongst other creators offering the same content package",
                  "More than 30 Characters will provide added value",
                ]}
                listType="ul"
                className="font-weight-500 font-size-xs text-foreground"
                forceBullets={true}
              />
            </Container>
            <Label className="font-weight-700 font-size-lg text-foreground d-block mt-xl">
              Examples
            </Label>
            <Container className="w-100 flex flex-col pl-xl pr-xl bg-card border-green-light border-radius-xl mt-xl pb-xl box-shadow-lg">
              <Label className="font-weight-700 font-size-lg text-foreground d-block mt-xl text-center">
                TikTok Video
              </Label>
              <Label className="font-weight-400 font-size-sm text-foreground d-block mt-md">
                A fun video of me applying makeup while promoting your products
                featuring a trending song and subtitles. All content will be
                sent to you prior to posting.
              </Label>
            </Container>
            <Container className="w-100 flex flex-col pl-xl pr-xl bg-card border-green-light border-radius-xl mt-xl pb-xl box-shadow-lg">
              <Label className="font-weight-700 font-size-lg text-foreground d-block mt-xl text-center">
                UGC Product Photo
              </Label>
              <Label className="font-weight-400 font-size-sm text-foreground d-block mt-md">
                A high-quality photo of your product, edited in Adobe Lightroom,
                in addition to the raw files being provided.
              </Label>
            </Container>
            <CustomButton
              className="font-weight-400 font-size-md border-radius-xl bg-foreground text-white p-xl mt-xl mb-xl box-shadow-lg"
              onClick={() => setShowDescriptionHelp(false)}
            >
              Continue
            </CustomButton>
          </Container>
        </Popup>
      )}
    </>
  );
};
