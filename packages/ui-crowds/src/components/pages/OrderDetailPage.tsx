"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  OrderDetailEditor,
  OrderDetailData,
} from "../organisms/OrderDetailEditor";
import { OrderStepsSidebar, OrderStep } from "../organisms/OrderStepsSidebar";
import {
  MarketingContainer,
  MarketingImage,
  TopProfile,
} from "../organisms/MarketingContainer";
import { OrderChatSection } from "../organisms/OrderChatSection";
import { OrderActionButtons } from "../organisms/OrderActionButtons";
import { CreatorOption } from "../organisms/OfferToCreatorDialog";
import {
  ContentSelectionDialog,
  ContentSelectionData,
} from "../organisms/ContentSelectionDialog";
import { OrderApplication } from "../organisms/OrderApplications";
import { CollapsedOrderHeader } from "../organisms/CollapsedOrderHeader";
import {
  ContentReviewSection,
  UploadedContent,
} from "../organisms/ContentReviewSection";
import { OrderReviewForm } from "../organisms/OrderReviewForm";
import { cn } from "../../lib/utils";
import { Filter, X, TrendingUp } from "lucide-react";

export interface OrderDetailPageProps {
  orderId: string;
  initialData: OrderDetailData;
  orderStatus: string;
  viewMode: "business" | "creator";
  onFieldUpdate: (field: keyof OrderDetailData, value: any) => Promise<void>;
  onSaveAsTemplate: () => Promise<void>;
  onPublishToMarketplace: () => Promise<void>;
  onSendOfferToCreator?: (creatorId: string) => Promise<void>;
  onDelete?: () => Promise<void>;
  onApply?: () => Promise<void>;
  onWithdraw?: () => Promise<void>;
  availableCreators?: CreatorOption[];
  topProfiles?: TopProfile[];
  marketingImages?: MarketingImage[];
  // Chat props
  orderChatId?: string | null;
  isChatLoading?: boolean;
  renderChatMessages?: (chatId: string) => React.ReactNode;
  renderChatInput?: (chatId: string) => React.ReactNode;
  // Action button props
  onAcceptOffer?: () => Promise<void>;
  onRejectOffer?: () => Promise<void>;
  onCounterOffer?: () => Promise<void>;
  className?: string;
  // Applications props
  applications?: OrderApplication[];
  applicationsLoading?: boolean;
  onViewCreatorProfile?: (creatorId: string) => void;
  onApproveApplication?: (applicationId: string) => void;
  onRejectApplication?: (applicationId: string) => void;
  // Content Review props
  uploadedContent?: UploadedContent[];
  isContentUploading?: boolean;
  onContentUpload?: (files: File[]) => Promise<void>;
  onContentSendForReview?: (contentId: string) => Promise<void>;
  onContentApprove?: (contentId: string) => Promise<void>;
  onContentReject?: (contentId: string, reason?: string) => Promise<void>;
  onContentDelete?: (contentId: string) => Promise<void>;
  // Review props for completed orders
  creatorId?: string;
  creatorName?: string;
  existingReview?: { rating: number; content: string };
  onReviewSubmit?: (data: { rating: number; content: string }) => Promise<void>;
}

