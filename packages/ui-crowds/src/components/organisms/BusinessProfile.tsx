import React from "react";
import {
  Building2,
  MapPin,
  Globe,
  Users,
  Award,
  Star,
  Briefcase,
  Target,
  Mail,
} from "lucide-react";
import { ProfileHeader } from "../molecules/ProfileHeader";
import { ProfileGallerySection } from "./ProfileGallerySection";
import { ProfileReviewsSection } from "./ProfileReviewsSection";
import { ProfileGalleryItem } from "../molecules/ProfileGallery";
import { ServiceCard } from "../molecules/ServiceCard";
import { TagList } from "../atoms/TagList";
import { Container } from "../atoms/Container";
import { ProfileAvatar } from "../atoms/ProfileAvatar";
import { cn } from "../..";

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  linkedinUrl?: string;
}

export interface BusinessService {
  id: string;
  title: string;
  description: string;
  category: string;
  benefits: string[];
}

export interface BusinessProfileData {
  // Basic Info
  id: string;
  name: string;
  username?: string;
  logo?: string;
  coverImage?: string;
  description?: string;
  tagline?: string;
  location?: string;
  website?: string;
  industry?: string;
  founded?: string;

  // Business Details
  companySize?: string;
  specializations?: string[];
  values?: string[];
  targetCreators?: string[];

  // Portfolio & Projects
  portfolioItems?: Array<{
    id: string;
    type: "image" | "video";
    url: string;
    thumbnailUrl?: string;
    caption?: string;
    projectName?: string;
    client?: string;
  }>;

  // Team
  teamMembers?: TeamMember[];

  // Services offered to creators
  services?: BusinessService[];

  // Performance
  averageRating?: number;
  reviewCount?: number;
  projectsCompleted?: number;
  creatorsWorkedWith?: number;
}

export interface BusinessProfileProps {
  business: BusinessProfileData;
  isFavorite?: boolean;
  onFavoriteToggle?: () => void;
  onContactClick?: () => void;
  onServiceInquiry?: (serviceId: string) => void;
  onProfileGalleryItemClick?: (item: ProfileGalleryItem, index: number) => void;
  onTeamMemberClick?: (member: TeamMember) => void;
  className?: string;
}

/**
 * Organism: BusinessProfile
 * Complete business profile with company info, team, services, and portfolio
 */
