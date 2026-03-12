"use client";

import React, { useState } from "react";
import { EditableTextField } from "../atoms/EditableTextField";
import { FileUploadZone } from "../atoms/FileUploadZone";
import { CustomCard } from "../atoms/CustomCard";
import { CustomButton } from "../atoms/CustomButton";
import { OfferToCreatorDialog, CreatorOption } from "./OfferToCreatorDialog";
import { ContentSummary } from "./ContentSummary";
import { OrderApplications, OrderApplication } from "./OrderApplications";
import { Trash2, Send, FileText, Edit2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "../../lib/utils";

export interface OrderDetailData {
  title: string;
  description: string;
  budget: number;
  currency: string;
  deliveryDate: string;
  reviewDate?: string;
  uploadDate?: string;
  orderProfileImage?: string;
  requirements: string[];
  dosAndDonts: { dos: string[]; donts: string[] };
  hashtags: string[];
  links: string[];
  assets: { name: string; url?: string }[];
  // Business info for collapsed header
  businessName?: string;
  businessRating?: number;
  businessLocation?: string;
  contentType?: "UGC" | "IG" | "Instagram";
}

export interface OrderDetailEditorProps {
  data: OrderDetailData;
  onFieldUpdate: (field: keyof OrderDetailData, value: any) => Promise<void>;
  onSaveAsTemplate: () => void;
  onPublishToMarketplace: () => void;
  onSendOfferToCreator?: (creatorId: string) => void;
  onDelete?: () => void;
  onEditContent?: () => void;
  onApply?: () => void;
  onWithdraw?: () => void;
  availableCreators?: CreatorOption[];
  viewMode: "business" | "creator";
  orderStatus: string;
  orderId: string;
  isSaving?: boolean;
  className?: string;
  // Applications props
  applications?: OrderApplication[];
  applicationsLoading?: boolean;
  onViewCreatorProfile?: (creatorId: string) => void;
  onApproveApplication?: (applicationId: string) => void;
  onRejectApplication?: (applicationId: string) => void;
}

export const OrderDetailEditor: React.FC<OrderDetailEditorProps> = ({
  data,
  onFieldUpdate,
  onSaveAsTemplate,
  onPublishToMarketplace,
  onSendOfferToCreator,
  onDelete,
  onEditContent,
  onApply,
  onWithdraw,
  availableCreators = [],
  viewMode,
  orderStatus,
  orderId,
  isSaving = false,
  className,
  applications = [],
  applicationsLoading = false,
  onViewCreatorProfile,
  onApproveApplication,
  onRejectApplication,
}) => {
  const [isOfferDialogOpen, setIsOfferDialogOpen] = useState(false);
  const [reviewDateInput, setReviewDateInput] = useState("");
  const [uploadDateInput, setUploadDateInput] = useState("");
  const isEditable =
    viewMode === "business" &&
    ["DRAFT", "OPEN", "PENDING"].includes(orderStatus);
  const canPublish =
    viewMode === "business" &&
    ["DRAFT", "OPEN", "TEMPLATE"].includes(orderStatus);

  // Initialize date inputs when data changes
  React.useEffect(() => {
    if (data.reviewDate) {
      setReviewDateInput(
        new Date(data.reviewDate).toLocaleDateString("de-DE", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }),
      );
    } else {
      setReviewDateInput("");
    }
  }, [data.reviewDate]);

  React.useEffect(() => {
    const dateValue = data.uploadDate || data.deliveryDate;
    if (dateValue) {
      setUploadDateInput(
        new Date(dateValue).toLocaleDateString("de-DE", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }),
      );
    } else {
      setUploadDateInput("");
    }
  }, [data.uploadDate, data.deliveryDate]);

  // Debug logging for creators prop
  React.useEffect(() => {
    const favoriteCount = availableCreators.filter((c) => c.isFavorite).length;
    console.log("[OrderDetailEditor] Received availableCreators:", {
      total: availableCreators.length,
      favorites: favoriteCount,
      favoriteCreators: availableCreators
        .filter((c) => c.isFavorite)
        .map((c) => ({ id: c.id, name: c.name })),
    });
  }, [availableCreators]);

  const handleListItemAdd = async (
    field: "requirements" | "hashtags" | "links",
    value: string = "",
  ) => {
    if (field === "requirements" || field === "links") {
      // Don't add empty items for requirements and links - let user fill them in
      const currentList = data[field] as string[];
      await onFieldUpdate(field, [...currentList, value]);
    } else if (field === "hashtags" && value.trim()) {
      // For hashtags, only add if value is provided
      const currentList = data[field] as string[];
      await onFieldUpdate(field, [...currentList, value.trim()]);
    }
  };

  const handleDosAdd = async (value: string = "") => {
    await onFieldUpdate("dosAndDonts", {
      ...data.dosAndDonts,
      dos: [...data.dosAndDonts.dos, value],
    });
  };

  const handleDontsAdd = async (value: string = "") => {
    await onFieldUpdate("dosAndDonts", {
      ...data.dosAndDonts,
      donts: [...data.dosAndDonts.donts, value],
    });
  };

  const handleDosRemove = async (index: number) => {
    await onFieldUpdate("dosAndDonts", {
      ...data.dosAndDonts,
      dos: data.dosAndDonts.dos.filter((_, i) => i !== index),
    });
  };

  const handleDontsRemove = async (index: number) => {
    await onFieldUpdate("dosAndDonts", {
      ...data.dosAndDonts,
      donts: data.dosAndDonts.donts.filter((_, i) => i !== index),
    });
  };

  const handleListItemRemove = async (
    field: "requirements" | "hashtags" | "links",
    index: number,
  ) => {
    const currentList = data[field] as string[];
    await onFieldUpdate(
      field,
      currentList.filter((_, i) => i !== index),
    );
  };

  const handleFilesSelected = async (files: File[]) => {
    // Pass File objects to parent - parent will handle upload and return asset objects with URLs
    await onFieldUpdate("assets", [...data.assets, ...files]);
  };

  const handleFileRemove = async (index: number) => {
    await onFieldUpdate(
      "assets",
      data.assets.filter((_, i) => i !== index),
    );
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Order Header with Picture */}
      <CustomCard
        className="p-6 bg-card border rounded-lg shadow-sm"
        style={{ borderColor: "var(--color-primary)" }}
      >
        <div className="flex items-start gap-6 mb-6">
          {/* Order Picture - Uploadable */}
          <div className="relative group">
            <div
              className="w-32 h-32 rounded-lg overflow-hidden bg-muted flex items-center justify-center border-2 img-glow-interactive"
              style={{ borderColor: "var(--color-primary)" }}
            >
              {data.orderProfileImage ? (
                <img
                  src={data.orderProfileImage}
                  alt="Order"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-4xl text-nav-accent-dim">📦</span>
              )}
            </div>
            {isEditable && (
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg cursor-pointer">
                <label className="cursor-pointer flex flex-col items-center gap-1 text-white">
                  <span className="text-2xl">📷</span>
                  <span className="text-xs">Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        // This will be handled by the parent component
                        // which has access to the storage service
                        await onFieldUpdate("orderProfileImage", file);
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            )}
          </div>

          {/* Order Info Section */}
          <div className="flex-1">
            {/* Editable Order Title */}
            <EditableTextField
              value={data.title}
              onSave={(value) => onFieldUpdate("title", value)}
              placeholder="Order name"
              disabled={!isEditable}
              className="text-2xl font-bold mb-2"
            />

            {/* Creator Info - Only show when order is offered to/applied by specific creator */}
            {(data as any).creator &&
              (orderStatus === "PENDING" ||
                orderStatus === "ACCEPTED" ||
                orderStatus === "IN_PROGRESS") && (
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className="w-8 h-8 rounded-full overflow-hidden bg-muted border"
                    style={{ borderColor: "var(--color-primary)" }}
                  >
                    {(data as any).creator.image ? (
                      <img
                        src={(data as any).creator.image}
                        alt={(data as any).creator.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs">
                        {(data as any).creator.name?.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">
                        {(data as any).creator.name}
                      </span>
                      {(data as any).creator.rating && (
                        <span className="flex items-center gap-1 text-xs">
                          ⭐ {(data as any).creator.rating}
                        </span>
                      )}
                    </div>
                    {(data as any).creator.location && (
                      <span className="text-xs text-nav-accent-dim">
                        {(data as any).creator.location}
                      </span>
                    )}
                  </div>
                </div>
              )}

            <div className="flex items-center gap-2 text-sm text-nav-accent-dim">
              <span>📷</span>
              <span>
                {(data as any).contentSelection?.campaignType === "ugc"
                  ? "UGC"
                  : "IG"}
              </span>
            </div>
          </div>

          {/* Price and Date */}
          <div className="text-right">
            <div className="text-2xl font-bold">
              {data.budget > 0 ? `${data.budget}€` : "50€"}
            </div>
            {data.deliveryDate && (
              <div className="text-sm text-nav-accent-dim">
                due in {new Date(data.deliveryDate).toLocaleDateString("de-DE")}
              </div>
            )}
          </div>
        </div>

        {/* Content, Datum, Preis Mini Containers */}
        <div className="grid grid-cols-3 gap-4">
          {/* Content Mini Container - Clickable */}
          <div
            onClick={isEditable ? onEditContent : undefined}
            className={cn(
              "p-4 bg-muted/30 rounded-lg border",
              isEditable &&
                "cursor-pointer hover:bg-muted/50 hover:border-primary/50 transition-colors",
            )}
            style={{ borderColor: "var(--color-primary)" }}
          >
            <h3 className="font-semibold mb-3 text-sm flex items-center justify-between">
              Content
              {isEditable && (
                <span className="text-xs text-nav-accent-dim">✏️</span>
              )}
            </h3>
            <div className="space-y-1 text-sm">
              {(data as any).contentSelection?.campaignType === "instagram" ? (
                <>
                  {/* Instagram Posts */}
                  {(data as any).contentSelection?.instagramPosts?.photo >
                    0 && (
                    <div>
                      {(data as any).contentSelection.instagramPosts.photo}x
                      Photo Post
                    </div>
                  )}
                  {(data as any).contentSelection?.instagramPosts?.video >
                    0 && (
                    <div>
                      {(data as any).contentSelection.instagramPosts.video}x
                      Video Post
                    </div>
                  )}
                  {(data as any).contentSelection?.instagramPosts?.carousel >
                    0 && (
                    <div>
                      {(data as any).contentSelection.instagramPosts.carousel}x
                      Carousel
                    </div>
                  )}
                  {/* Instagram Reels */}
                  {(data as any).contentSelection?.instagramReels?.under30sec >
                    0 && (
                    <div>
                      {(data as any).contentSelection.instagramReels.under30sec}
                      x Reel &lt;30s
                    </div>
                  )}
                  {(data as any).contentSelection?.instagramReels
                    ?.between31And60sec > 0 && (
                    <div>
                      {
                        (data as any).contentSelection.instagramReels
                          .between31And60sec
                      }
                      x Reel 31-60s
                    </div>
                  )}
                  {(data as any).contentSelection?.instagramReels
                    ?.between61And90sec > 0 && (
                    <div>
                      {
                        (data as any).contentSelection.instagramReels
                          .between61And90sec
                      }
                      x Reel 61-90s
                    </div>
                  )}
                  {/* Instagram Stories */}
                  {(data as any).contentSelection?.instagramStories?.photo >
                    0 && (
                    <div>
                      {(data as any).contentSelection.instagramStories.photo}x
                      Story Photo
                    </div>
                  )}
                  {(data as any).contentSelection?.instagramStories?.video >
                    0 && (
                    <div>
                      {(data as any).contentSelection.instagramStories.video}x
                      Story Video
                    </div>
                  )}
                  {(data as any).contentSelection?.instagramStories?.series >
                    0 && (
                    <div>
                      {(data as any).contentSelection.instagramStories.series}x
                      Story Series
                    </div>
                  )}
                  {(data as any).contentSelection?.instagramStories
                    ?.bildRepost > 0 && (
                    <div>
                      {
                        (data as any).contentSelection.instagramStories
                          .bildRepost
                      }
                      x Story Repost
                    </div>
                  )}
                </>
              ) : (data as any).contentSelection?.campaignType === "ugc" ? (
                <>
                  {(data as any).contentSelection?.ugcVideos?.video > 0 && (
                    <div>
                      {(data as any).contentSelection.ugcVideos.video}x UGC
                      Video
                    </div>
                  )}
                  {(data as any).contentSelection?.ugcPhotos?.photo > 0 && (
                    <div>
                      {(data as any).contentSelection.ugcPhotos.photo}x UGC
                      Photo
                    </div>
                  )}
                </>
              ) : (
                <div className="text-nav-accent-dim italic text-xs">
                  No content selected
                </div>
              )}
            </div>
          </div>

          {/* Datum Mini Container - Editable */}
          <div
            className="p-4 bg-muted/30 rounded-lg border"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <h3 className="font-semibold mb-3 text-sm">Datum</h3>
            <div className="space-y-3">
              <div>
                <label className="text-nav-accent-dim text-xs block mb-1">
                  Review bis
                </label>
                {isEditable ? (
                  <input
                    type="text"
                    value={reviewDateInput}
                    onChange={(e) => setReviewDateInput(e.target.value)}
                    onBlur={() => {
                      // Parse DD.MM.YYYY format on blur
                      const match = reviewDateInput.match(
                        /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/,
                      );
                      if (match) {
                        const [, day, month, year] = match;
                        const date = new Date(
                          parseInt(year),
                          parseInt(month) - 1,
                          parseInt(day),
                        );
                        if (!isNaN(date.getTime())) {
                          onFieldUpdate("reviewDate", date.toISOString());
                        } else {
                          // Invalid date - reset to original
                          setReviewDateInput(
                            data.reviewDate
                              ? new Date(data.reviewDate).toLocaleDateString(
                                  "de-DE",
                                  {
                                    day: "2-digit",
                                    month: "2-digit",
                                    year: "numeric",
                                  },
                                )
                              : "",
                          );
                        }
                      } else if (reviewDateInput === "") {
                        // Empty input is valid - clear the date
                        onFieldUpdate("reviewDate", "");
                      } else {
                        // Invalid format - reset to original
                        setReviewDateInput(
                          data.reviewDate
                            ? new Date(data.reviewDate).toLocaleDateString(
                                "de-DE",
                                {
                                  day: "2-digit",
                                  month: "2-digit",
                                  year: "numeric",
                                },
                              )
                            : "",
                        );
                      }
                    }}
                    placeholder="DD.MM.YYYY"
                    className="w-full text-sm px-3 py-2 border rounded bg-background focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                ) : (
                  <div className="text-sm">
                    {data.reviewDate
                      ? new Date(data.reviewDate).toLocaleDateString("de-DE", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "-"}
                  </div>
                )}
              </div>
              <div>
                <label className="text-nav-accent-dim text-xs block mb-1">
                  Upload bis
                </label>
                {isEditable ? (
                  <input
                    type="text"
                    value={uploadDateInput}
                    onChange={(e) => setUploadDateInput(e.target.value)}
                    onBlur={() => {
                      // Parse DD.MM.YYYY format on blur
                      const match = uploadDateInput.match(
                        /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/,
                      );
                      if (match) {
                        const [, day, month, year] = match;
                        const date = new Date(
                          parseInt(year),
                          parseInt(month) - 1,
                          parseInt(day),
                        );
                        if (!isNaN(date.getTime())) {
                          onFieldUpdate("uploadDate", date.toISOString());
                        } else {
                          // Invalid date - reset to original
                          const dateValue =
                            data.uploadDate || data.deliveryDate;
                          setUploadDateInput(
                            dateValue
                              ? new Date(dateValue).toLocaleDateString(
                                  "de-DE",
                                  {
                                    day: "2-digit",
                                    month: "2-digit",
                                    year: "numeric",
                                  },
                                )
                              : "",
                          );
                        }
                      } else if (uploadDateInput === "") {
                        // Empty input is valid - clear the date
                        onFieldUpdate("uploadDate", "");
                      } else {
                        // Invalid format - reset to original
                        const dateValue = data.uploadDate || data.deliveryDate;
                        setUploadDateInput(
                          dateValue
                            ? new Date(dateValue).toLocaleDateString("de-DE", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                              })
                            : "",
                        );
                      }
                    }}
                    placeholder="DD.MM.YYYY"
                    className="w-full text-sm px-3 py-2 border rounded bg-background focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                ) : (
                  <div className="text-sm">
                    {data.uploadDate || data.deliveryDate
                      ? new Date(
                          data.uploadDate || data.deliveryDate,
                        ).toLocaleDateString("de-DE", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "-"}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Preis Mini Container - Editable */}
          <div
            className="p-4 bg-muted/30 rounded-lg border"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <h3 className="font-semibold mb-3 text-sm">Preis</h3>
            <div className="space-y-2">
              {isEditable ? (
                <div className="relative">
                  <input
                    type="number"
                    value={data.budget > 0 ? data.budget : ""}
                    onChange={(e) =>
                      onFieldUpdate("budget", parseFloat(e.target.value) || 0)
                    }
                    placeholder="0"
                    min="0"
                    step="1"
                    className="w-full text-lg font-semibold px-3 py-2 pr-10 border rounded bg-background focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-lg font-semibold text-nav-accent-dim pointer-events-none">
                    €
                  </span>
                </div>
              ) : (
                <div className="text-lg font-semibold">
                  {data.budget > 0 ? `${data.budget}€` : "50€"}
                </div>
              )}
              <div className="text-nav-accent-dim text-xs">Inkl. MwSt.</div>
            </div>
          </div>
        </div>
      </CustomCard>

      {/* Product Description Card */}
      <CustomCard
        className="p-6 bg-card border rounded-lg shadow-sm"
        style={{ borderColor: "var(--color-primary)" }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Produkt</h2>
          {isEditable && (
            <button className="text-sm text-nav-accent-dim hover:text-foreground">
              🔗
            </button>
          )}
        </div>
        <EditableTextField
          label="Produktbeschreibung"
          value={data.description}
          onSave={(value) => onFieldUpdate("description", value)}
          placeholder="Produktbeschreibung"
          multiline
          disabled={!isEditable}
          className="min-h-[100px]"
        />
      </CustomCard>

      {/* Briefing Card */}
      <CustomCard
        id="section-briefing"
        className="p-6 bg-card border rounded-lg shadow-sm"
        style={{ borderColor: "var(--color-primary)" }}
      >
        <h2 className="text-xl font-semibold mb-4">Briefing</h2>
        <div className="space-y-2">
          {data.requirements.map((req, index) => (
            <div key={index} className="flex items-start gap-2 group">
              <span className="text-nav-accent-dim mt-1">•</span>
              <EditableTextField
                value={req}
                onSave={(value) => {
                  const newReqs = [...data.requirements];
                  newReqs[index] = value;
                  return onFieldUpdate("requirements", newReqs);
                }}
                placeholder="Enter requirement..."
                disabled={!isEditable}
                className="flex-1"
              />
              {isEditable && (
                <button
                  onClick={() => handleListItemRemove("requirements", index)}
                  className="opacity-0 group-hover:opacity-100 text-destructive hover:text-destructive/80 mt-2"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          {isEditable && (
            <CustomButton
              onClick={() => handleListItemAdd("requirements", "")}
              variant="outline"
              className="w-full mt-2"
            >
              + Add Requirement
            </CustomButton>
          )}
        </div>
      </CustomCard>

      {/* Do's and Don'ts Card */}
      <CustomCard
        id="section-dosdonts"
        className="p-6 bg-card border rounded-lg shadow-sm"
        style={{ borderColor: "var(--color-primary)" }}
      >
        <h2 className="text-xl font-semibold mb-4">Do's u. Dont's</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium text-sm mb-2 text-green-600 dark:text-green-400">
              ✓ Dos
            </h4>
            <div className="space-y-2">
              {data.dosAndDonts.dos.map((item, index) => (
                <div key={index} className="flex items-start gap-2 group">
                  <EditableTextField
                    value={item}
                    onSave={(value) => {
                      const newDos = [...data.dosAndDonts.dos];
                      newDos[index] = value;
                      return onFieldUpdate("dosAndDonts", {
                        ...data.dosAndDonts,
                        dos: newDos,
                      });
                    }}
                    placeholder="Enter a do..."
                    disabled={!isEditable}
                    className="flex-1"
                  />
                  {isEditable && (
                    <button
                      onClick={() => handleDosRemove(index)}
                      className="opacity-0 group-hover:opacity-100 text-destructive hover:text-destructive/80 mt-2"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
              {isEditable && (
                <CustomButton
                  onClick={() => handleDosAdd("")}
                  variant="outline"
                  className="w-full mt-2"
                >
                  + Add Do
                </CustomButton>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-medium text-sm mb-2 text-red-600 dark:text-red-400">
              ✗ Don'ts
            </h4>
            <div className="space-y-2">
              {data.dosAndDonts.donts.map((item, index) => (
                <div key={index} className="flex items-start gap-2 group">
                  <EditableTextField
                    value={item}
                    onSave={(value) => {
                      const newDonts = [...data.dosAndDonts.donts];
                      newDonts[index] = value;
                      return onFieldUpdate("dosAndDonts", {
                        ...data.dosAndDonts,
                        donts: newDonts,
                      });
                    }}
                    placeholder="Enter a don't..."
                    disabled={!isEditable}
                    className="flex-1"
                  />
                  {isEditable && (
                    <button
                      onClick={() => handleDontsRemove(index)}
                      className="opacity-0 group-hover:opacity-100 text-destructive hover:text-destructive/80 mt-2"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
              {isEditable && (
                <CustomButton
                  onClick={() => handleDontsAdd("")}
                  variant="outline"
                  className="w-full mt-2"
                >
                  + Add Don't
                </CustomButton>
              )}
            </div>
          </div>
        </div>
      </CustomCard>

      {/* Hashtags u Links Card */}
      <CustomCard
        id="section-hashtags"
        className="p-6 bg-card border rounded-lg shadow-sm"
        style={{ borderColor: "var(--color-primary)" }}
      >
        <h2 className="text-xl font-semibold mb-4">Hashtags u Links</h2>
        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-sm mb-2">Hashtags</h4>
            <div className="flex flex-wrap gap-2">
              {data.hashtags.map((tag, index) => (
                <div
                  key={index}
                  className="flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                >
                  <span>#{tag}</span>
                  {isEditable && (
                    <button
                      onClick={() => handleListItemRemove("hashtags", index)}
                      className="hover:text-destructive"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
            {isEditable && (
              <div className="flex gap-2 mt-2">
                <input
                  type="text"
                  placeholder="Enter hashtag..."
                  className="flex-1 px-3 py-2 border rounded-md bg-background"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const input = e.currentTarget;
                      const value = input.value.trim().replace(/^#/, "");
                      if (value) {
                        handleListItemAdd("hashtags", value);
                        input.value = "";
                      }
                    }
                  }}
                />
                <CustomButton
                  onClick={(e) => {
                    const input = e.currentTarget
                      .previousElementSibling as HTMLInputElement;
                    const value = input.value.trim().replace(/^#/, "");
                    if (value) {
                      handleListItemAdd("hashtags", value);
                      input.value = "";
                    }
                  }}
                  variant="outline"
                >
                  + Add Hashtag
                </CustomButton>
              </div>
            )}
          </div>

          <div>
            <h4 className="font-medium text-sm mb-2">Links</h4>
            <div className="space-y-2">
              {data.links.map((link, index) => (
                <div key={index} className="flex items-center gap-2 group">
                  <EditableTextField
                    value={link}
                    onSave={(value) => {
                      const newLinks = [...data.links];
                      newLinks[index] = value;
                      return onFieldUpdate("links", newLinks);
                    }}
                    placeholder="https://..."
                    disabled={!isEditable}
                    className="flex-1"
                  />
                  {isEditable && (
                    <button
                      onClick={() => handleListItemRemove("links", index)}
                      className="opacity-0 group-hover:opacity-100 text-destructive"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
              {isEditable && (
                <CustomButton
                  onClick={() => handleListItemAdd("links", "")}
                  variant="outline"
                  className="w-full"
                >
                  + Add Link
                </CustomButton>
              )}
            </div>
          </div>
        </div>
      </CustomCard>

      {/* Assets Card */}
      <CustomCard
        id="section-assets"
        className="p-6 bg-card border rounded-lg shadow-sm"
        style={{ borderColor: "var(--color-primary)" }}
      >
        <h2 className="text-xl font-semibold mb-4">Assets</h2>
        <FileUploadZone
          onFilesSelected={handleFilesSelected}
          onFileRemove={handleFileRemove}
          existingFiles={data.assets}
          disabled={!isEditable}
          maxFiles={10}
          maxSizeMB={50}
        />
      </CustomCard>

      {/* Bottom Action Buttons */}
      {/* Show editing buttons for new orders, drafts, and templates (NOT for published/OPEN orders) */}
      {(orderId === "new" || ["DRAFT", "TEMPLATE"].includes(orderStatus)) &&
        viewMode === "business" && (
          <CustomCard
            className="p-6 bg-card border rounded-lg shadow-sm"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <CustomButton
                  onClick={onDelete}
                  disabled={isSaving}
                  variant="destructive"
                  className="flex items-center gap-2 font-semibold"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </CustomButton>
              </div>

              <div className="flex items-center gap-3">
                <CustomButton
                  onClick={onSaveAsTemplate}
                  disabled={isSaving}
                  variant="secondary"
                  className="flex items-center gap-2 font-semibold bg-accent hover:bg-accent/90 text-accent-foreground"
                >
                  <FileText className="w-4 h-4" />
                  Save as Template
                </CustomButton>

                <CustomButton
                  onClick={() => setIsOfferDialogOpen(true)}
                  disabled={isSaving}
                  variant="secondary"
                  className="flex items-center gap-2 font-semibold bg-primary hover:bg-primary/90 text-white"
                >
                  <Send className="w-4 h-4" />
                  Offer
                </CustomButton>

                {canPublish && (
                  <CustomButton
                    onClick={onPublishToMarketplace}
                    disabled={isSaving}
                    variant="primary"
                    className="flex items-center gap-2 font-semibold bg-primary hover:bg-primary/90"
                  >
                    <Send className="w-4 h-4" />
                    Publish
                  </CustomButton>
                )}
              </div>
            </div>
          </CustomCard>
        )}

      {/* Zurückziehen button - for withdrawing offers/applications */}
      {orderStatus === "PENDING" && (
        <>
          {/* Business withdraws offer they sent to creator */}
          {viewMode === "business" &&
            (data as any).isBusinessInitiatedOffer && (
              <CustomCard
                className="p-6 bg-card border rounded-lg shadow-sm"
                style={{ borderColor: "var(--color-primary)" }}
              >
                <div className="flex items-center justify-center">
                  <CustomButton
                    onClick={onDelete} // In real app, this would be a separate onWithdrawOffer handler
                    disabled={isSaving}
                    variant="secondary"
                    className="flex items-center gap-2 font-semibold"
                  >
                    Zurückziehen
                  </CustomButton>
                </div>
              </CustomCard>
            )}

          {/* Creator withdraws application they sent to published job */}
          {viewMode === "creator" && (data as any).isCreatorApplication && (
            <CustomCard
              className="p-6 bg-card border rounded-lg shadow-sm"
              style={{ borderColor: "var(--color-primary)" }}
            >
              <div className="flex items-center justify-center">
                <CustomButton
                  onClick={onDelete} // In real app, this would be a separate onWithdrawApplication handler
                  disabled={isSaving}
                  variant="secondary"
                  className="flex items-center gap-2 font-semibold"
                >
                  Zurückziehen
                </CustomButton>
              </div>
            </CustomCard>
          )}
        </>
      )}

      {/* Order Applications (Business View - when order has status APPLICATION or OPEN with applications) */}
      {viewMode === "business" &&
        (orderStatus === "APPLICATION" ||
          (orderStatus === "OPEN" && applications.length > 0)) &&
        onViewCreatorProfile &&
        onApproveApplication &&
        onRejectApplication && (
          <OrderApplications
            applications={applications}
            loading={applicationsLoading}
            onViewProfile={onViewCreatorProfile}
            onApprove={onApproveApplication}
            onReject={onRejectApplication}
            disabled={isSaving}
            className="mb-6"
          />
        )}

      {/* Published Order - Business View (Edit + Withdraw) */}
      {orderStatus === "OPEN" && viewMode === "business" && (
        <CustomCard
          className="p-6 bg-card border rounded-lg shadow-sm"
          style={{ borderColor: "var(--color-primary)" }}
        >
          <div className="flex items-center justify-between gap-4">
            <CustomButton
              onClick={onWithdraw || onDelete}
              disabled={isSaving}
              variant="destructive"
              className="flex items-center gap-2 font-semibold"
            >
              <Trash2 className="w-4 h-4" />
              Withdraw
            </CustomButton>

            <CustomButton
              onClick={() => {
                // Scroll to top of form to edit order details
                const formElement = document.getElementById("section-product");
                if (formElement) {
                  formElement.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                  toast.info(
                    "Edit your order details above and changes will be saved automatically",
                  );
                }
              }}
              disabled={isSaving}
              variant="primary"
              className="flex items-center gap-2 font-semibold"
            >
              <Edit2 className="w-4 h-4" />
              Edit Details
            </CustomButton>
          </div>
        </CustomCard>
      )}

      {/* Published Order - Creator View (Apply Button) */}
      {orderStatus === "OPEN" && viewMode === "creator" && onApply && (
        <CustomCard
          className="p-6 bg-card border rounded-lg shadow-sm"
          style={{ borderColor: "var(--color-primary)" }}
        >
          <div className="flex items-center justify-center">
            <CustomButton
              onClick={onApply}
              disabled={isSaving}
              variant="primary"
              className="flex items-center gap-2 font-semibold text-lg px-8 py-3"
            >
              <Send className="w-5 h-5" />
              Apply for this Job
            </CustomButton>
          </div>
        </CustomCard>
      )}

      {/* Offer to Creator Dialog */}
      <OfferToCreatorDialog
        isOpen={isOfferDialogOpen}
        onClose={() => setIsOfferDialogOpen(false)}
        onSendOffer={(creatorId) => {
          onSendOfferToCreator?.(creatorId);
        }}
        creators={availableCreators}
      />
    </div>
  );
};