export const OrderDetailPage: React.FC<OrderDetailPageProps> = ({
  orderId,
  initialData,
  orderStatus,
  viewMode,
  onFieldUpdate,
  onSaveAsTemplate,
  onPublishToMarketplace,
  onSendOfferToCreator,
  onDelete,
  onApply,
  onWithdraw,
  availableCreators = [],
  topProfiles = [],
  marketingImages = [],
  // Chat props
  orderChatId,
  isChatLoading = false,
  renderChatMessages,
  renderChatInput,
  // Action button props
  onAcceptOffer,
  onRejectOffer,
  onCounterOffer,
  className,
  // Applications props
  applications = [],
  applicationsLoading = false,
  onViewCreatorProfile,
  onApproveApplication,
  onRejectApplication,
  // Content Review props
  uploadedContent = [],
  isContentUploading = false,
  onContentUpload,
  onContentSendForReview,
  onContentApprove,
  onContentReject,
  onContentDelete,
  // Review props
  creatorId,
  creatorName,
  existingReview,
  onReviewSubmit,
}) => {
  const [isSaving, setIsSaving] = useState(false);
  const [steps, setSteps] = useState<OrderStep[]>([]);
  const [isContentDialogOpen, setIsContentDialogOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isStepsOpen, setIsStepsOpen] = useState(false);
  const [isMarketingOpen, setIsMarketingOpen] = useState(false);

  // Smooth drag state for drawers
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(
    null,
  );
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [draggingDrawer, setDraggingDrawer] = useState<
    "steps" | "marketing" | null
  >(null);

  // Ref for main content to attach native event listeners
  const mainContentRef = useRef<HTMLDivElement>(null);
  const stepsDrawerRef = useRef<HTMLDivElement>(null);
  const marketingDrawerRef = useRef<HTMLDivElement>(null);

  // Detect mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Add native event listener with passive:false to prevent browser back gesture on main content
  useEffect(() => {
    const element = mainContentRef.current;
    if (!element || !isMobile) return;

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging || touchStart === null) return;

      const currentTouch = e.touches[0].clientX;
      const diff = currentTouch - touchStart.x;

      // Prevent browser back gesture when dragging horizontally
      if (!isStepsOpen && !isMarketingOpen) {
        if (diff > 0 || diff < 0) {
          e.preventDefault();
        }
      }
    };

    element.addEventListener("touchmove", handleTouchMove, { passive: false });
    return () => element.removeEventListener("touchmove", handleTouchMove);
  }, [isMobile, isDragging, touchStart, isStepsOpen, isMarketingOpen]);

  // Add native event listeners for drawer elements to prevent browser gestures when closing drawers
  useEffect(() => {
    if (!isMobile) return;

    const stepsElement = stepsDrawerRef.current;
    const marketingElement = marketingDrawerRef.current;

    let startX = 0;
    let startY = 0;

    const handleDrawerTouchStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };

    const handleDrawerTouchMove = (e: TouchEvent) => {
      const currentX = e.touches[0].clientX;
      const currentY = e.touches[0].clientY;
      const diffX = Math.abs(currentX - startX);
      const diffY = Math.abs(currentY - startY);

      // If horizontal movement is greater than vertical, it's a swipe gesture
      // Prevent browser back gesture for horizontal swipes
      if (diffX > diffY && diffX > 10) {
        e.preventDefault();
      }
    };

    if (stepsElement) {
      stepsElement.addEventListener("touchstart", handleDrawerTouchStart, {
        passive: false,
      });
      stepsElement.addEventListener("touchmove", handleDrawerTouchMove, {
        passive: false,
      });
    }
    if (marketingElement) {
      marketingElement.addEventListener("touchstart", handleDrawerTouchStart, {
        passive: false,
      });
      marketingElement.addEventListener("touchmove", handleDrawerTouchMove, {
        passive: false,
      });
    }

    return () => {
      if (stepsElement) {
        stepsElement.removeEventListener("touchstart", handleDrawerTouchStart);
        stepsElement.removeEventListener("touchmove", handleDrawerTouchMove);
      }
      if (marketingElement) {
        marketingElement.removeEventListener(
          "touchstart",
          handleDrawerTouchStart,
        );
        marketingElement.removeEventListener(
          "touchmove",
          handleDrawerTouchMove,
        );
      }
    };
  }, [isMobile]);

  // Smooth drag handlers for main content
  const handleMainTouchStart = (e: React.TouchEvent) => {
    if (!isMobile) return;
    setTouchStart({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
    });
    setIsDragging(false); // Don't set dragging until we know it's horizontal
    setDraggingDrawer(null);
  };

  const handleMainTouchMove = (e: React.TouchEvent) => {
    if (!isMobile || touchStart === null) return;

    const currentTouch = e.targetTouches[0];
    const diffX = currentTouch.clientX - touchStart.x;
    const diffY = currentTouch.clientY - touchStart.y;
    const absDiffX = Math.abs(diffX);
    const absDiffY = Math.abs(diffY);

    if (!isStepsOpen && !isMarketingOpen) {
      // Check if this is a horizontal gesture (horizontal movement > vertical movement)
      if (absDiffX > absDiffY && absDiffX > 10) {
        // This is a horizontal swipe, activate dragging
        if (!isDragging) {
          setIsDragging(true);
        }

        if (diffX > 0) {
          e.preventDefault(); // Prevent browser back gesture
          setDragOffset(Math.min(diffX, window.innerWidth * 0.85));
          setDraggingDrawer("steps");
        } else if (diffX < 0) {
          e.preventDefault(); // Prevent browser back gesture
          setDragOffset(Math.max(diffX, -window.innerWidth * 0.85));
          setDraggingDrawer("marketing");
        }
      }
      // If vertical movement > horizontal, do nothing (allow normal scroll)
    }
  };

  const handleMainTouchEnd = () => {
    if (!isMobile || !isDragging) return;

    const threshold = 60; // Reduced from 100px for more forgiving gesture

    if (draggingDrawer === "steps" && dragOffset > threshold) {
      setIsStepsOpen(true);
    } else if (draggingDrawer === "marketing" && dragOffset < -threshold) {
      setIsMarketingOpen(true);
    }

    setIsDragging(false);
    setDragOffset(0);
    setDraggingDrawer(null);
    setTouchStart(null);
  };

  // Drag handlers for closing drawers
  const handleDrawerTouchStart = (
    e: React.TouchEvent,
    drawer: "steps" | "marketing",
  ) => {
    e.stopPropagation();
    setTouchStart({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
    });
    setIsDragging(false); // Don't set dragging until we know it's horizontal
    setDraggingDrawer(drawer);
  };

  const handleDrawerTouchMove = (
    e: React.TouchEvent,
    drawer: "steps" | "marketing",
  ) => {
    if (touchStart === null) return;

    const currentTouch = e.targetTouches[0];
    const diffX = currentTouch.clientX - touchStart.x;
    const diffY = currentTouch.clientY - touchStart.y;
    const absDiffX = Math.abs(diffX);
    const absDiffY = Math.abs(diffY);

    // Only handle horizontal gestures, allow vertical scrolling
    if (absDiffX > absDiffY && absDiffX > 10) {
      // This is a horizontal swipe
      if (!isDragging) {
        setIsDragging(true);
      }
      e.preventDefault(); // Prevent browser back gesture

      if (drawer === "steps") {
        setDragOffset(Math.min(0, diffX));
      } else {
        setDragOffset(Math.max(0, diffX));
      }
    }
    // If vertical movement > horizontal, do nothing (allow normal scroll)
  };

  const handleDrawerTouchEnd = (drawer: "steps" | "marketing") => {
    if (!isDragging) return;

    const threshold = -60; // Reduced from -100px for more forgiving gesture

    if (drawer === "steps" && dragOffset < threshold) {
      setIsStepsOpen(false);
    } else if (drawer === "marketing" && dragOffset > -threshold) {
      setIsMarketingOpen(false);
    }

    setIsDragging(false);
    setDragOffset(0);
    setDraggingDrawer(null);
    setTouchStart(null);
  };

  // Calculate steps completion based on data
  useEffect(() => {
    const orderSteps: OrderStep[] = [
      {
        id: "product",
        label: "Produkt",
        isCompleted: !!initialData.title && initialData.title.trim().length > 0,
      },
      {
        id: "details",
        label: "Details",
        isCompleted:
          !!initialData.description &&
          initialData.description.trim().length > 20 &&
          initialData.budget > 0,
      },
      {
        id: "briefing",
        label: "Briefing",
        isCompleted:
          (initialData.requirements?.length ?? 0) > 0 &&
          !!initialData.deliveryDate,
      },
      {
        id: "content",
        label: "Content",
        isCompleted: !!(initialData as any).contentSelection,
      },
      {
        id: "dosdonts",
        label: "Do's u. Dont's",
        isCompleted:
          (initialData.dosAndDonts?.dos?.length ?? 0) > 0 ||
          (initialData.dosAndDonts?.donts?.length ?? 0) > 0,
      },
      {
        id: "hashtags",
        label: "Hashtags u Links",
        isCompleted:
          (initialData.hashtags?.length ?? 0) > 0 ||
          (initialData.links?.length ?? 0) > 0,
      },
      {
        id: "assets",
        label: "Assets",
        isCompleted: (initialData.assets?.length ?? 0) > 0,
      },
    ];

    setSteps(orderSteps);
  }, [initialData]);

  const handleFieldUpdate = async (
    field: keyof OrderDetailData,
    value: any,
  ) => {
    setIsSaving(true);
    try {
      await onFieldUpdate(field, value);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAsTemplate = async () => {
    setIsSaving(true);
    try {
      await onSaveAsTemplate();
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublishToMarketplace = async () => {
    setIsSaving(true);
    try {
      await onPublishToMarketplace();
    } finally {
      setIsSaving(false);
    }
  };

  const handleStepClick = (stepId: string) => {
    // Open content dialog for content step
    if (stepId === "content") {
      setIsContentDialogOpen(true);
      return;
    }

    // Scroll to the corresponding section for other steps
    const element = document.getElementById(`section-${stepId}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleContentSave = async (contentData: ContentSelectionData) => {
    await onFieldUpdate("contentSelection" as any, contentData);
  };

  const handleClearAll = () => {
    // Optional: Clear all steps/reset form
    // No-op for now
  };

  // Check if chat should be shown
  // Chat is shown when:
  // 1. Order is not new (has been created)
  // 2. Order status is PENDING, ACCEPTED, or IN_PROGRESS
  // 3. Order has a creator assigned (not OPEN marketplace job)
  const showChat =
    orderId !== "new" &&
    orderStatus !== "OPEN" &&
    orderStatus !== "DRAFT" &&
    (orderStatus === "PENDING" ||
      orderStatus === "ACCEPTED" ||
      orderStatus === "IN_PROGRESS" ||
      orderStatus === "REVIEW" ||
      orderStatus === "COMPLETED");

  // Action buttons are only shown for creators viewing PENDING offers
  const showActionButtons = viewMode === "creator" && orderStatus === "PENDING";

  // Withdraw button is only shown for business viewing PENDING offers they sent
  const showWithdrawButton =
    viewMode === "business" && orderStatus === "PENDING" && onWithdraw;

  // Show collapsed view for ACCEPTED/IN_PROGRESS/REVIEW/COMPLETED orders
  const showCollapsedView =
    orderStatus === "ACCEPTED" ||
    orderStatus === "IN_PROGRESS" ||
    orderStatus === "REVIEW" ||
    orderStatus === "COMPLETED";

  // Show applications section for business viewing OPEN marketplace orders
  const showApplications = viewMode === "business" && orderStatus === "OPEN";

  return (
    <div className={cn("w-full overflow-hidden", className)}>
      {/* Mobile Drawer Backdrop */}
      {isMobile && (isStepsOpen || isMarketingOpen) && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => {
            setIsStepsOpen(false);
            setIsMarketingOpen(false);
          }}
        />
      )}

      {/* Desktop: 3-Column Grid - ALWAYS VISIBLE ON DESKTOP */}
      <div
        className="hidden md:grid w-full overflow-hidden gap-6 p-6 bg-background"
        style={{
          gridTemplateColumns: "20% 55% 25%",
          height: "calc(100vh - 80px)",
          maxWidth: "100vw",
        }}
      >
        {/* Left: Steps Sidebar (20%) */}
        <div className="bg-card rounded-lg border border-border shadow-sm overflow-y-auto">
          <OrderStepsSidebar
            steps={steps}
            onStepClick={handleStepClick}
            onClearAll={handleClearAll}
          />
        </div>

        {/* Center: Order Detail Editor (60%) */}
        <div className="overflow-y-auto space-y-6 px-1">
          {/* Show Collapsed View for ACCEPTED/IN_PROGRESS/REVIEW */}
          {showCollapsedView ? (
            <>
              {/* Collapsed Order Header */}
              <CollapsedOrderHeader
                orderImage={initialData.orderProfileImage}
                orderName={initialData.title}
                businessName={initialData.businessName}
                businessRating={initialData.businessRating}
                businessLocation={initialData.businessLocation}
                contentType={initialData.contentType || "UGC"}
                budget={initialData.budget}
                deliveryDate={initialData.deliveryDate}
                description={initialData.description}
                requirements={initialData.requirements}
                dosAndDonts={initialData.dosAndDonts}
                hashtags={initialData.hashtags}
                links={initialData.links}
              />

              {/* Chat Section */}
              {showChat && (
                <OrderChatSection
                  chatId={orderChatId ?? null}
                  isLoading={isChatLoading}
                  renderChatMessages={renderChatMessages}
                  renderChatInput={renderChatInput}
                />
              )}

              {/* Content Review Section - Below Chat as per user request */}
              <ContentReviewSection
                viewMode={viewMode}
                uploadedContent={uploadedContent}
                isUploading={isContentUploading}
                onFileUpload={onContentUpload}
                onSendForReview={onContentSendForReview}
                onApprove={onContentApprove}
                onReject={onContentReject}
                onDelete={onContentDelete}
              />

              {/* Review Section - Only for COMPLETED orders */}
              {orderStatus === "COMPLETED" &&
                viewMode === "business" &&
                creatorId &&
                creatorName &&
                onReviewSubmit && (
                  <div className="bg-card rounded-lg border border-border p-6">
                    <h3 className="text-lg font-semibold mb-4">
                      Bewerte deine Erfahrung
                    </h3>
                    <OrderReviewForm
                      orderId={orderId}
                      creatorId={creatorId}
                      creatorName={creatorName}
                      onSubmit={onReviewSubmit}
                      existingReview={existingReview}
                    />
                  </div>
                )}
            </>
          ) : (
            <>
              {/* Full Order Detail Editor for other statuses */}
              <OrderDetailEditor
                data={initialData}
                onFieldUpdate={handleFieldUpdate}
                onSaveAsTemplate={handleSaveAsTemplate}
                onPublishToMarketplace={handlePublishToMarketplace}
                onSendOfferToCreator={onSendOfferToCreator}
                onDelete={onDelete}
                onApply={onApply}
                onWithdraw={onWithdraw}
                onEditContent={() => setIsContentDialogOpen(true)}
                availableCreators={availableCreators}
                viewMode={viewMode}
                orderStatus={orderStatus}
                isSaving={isSaving}
                orderId={orderId}
                applications={applications}
                applicationsLoading={applicationsLoading}
                onViewCreatorProfile={onViewCreatorProfile}
                onApproveApplication={onApproveApplication}
                onRejectApplication={onRejectApplication}
              />

              {/* Show Order Chat - Reuses main chat components */}
              {showChat && (
                <OrderChatSection
                  chatId={orderChatId ?? null}
                  isLoading={isChatLoading}
                  renderChatMessages={renderChatMessages}
                  renderChatInput={renderChatInput}
                />
              )}

              {/* Show Withdraw Button - Only for business viewing pending offers they sent */}
              {showWithdrawButton && (
                <div className="p-6 bg-card border border-border rounded-lg shadow-sm">
                  <div className="flex items-center justify-center">
                    <button
                      onClick={onWithdraw}
                      className="flex items-center gap-2 font-semibold px-6 py-3 bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/90 transition-colors"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-4 h-4"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="m15 9-6 6" />
                        <path d="m9 9 6 6" />
                      </svg>
                      Withdraw Offer
                    </button>
                  </div>
                </div>
              )}

              {/* Show Action Buttons Separately - Only for creator viewing pending offers */}
              {showActionButtons &&
                onAcceptOffer &&
                onRejectOffer &&
                onCounterOffer && (
                  <OrderActionButtons
                    onAccept={onAcceptOffer}
                    onReject={onRejectOffer}
                    onCounterOffer={onCounterOffer}
                    viewMode={viewMode}
                    orderStatus={orderStatus}
                  />
                )}
            </>
          )}
        </div>

        {/* Right: Marketing Container (25%) */}
        <div className="overflow-y-auto space-y-6">
          <MarketingContainer
            topProfiles={topProfiles}
            marketingImages={marketingImages}
            onTopProfileClick={() => {}}
          />
        </div>
      </div>

      {/* Mobile Layout - ONLY ON MOBILE */}
      <div className="md:hidden bg-background">
        {/* Steps Drawer */}
        <div
          ref={stepsDrawerRef}
          className={`fixed inset-y-0 left-0 z-50 w-[85%] max-w-sm bg-card border-r border-border overflow-y-auto ${
            !isDragging || draggingDrawer !== "steps"
              ? "transition-transform duration-300 ease-out"
              : ""
          }`}
          style={{
            transform: isStepsOpen
              ? `translateX(${isDragging && draggingDrawer === "steps" ? dragOffset : 0}px)`
              : `translateX(${isDragging && draggingDrawer === "steps" ? dragOffset - window.innerWidth * 0.85 : "-100%"})`,
            pointerEvents:
              isStepsOpen || (isDragging && draggingDrawer === "steps")
                ? "auto"
                : "none",
          }}
          onTouchStart={(e) =>
            isStepsOpen && handleDrawerTouchStart(e, "steps")
          }
          onTouchMove={(e) => isStepsOpen && handleDrawerTouchMove(e, "steps")}
          onTouchEnd={() => isStepsOpen && handleDrawerTouchEnd("steps")}
        >
          <div className="sticky top-0 z-10 flex items-center justify-between p-4 bg-card border-b border-border">
            <h2 className="text-lg font-semibold">Order Steps</h2>
            <div className="text-xs text-muted-foreground">
              Swipe left to close
            </div>
          </div>
          <div className="p-4">
            <OrderStepsSidebar
              steps={steps}
              onStepClick={handleStepClick}
              onClearAll={handleClearAll}
            />
          </div>
        </div>

        {/* Marketing Drawer */}
        <div
          ref={marketingDrawerRef}
          className={`fixed inset-y-0 right-0 z-50 w-[85%] max-w-sm bg-card border-l border-border overflow-y-auto ${
            !isDragging || draggingDrawer !== "marketing"
              ? "transition-transform duration-300 ease-out"
              : ""
          }`}
          style={{
            transform: isMarketingOpen
              ? `translateX(${isDragging && draggingDrawer === "marketing" ? dragOffset : 0}px)`
              : `translateX(${isDragging && draggingDrawer === "marketing" ? dragOffset + window.innerWidth * 0.85 : "100%"})`,
            pointerEvents:
              isMarketingOpen || (isDragging && draggingDrawer === "marketing")
                ? "auto"
                : "none",
          }}
          onTouchStart={(e) =>
            isMarketingOpen && handleDrawerTouchStart(e, "marketing")
          }
          onTouchMove={(e) =>
            isMarketingOpen && handleDrawerTouchMove(e, "marketing")
          }
          onTouchEnd={() =>
            isMarketingOpen && handleDrawerTouchEnd("marketing")
          }
        >
          <div className="sticky top-0 z-10 flex items-center justify-between p-4 bg-card border-b border-border">
            <h2 className="text-lg font-semibold">Top Profiles</h2>
            <div className="text-xs text-muted-foreground">
              Swipe right to close
            </div>
          </div>
          <div className="p-4">
            <MarketingContainer
              topProfiles={topProfiles}
              marketingImages={marketingImages}
              onTopProfileClick={() => {}}
            />
          </div>
        </div>

        {/* Main Content - Mobile with Swipe Gestures */}
        <div
          ref={mainContentRef}
          className="w-full min-h-screen"
          onTouchStart={handleMainTouchStart}
          onTouchMove={handleMainTouchMove}
          onTouchEnd={handleMainTouchEnd}
        >
          <div className="space-y-6 p-4">
            {/* Show Collapsed View for ACCEPTED/IN_PROGRESS/REVIEW */}
            {showCollapsedView ? (
              <>
                {/* Collapsed Order Header */}
                <CollapsedOrderHeader
                  orderImage={initialData.orderProfileImage}
                  orderName={initialData.title}
                  businessName={initialData.businessName}
                  businessRating={initialData.businessRating}
                  businessLocation={initialData.businessLocation}
                  contentType={initialData.contentType || "UGC"}
                  budget={initialData.budget}
                  deliveryDate={initialData.deliveryDate}
                  description={initialData.description}
                  requirements={initialData.requirements}
                  dosAndDonts={initialData.dosAndDonts}
                  hashtags={initialData.hashtags}
                  links={initialData.links}
                />

                {/* Chat Section */}
                {showChat && (
                  <OrderChatSection
                    chatId={orderChatId ?? null}
                    isLoading={isChatLoading}
                    renderChatMessages={renderChatMessages}
                    renderChatInput={renderChatInput}
                  />
                )}

                {/* Content Review Section - Below Chat as per user request */}
                <ContentReviewSection
                  viewMode={viewMode}
                  uploadedContent={uploadedContent}
                  isUploading={isContentUploading}
                  onFileUpload={onContentUpload}
                  onSendForReview={onContentSendForReview}
                  onApprove={onContentApprove}
                  onReject={onContentReject}
                  onDelete={onContentDelete}
                />

                {/* Review Section - Only for COMPLETED orders */}
                {orderStatus === "COMPLETED" &&
                  viewMode === "business" &&
                  creatorId &&
                  creatorName &&
                  onReviewSubmit && (
                    <div className="bg-card rounded-lg border border-border p-6">
                      <h3 className="text-lg font-semibold mb-4">
                        Bewerte deine Erfahrung
                      </h3>
                      <OrderReviewForm
                        orderId={orderId}
                        creatorId={creatorId}
                        creatorName={creatorName}
                        onSubmit={onReviewSubmit}
                        existingReview={existingReview}
                      />
                    </div>
                  )}
              </>
            ) : (
              <>
                {/* Full Order Detail Editor for other statuses */}
                <OrderDetailEditor
                  orderId={orderId}
                  data={initialData}
                  onFieldUpdate={handleFieldUpdate}
                  onSaveAsTemplate={handleSaveAsTemplate}
                  onPublishToMarketplace={handlePublishToMarketplace}
                  onSendOfferToCreator={onSendOfferToCreator}
                  onDelete={onDelete}
                  onApply={onApply}
                  onWithdraw={onWithdraw}
                  onEditContent={() => setIsContentDialogOpen(true)}
                  availableCreators={availableCreators}
                  viewMode={viewMode}
                  orderStatus={orderStatus}
                />

                {/* Show Applications Section for business viewing published orders */}
                {showApplications && (
                  <div className="bg-card rounded-lg border border-border p-6">
                    <h3 className="text-lg font-semibold mb-4">Bewerbungen</h3>
                    {applicationsLoading ? (
                      <div className="text-center py-8 text-muted-foreground">
                        Bewerbungen werden geladen...
                      </div>
                    ) : applications.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        Noch keine Bewerbungen
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {applications.map((app) => (
                          <div
                            key={app.id}
                            className="border border-border rounded-lg p-4"
                          >
                            <div className="flex items-center gap-4">
                              <img
                                src={
                                  app.creator?.image ||
                                  "/placeholder-avatar.jpg"
                                }
                                alt={app.creator?.name || "Creator"}
                                className="w-12 h-12 rounded-full object-cover"
                              />
                              <div className="flex-1">
                                <h4 className="font-medium">
                                  {app.creator?.name || "Unknown Creator"}
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                  {app.message}
                                </p>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => onApproveApplication?.(app.id)}
                                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
                                >
                                  Akzeptieren
                                </button>
                                <button
                                  onClick={() => onRejectApplication?.(app.id)}
                                  className="px-4 py-2 border border-border rounded-lg hover:bg-accent"
                                >
                                  Ablehnen
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Show Action Buttons Separately - Only for creator viewing pending offers */}
                {showActionButtons &&
                  onAcceptOffer &&
                  onRejectOffer &&
                  onCounterOffer && (
                    <OrderActionButtons
                      onAccept={onAcceptOffer}
                      onReject={onRejectOffer}
                      onCounterOffer={onCounterOffer}
                      viewMode={viewMode}
                      orderStatus={orderStatus}
                    />
                  )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Content Selection Dialog */}
      <ContentSelectionDialog
        isOpen={isContentDialogOpen}
        onClose={() => setIsContentDialogOpen(false)}
        onSave={handleContentSave}
        initialData={(initialData as any).contentSelection}
      />
    </div>
  );
};
