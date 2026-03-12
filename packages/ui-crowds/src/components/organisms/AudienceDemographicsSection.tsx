import React from "react";
import { cn } from "@/lib/utils";
import { Container } from "../atoms";

export interface LocationData {
  code: string;
  name: string;
  percentage: number;
  count: number;
}

export interface AgeData {
  range: string;
  percentage: number;
  count: number;
}

export interface GenderData {
  male: number;
  female: number;
  other?: number;
}

export interface AudienceDemographicsSectionProps {
  title?: string;
  locations?: LocationData[];
  ages?: AgeData[];
  gender?: GenderData;
  totalFollowers?: number;
  className?: string;
}

const formatPercentage = (value: number): string => {
  return value.toFixed(1).replace(/\.0$/, "") + "%";
};

/**
 * Location Bar Chart - Horizontal bars showing top countries
 */
const LocationChart: React.FC<{ data: LocationData[] }> = ({ data }) => {
  const maxPercentage = Math.max(...data.map((d) => d.percentage));

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium text-primary">Top Locations</h4>
      <div className="space-y-2">
        {data.slice(0, 5).map((location) => (
          <div key={location.code} className="flex items-center gap-3">
            <span className="w-16 text-xs text-nav-accent-dim truncate">
              {location.name}
            </span>
            <div className="flex-1 h-4 bg-accent/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-500"
                style={{
                  width: `${(location.percentage / maxPercentage) * 100}%`,
                }}
              />
            </div>
            <span className="w-12 text-xs text-nav-accent-dim text-right">
              {formatPercentage(location.percentage)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Age Histogram - Vertical bars showing age distribution
 */
const AgeChart: React.FC<{ data: AgeData[] }> = ({ data }) => {
  const maxPercentage = Math.max(...data.map((d) => d.percentage));

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium text-primary">Age Distribution</h4>
      <div className="flex items-end justify-between gap-2 h-32">
        {data.map((age) => (
          <div
            key={age.range}
            className="flex-1 flex flex-col items-center gap-1"
          >
            <span className="text-xs text-nav-accent-dim">
              {formatPercentage(age.percentage)}
            </span>
            <div className="w-full bg-accent/30 rounded-t-md overflow-hidden flex-1 relative">
              <div
                className="absolute bottom-0 left-0 right-0 bg-primary rounded-t-md transition-all duration-500"
                style={{
                  height: `${(age.percentage / maxPercentage) * 100}%`,
                }}
              />
            </div>
            <span className="text-xs text-nav-accent-dim whitespace-nowrap">
              {age.range}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Gender Pie Chart - Semi-circle visualization
 */
const GenderChart: React.FC<{ data: GenderData }> = ({ data }) => {
  const total = data.male + data.female + (data.other || 0);
  const femaleAngle = (data.female / total) * 180;
  const maleAngle = (data.male / total) * 180;

  // Calculate the SVG path for the pie segments
  const radius = 50;
  const centerX = 50;
  const centerY = 50;

  const polarToCartesian = (angle: number): { x: number; y: number } => {
    const radians = ((180 - angle) * Math.PI) / 180;
    return {
      x: centerX + radius * Math.cos(radians),
      y: centerY - radius * Math.sin(radians),
    };
  };

  const createArc = (startAngle: number, endAngle: number): string => {
    const start = polarToCartesian(startAngle);
    const end = polarToCartesian(endAngle);
    const largeArcFlag = endAngle - startAngle > 90 ? 1 : 0;

    return `M ${centerX} ${centerY} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
  };

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium text-primary">Gender</h4>
      <div className="flex items-center justify-center">
        <svg viewBox="0 0 100 60" className="w-40 h-24">
          {/* Female segment */}
          <path
            d={createArc(0, femaleAngle)}
            fill="rgb(244 114 182)"
            className="transition-all duration-500"
          />
          {/* Male segment */}
          <path
            d={createArc(femaleAngle, 180)}
            fill="rgb(59 130 246)"
            className="transition-all duration-500"
          />
        </svg>
      </div>
      <div className="flex justify-center gap-6">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-pink-400" />
          <span className="text-xs text-nav-accent-dim">
            Female {data.female}%
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-blue-500" />
          <span className="text-xs text-nav-accent-dim">Male {data.male}%</span>
        </div>
      </div>
    </div>
  );
};

/**
 * Organism: AudienceDemographicsSection
 * Displays audience demographic data with visual charts
 */
export const AudienceDemographicsSection: React.FC<
  AudienceDemographicsSectionProps
> = ({
  title = "Audience Demographics",
  locations,
  ages,
  gender,
  totalFollowers,
  className,
}) => {
  const hasData =
    (locations && locations.length > 0) || (ages && ages.length > 0) || gender;

  if (!hasData) {
    return null;
  }

  return (
    <Container
      className={cn("bg-card rounded-xl border border-border p-6", className)}
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-secondary-accent">{title}</h3>
        {totalFollowers && (
          <span className="text-sm text-nav-accent-dim">
            Based on {totalFollowers.toLocaleString()} followers
          </span>
        )}
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {locations && locations.length > 0 && (
          <LocationChart data={locations} />
        )}
        {ages && ages.length > 0 && <AgeChart data={ages} />}
        {gender && <GenderChart data={gender} />}
      </div>
    </Container>
  );
};
