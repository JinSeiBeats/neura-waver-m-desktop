import React, { useRef } from "react";
import { Label, IconButton, Container, Image } from "../../atoms";
import { SignUpStepFrame, TextButtonWithIcon } from "../../molecules";
import { PlusSquare, X } from "lucide-react";

/**
 * Organism: ImageUpload
 * Allows users to upload up to 6 images, preview them, and remove them. Used in the sign-up flow.
 */

/**
 * Uploaded image data
 * @param url - Image URL
 * @param name - Image name
 */
export interface UploadedImage {
  url: string;
  name: string;
}

/**
 * Props for ImageUpload
 * @param onProceed - Handler for proceed button
 * @param onBack - Handler for back button
 * @param style - Custom style
 * @param onFilesSelect - Handler for file selection
 * @param images - List of uploaded images
 * @param onRemoveImage - Handler to remove an image
 */
export interface ImageUploadProps {
  onProceed?: () => void;
  onBack?: () => void;
  style?: React.CSSProperties;
  onFilesSelect: (files: File[]) => void;
  images: UploadedImage[];
  onRemoveImage: (index: number) => void;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  onProceed,
  onBack,
  style,
  onFilesSelect,
  images,
  onRemoveImage,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const maxImages = 6;

  // Open file dialog
  const handleButtonClick = () => {
    inputRef.current?.click();
  };

  // Handle file input change
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length > 0) {
      onFilesSelect(files.slice(0, maxImages - images.length));
    }
    // Reset input so the same file can be selected again
    e.target.value = "";
  };

  return (
    <SignUpStepFrame
      onBack={onBack}
      onProceed={onProceed}
      proceedDisabled={images.length === 0}
      style={style}
      size="xl"
    >
      <Label className="font-weight-500 font-size-xl mb-xl text-foreground d-block">
        Upload up to 6 photos of yourself and your content
      </Label>
      <Container className="w-full flex flex-col items-center justify-center">
        <Container
          className={`w-full flex flex-col items-center justify-center rounded-xl p-8 transition-colors${images.length > 0 ? "" : " border-2 border-dashed border-border"}`}
          style={{ minHeight: 200 }}
        >
          {/* Image previews */}
          {images.length > 0 && (
            <Container className="grid grid-cols-3 grid-rows-2 gap-4 justify-center mb-6">
              {images.map((img, idx) => (
                <Container
                  key={img.url + idx}
                  className="relative group aspect-square w-48 h-48"
                >
                  <Image
                    src={img.url}
                    alt={img.name}
                    className="object-cover border-radius-xl box-shadow-md w-full h-full absolute inset-0"
                  />
                  <IconButton
                    icon={<X size={24} color="#000000" />}
                    onClick={() => onRemoveImage(idx)}
                    className="position-absolute bg-white border-radius-full border-black-100"
                    style={{ top: 0, right: 0 }}
                  />
                </Container>
              ))}
            </Container>
          )}
          {/* Upload button if not at max images */}
          {images.length < maxImages && (
            <Container>
              <input
                type="file"
                accept="image/*"
                ref={inputRef}
                onChange={handleFileChange}
                className="hidden"
                multiple
                disabled={images.length >= maxImages}
              />
              <TextButtonWithIcon
                text={`Upload Photo${maxImages > 1 ? "s" : ""}`}
                icon={<PlusSquare size={24} color="#000000" />}
                onClick={handleButtonClick}
                disabled={images.length >= maxImages}
                iconPosition="right"
                className="bg-white p-sm focus:outline-none focus:ring-2 focus:ring-primary border-black-100 border-radius-xl"
                textClassName="font-weight-500 font-size-md text-foreground"
              />
            </Container>
          )}
          {/* No images uploaded message */}
          {images.length === 0 && (
            <Label className="font-weight-500 font-size-md text-foreground mt-xl">
              No images uploaded yet.
            </Label>
          )}
        </Container>
      </Container>
    </SignUpStepFrame>
  );
};
