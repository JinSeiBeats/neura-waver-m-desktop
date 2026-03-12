import React from "react";

export interface LogoProps {
  className?: string;
  width?: number;
  height?: number;
  showIcon?: boolean;
  iconSrc?: string;
  darkIconSrc?: string;
  iconSize?: number;
  /** Color theme ID for themed logo support */
  colorTheme?: string;
  /** Whether dark mode is active (for themed logo selection) */
  isDarkMode?: boolean;
  /** Use themed logo based on colorTheme and isDarkMode */
  useThemedLogo?: boolean;
}

/**
 * Get themed logo path based on theme and mode
 */
function getThemedLogoPath(colorTheme: string, isDarkMode: boolean): string {
  const mode = isDarkMode ? "dark" : "light";
  return `/icons/themes/${colorTheme}/${mode}/crowds-logo-${colorTheme}-${mode}.svg`;
}

export const Logo: React.FC<LogoProps> = ({
  className = "",
  width = 183,
  height = 38,
  showIcon = false,
  iconSrc = "/icons/crowds-logo.png",
  darkIconSrc = "/icons/crowds-logo-dark.png",
  iconSize,
  colorTheme = "rose",
  isDarkMode = false,
  useThemedLogo = false,
}) => {
  // Calculate icon size based on SVG height if not provided
  const calculatedIconSize = iconSize || height;

  // Get themed logo paths
  const themedLightPath = useThemedLogo
    ? getThemedLogoPath(colorTheme, false)
    : iconSrc;
  const themedDarkPath = useThemedLogo
    ? getThemedLogoPath(colorTheme, true)
    : darkIconSrc;

  // Handle image error by falling back to default
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement;
    const isDark = target.classList.contains("dark:block");
    target.src = isDark
      ? "/icons/crowds-logo-dark.svg"
      : "/icons/crowds-logo.png";
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {showIcon && (
        <>
          {/* Light mode icon */}
          <img
            src={themedLightPath}
            alt="Crowds"
            className="rounded-xl object-contain dark:hidden"
            style={{ width: calculatedIconSize, height: calculatedIconSize }}
            onError={handleImageError}
          />
          {/* Dark mode icon */}
          <img
            src={themedDarkPath}
            alt="Crowds"
            className="rounded-xl object-contain hidden dark:block"
            style={{ width: calculatedIconSize, height: calculatedIconSize }}
            onError={handleImageError}
          />
        </>
      )}
      <svg
        width={width}
        height={height}
        viewBox="0 0 183 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-primary"
      >
        <path
          d="M3.40661e-09 18.7733C5.42362e-09 7.60056 7.78748 1.40587e-09 18.3985 3.32146e-09C27.3478 4.93708e-09 34.2056 5.61291 36.3565 13.7439C36.5332 14.4108 36.0374 15.0659 35.3516 15.0659L29.9564 15.0659C29.5133 15.0659 29.1177 14.7848 28.9739 14.3631C27.3861 9.70358 23.3901 6.50265 18.4433 6.50265C12.1131 6.50265 7.33118 11.4486 7.33118 18.7747C7.33118 26.1007 12.1131 31.0918 18.5343 31.0918C23.6552 31.0918 27.6591 28.099 29.1282 23.2207C29.2601 22.7818 29.665 22.4835 30.1213 22.4835L35.4835 22.4835C36.1574 22.4835 36.648 23.1159 36.495 23.7763C34.5524 32.2016 27.5931 37.6408 18.4869 37.6408C7.78748 37.6395 1.38122e-09 29.9925 3.40661e-09 18.7733Z"
          fill="currentColor"
        />
        <path
          d="M53.4766 22.0458C53.4766 12.7639 59.9387 6.45215 69.2164 6.45215C78.4941 6.45215 84.9562 12.7639 84.9562 22.0458C84.9562 31.3277 78.4941 37.6394 69.2164 37.6394C59.9387 37.6394 53.4766 31.3741 53.4766 22.0458ZM69.2164 31.0956C74.1553 31.0956 77.6171 27.4757 77.6171 22.0458C77.6171 16.6158 74.1553 12.9959 69.2164 12.9959C64.2775 12.9959 60.8618 16.6623 60.8618 22.0458C60.8618 27.4293 64.3236 31.0956 69.2164 31.0956Z"
          fill="currentColor"
        />
        <path
          d="M84.0917 6.96289L89.2864 6.96289C89.7559 6.96289 90.17 7.27582 90.3006 7.72931L95.7116 26.5477L101.483 7.71207C101.618 7.26654 102.027 6.96422 102.491 6.96422L108.09 6.96422C108.551 6.96422 108.96 7.26654 109.097 7.71075L114.913 26.5491L120.279 7.73329C120.409 7.27848 120.823 6.96422 121.294 6.96422L126.487 6.96422C127.202 6.96422 127.709 7.66301 127.492 8.34722L118.61 36.3919C118.47 36.8321 118.064 37.1305 117.605 37.1305L112.406 37.1305C111.949 37.1305 111.542 36.8334 111.401 36.3945L105.314 17.36L99.18 36.3959C99.0389 36.8334 98.634 37.1291 98.1764 37.1291L92.9764 37.1291C92.5175 37.1291 92.1099 36.8308 91.9715 36.3906L83.0894 8.3459C82.8731 7.66169 83.3809 6.96289 84.0943 6.96289L84.0917 6.96289Z"
          fill="currentColor"
        />
        <path
          d="M126.078 22.0455C126.078 12.7636 132.309 6.45191 140.433 6.45191C143.497 6.45191 146.149 7.36419 148.239 9.01902C148.929 9.56533 149.942 9.06543 149.942 8.18233L149.942 1.06177C149.942 0.47568 150.414 0.000976567 150.997 0.000976567L156.041 0.000976568C156.624 0.000976568 157.096 0.47568 157.096 1.06177L157.096 36.0679C157.096 36.654 156.624 37.1287 156.041 37.1287L151.135 37.1287C150.552 37.1287 150.08 36.654 150.08 36.0679L150.08 35.8623C150.08 34.9792 149.067 34.4793 148.378 35.0256C146.27 36.6964 143.572 37.6392 140.433 37.6392C132.309 37.6392 126.078 31.3739 126.078 22.0455ZM141.772 31.049C146.664 31.049 150.126 27.4755 150.126 22.0455C150.126 16.6156 146.664 13.0421 141.772 13.0421C136.879 13.0421 133.417 16.662 133.417 22.0455C133.417 27.4291 136.879 31.049 141.772 31.049Z"
          fill="currentColor"
        />
        <path
          d="M159.844 26.2223L164.881 26.2223C165.392 26.2223 165.839 26.5909 165.92 27.0987C166.313 29.5942 168.391 31.2809 171.253 31.2809C173.376 31.2809 175.823 30.3527 175.823 28.2643C175.823 25.8046 172.822 25.5261 169.453 24.4123C165.16 23.02 159.714 21.8598 159.714 15.5481C159.714 10.0253 164.006 6.21973 170.237 6.21973C176.469 6.21973 180.8 9.66199 181.427 14.649C181.507 15.2762 181.007 15.8265 180.379 15.8265L175.353 15.8265C174.884 15.8265 174.462 15.5176 174.34 15.0627C173.949 13.5843 172.419 12.6242 170.514 12.6242C168.437 12.6242 166.914 13.7381 166.914 15.4088C166.914 17.4973 169.407 17.9149 172.638 18.936C177.3 20.3746 182.885 21.7205 182.885 28.0322C182.885 34.0191 177.854 37.639 170.884 37.639C163.914 37.639 159.314 33.4834 158.793 27.3812C158.74 26.7593 159.224 26.2223 159.844 26.2223Z"
          fill="currentColor"
        />
        <path
          d="M53.954 8.02703C53.954 7.44095 53.4819 6.96492 52.899 6.96492L46.2918 6.96492L46.2918 6.96094C42.313 6.96094 39.0859 10.2043 39.0859 14.2061L39.0859 36.0664C39.0859 36.6525 39.5581 37.1272 40.141 37.1272L45.2315 37.1272C45.8144 37.1272 46.2866 36.6525 46.2866 36.0664C46.2866 29.2588 46.2892 22.4525 46.2892 15.6448C46.2892 14.653 47.0897 13.8481 48.0762 13.8481L52.8937 13.8481C53.474 13.8481 53.9487 13.3708 53.9487 12.7887L53.9527 8.02571L53.954 8.02703Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
};