export const BusinessProfile: React.FC<BusinessProfileProps> = ({
  business,
  isFavorite = false,
  onFavoriteToggle,
  onContactClick,
  onServiceInquiry,
  onProfileGalleryItemClick,
  onTeamMemberClick,
  className,
}) => {
  // Prepare verifications
  const verifications = [];
  if (business.founded) {
    verifications.push({
      type: "verified" as const,
      text: "Established Business",
      date: business.founded,
    });
  }

  // Prepare stats
  const stats = [];
  if (business.projectsCompleted) {
    stats.push({
      label: "Projects",
      value: business.projectsCompleted.toLocaleString(),
    });
  }
  if (business.creatorsWorkedWith) {
    stats.push({
      label: "Creators",
      value: business.creatorsWorkedWith.toLocaleString(),
    });
  }
  if (business.averageRating != null && business.reviewCount) {
    stats.push({
      label: "Rating",
      value: `${business.averageRating.toFixed(1)} (${business.reviewCount})`,
    });
  }

  // Prepare gallery items
  const galleryItems: ProfileGalleryItem[] =
    business.portfolioItems?.map((item) => ({
      id: item.id,
      type: item.type,
      url: item.url,
      thumbnailUrl: item.thumbnailUrl,
      caption:
        item.caption ||
        `${item.projectName}${item.client ? ` for ${item.client}` : ""}`,
    })) || [];

  return (
    <div className={cn("space-y-6", className)}>
      {/* Business Header */}
      <ProfileHeader
        name={business.name}
        username={business.username}
        avatar={business.logo}
        coverImage={business.coverImage}
        location={business.location}
        website={business.website}
        bio={business.description}
        verifications={verifications}
        stats={stats}
        isFavorite={isFavorite}
        onFavoriteToggle={onFavoriteToggle}
        onContactClick={onContactClick}
      />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - Company Details */}
        <div className="space-y-6">
          {/* Company Info */}
          <Container
            className="bg-card rounded-xl border p-6"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <h3 className="text-lg font-semibold text-secondary-accent mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-secondary-accent-soft" />
              Company Info
            </h3>

            <div className="space-y-3 text-sm">
              {business.industry && (
                <div>
                  <span className="text-nav-accent-dim">Industry:</span>
                  <span className="ml-2 font-medium text-nav-accent-dim">
                    {business.industry}
                  </span>
                </div>
              )}

              {business.founded && (
                <div>
                  <span className="text-nav-accent-dim">Founded:</span>
                  <span className="ml-2 font-medium text-nav-accent-dim">
                    {business.founded}
                  </span>
                </div>
              )}

              {business.companySize && (
                <div>
                  <span className="text-nav-accent-dim">Company Size:</span>
                  <span className="ml-2 font-medium text-nav-accent-dim">
                    {business.companySize}
                  </span>
                </div>
              )}
            </div>

            {business.tagline && (
              <div className="mt-4 pt-4 border-t border-accent-dim">
                <p className="text-sm text-nav-accent-dim italic">
                  "{business.tagline}"
                </p>
              </div>
            )}
          </Container>

          {/* Specializations & Values */}
          <Container
            className="bg-card rounded-xl border p-6 space-y-4"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <TagList
              label="Specializations"
              tags={business.specializations || []}
              icon={Star}
              maxDisplay={8}
            />

            <TagList
              label="Company Values"
              tags={business.values || []}
              icon={Award}
              variant="secondary"
              maxDisplay={6}
            />

            <TagList
              label="Target Creators"
              tags={business.targetCreators || []}
              icon={Target}
              variant="outline"
              maxDisplay={6}
            />
          </Container>

          {/* Team Members */}
          {business.teamMembers && business.teamMembers.length > 0 && (
            <Container
              className="bg-card rounded-xl border p-6"
              style={{ borderColor: "var(--color-primary)" }}
            >
              <h3 className="text-lg font-semibold text-secondary-accent mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-secondary-accent-soft" />
                Team
              </h3>

              <div className="space-y-3">
                {business.teamMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent cursor-pointer transition-colors"
                    onClick={() => onTeamMemberClick?.(member)}
                  >
                    <ProfileAvatar
                      src={member.avatar}
                      alt={member.name}
                      size={40}
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-nav-accent-dim text-sm">
                        {member.name}
                      </h4>
                      <p className="text-xs text-nav-accent-dim">
                        {member.role}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Container>
          )}
        </div>

        {/* Right Column - Portfolio & Services */}
        <div className="lg:col-span-2 space-y-6">
          {/* Portfolio Gallery */}
          {galleryItems.length > 0 && (
            <ProfileGallerySection
              title="Project Portfolio"
              images={galleryItems.map((item) => ({
                src: item.thumbnailUrl || item.url,
                alt: item.caption || "Portfolio item",
                id: item.id,
              }))}
              onImageClick={(image, index) =>
                onProfileGalleryItemClick?.(galleryItems[index], index)
              }
            />
          )}

          {/* Services for Creators */}
          {business.services && business.services.length > 0 && (
            <Container
              className="bg-card rounded-xl border p-6"
              style={{ borderColor: "var(--color-primary)" }}
            >
              <h3 className="text-lg font-semibold text-secondary-accent mb-6 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-secondary-accent-soft" />
                Services for Creators
              </h3>

              <div className="grid gap-4">
                {business.services.map((service) => (
                  <Container
                    key={service.id}
                    className="border border-accent-dim rounded-lg p-4 hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-semibold text-nav-accent-dim">
                          {service.title}
                        </h4>
                        <p className="text-sm text-nav-accent-dim">
                          {service.category}
                        </p>
                      </div>
                      {onServiceInquiry && (
                        <button
                          onClick={() => onServiceInquiry(service.id)}
                          className="text-primary text-sm font-medium hover:text-primary/80 transition-colors"
                        >
                          Inquire
                        </button>
                      )}
                    </div>

                    <p className="text-sm text-nav-accent-dim mb-3">
                      {service.description}
                    </p>

                    {service.benefits && service.benefits.length > 0 && (
                      <div>
                        <h5 className="text-xs font-medium text-primary mb-2">
                          Benefits:
                        </h5>
                        <div className="flex flex-wrap gap-1">
                          {service.benefits.map((benefit, index) => (
                            <span
                              key={index}
                              className="text-xs bg-primary/10 text-primary px-2 py-1 rounded"
                            >
                              {benefit}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </Container>
                ))}
              </div>
            </Container>
          )}

          {/* Contact Section */}
          <Container
            className="bg-card rounded-xl border p-6"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <h3 className="text-lg font-semibold text-secondary-accent mb-4 flex items-center gap-2">
              <Mail className="w-5 h-5 text-secondary-accent-soft" />
              Get in Touch
            </h3>

            <p className="text-nav-accent-dim mb-6">
              Ready to collaborate? We'd love to work with talented creators
              like you.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              {onContactClick && (
                <button
                  onClick={onContactClick}
                  className="flex-1 bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors"
                >
                  Start a Conversation
                </button>
              )}

              {business.website && (
                <a
                  href={
                    business.website.startsWith("http")
                      ? business.website
                      : `https://${business.website}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-secondary text-secondary-foreground px-4 py-2 rounded-lg font-medium hover:bg-secondary/80 transition-colors text-center"
                >
                  Visit Website
                </a>
              )}
            </div>
          </Container>

          {/* Reviews Section */}
          <ProfileReviewsSection
            reviewStats={{
              overallRating: business.averageRating || 0,
              breakdown: [],
            }}
            reviews={[]}
            className="max-w-none min-h-0"
          />
        </div>
      </div>
    </div>
  );
};
