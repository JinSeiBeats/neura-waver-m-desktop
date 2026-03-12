"use client";

import React, { useState } from "react";
import { cn } from "../../lib/utils";
import { CustomButton } from "../atoms/CustomButton";
import { Textfield } from "../atoms/Textfield";
import { TextArea } from "../atoms/TextArea";
import { Label } from "../atoms/Label";
import { CustomCard } from "../atoms/CustomCard";
import { Badge } from "../atoms/Badge";
import { Edit2, Save, X, Plus, Trash2 } from "lucide-react";
import { OrderDetailData } from "./OrderDetailEditor";

export interface ProposalChange {
  field: string;
  oldValue: any;
  newValue: any;
  label: string;
}

export interface OrderSpecificationProposalProps {
  currentData: OrderDetailData;
  proposedChanges?: ProposalChange[];
  isEditing: boolean;
  canEdit: boolean;
  onStartEdit?: () => void;
  onCancelEdit?: () => void;
  onSaveProposal?: (
    changes: ProposalChange[],
    message: string,
  ) => Promise<void>;
  className?: string;
}

export const OrderSpecificationProposal: React.FC<
  OrderSpecificationProposalProps
> = ({
  currentData,
  proposedChanges = [],
  isEditing,
  canEdit,
  onStartEdit,
  onCancelEdit,
  onSaveProposal,
  className,
}) => {
  const [editedData, setEditedData] = useState<OrderDetailData>(currentData);
  const [proposalMessage, setProposalMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const detectChanges = (): ProposalChange[] => {
    const changes: ProposalChange[] = [];

    // Compare simple fields
    if (editedData.title !== currentData.title) {
      changes.push({
        field: "title",
        oldValue: currentData.title,
        newValue: editedData.title,
        label: "Title",
      });
    }

    if (editedData.description !== currentData.description) {
      changes.push({
        field: "description",
        oldValue: currentData.description,
        newValue: editedData.description,
        label: "Description",
      });
    }

    if (editedData.budget !== currentData.budget) {
      changes.push({
        field: "budget",
        oldValue: currentData.budget,
        newValue: editedData.budget,
        label: "Budget",
      });
    }

    if (editedData.deliveryDate !== currentData.deliveryDate) {
      changes.push({
        field: "deliveryDate",
        oldValue: currentData.deliveryDate,
        newValue: editedData.deliveryDate,
        label: "Delivery Date",
      });
    }

    // Compare arrays
    if (
      JSON.stringify(editedData.requirements) !==
      JSON.stringify(currentData.requirements)
    ) {
      changes.push({
        field: "requirements",
        oldValue: currentData.requirements,
        newValue: editedData.requirements,
        label: "Requirements",
      });
    }

    if (
      JSON.stringify(editedData.dosAndDonts) !==
      JSON.stringify(currentData.dosAndDonts)
    ) {
      changes.push({
        field: "dosAndDonts",
        oldValue: currentData.dosAndDonts,
        newValue: editedData.dosAndDonts,
        label: "Do's and Don'ts",
      });
    }

    if (
      JSON.stringify(editedData.hashtags) !==
      JSON.stringify(currentData.hashtags)
    ) {
      changes.push({
        field: "hashtags",
        oldValue: currentData.hashtags,
        newValue: editedData.hashtags,
        label: "Hashtags",
      });
    }

    if (
      JSON.stringify(editedData.links) !== JSON.stringify(currentData.links)
    ) {
      changes.push({
        field: "links",
        oldValue: currentData.links,
        newValue: editedData.links,
        label: "Links",
      });
    }

    return changes;
  };

  const handleSaveProposal = async () => {
    const changes = detectChanges();
    if (changes.length === 0) {
      return;
    }

    setIsSaving(true);
    try {
      await onSaveProposal?.(changes, proposalMessage);
      setProposalMessage("");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditedData(currentData);
    setProposalMessage("");
    onCancelEdit?.();
  };

  const renderValue = (value: any): string => {
    if (Array.isArray(value)) {
      return value.join(", ");
    }
    if (typeof value === "object") {
      return JSON.stringify(value, null, 2);
    }
    return String(value);
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Proposed Changes Summary (if viewing someone else's proposal) */}
      {proposedChanges.length > 0 && !isEditing && (
        <CustomCard className="p-6">
          <h3 className="text-lg font-semibold mb-4">Proposed Changes</h3>
          <div className="space-y-4">
            {proposedChanges.map((change, idx) => (
              <div
                key={idx}
                className="pb-4 border-b border-accent-dim last:border-0"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary">{change.label}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-nav-accent-dim mb-1">Current</p>
                    <div className="p-2 rounded bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                      <p className="text-red-700 dark:text-red-300 line-clamp-3">
                        {renderValue(change.oldValue)}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-nav-accent-dim mb-1">Proposed</p>
                    <div className="p-2 rounded bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                      <p className="text-green-700 dark:text-green-300 line-clamp-3">
                        {renderValue(change.newValue)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CustomCard>
      )}

      {/* Edit Mode */}
      {isEditing && (
        <>
          {/* Header */}
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Edit Specifications</h3>
            <div className="flex gap-2">
              <CustomButton
                onClick={handleCancelEdit}
                variant="outline"
                size="sm"
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </CustomButton>
              <CustomButton
                onClick={handleSaveProposal}
                disabled={isSaving || detectChanges().length === 0}
                size="sm"
              >
                <Save className="h-4 w-4 mr-2" />
                {isSaving ? "Saving..." : "Propose Changes"}
              </CustomButton>
            </div>
          </div>

          {/* Editable Fields */}
          <CustomCard className="p-6 space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="edit-title">Title</Label>
              <Textfield
                id="edit-title"
                value={editedData.title}
                onChange={(e) =>
                  setEditedData({ ...editedData, title: e.target.value })
                }
                placeholder="Enter order title"
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <TextArea
                id="edit-description"
                value={editedData.description}
                onChange={(e) =>
                  setEditedData({ ...editedData, description: e.target.value })
                }
                placeholder="Describe the order requirements"
                rows={4}
              />
            </div>

            {/* Budget */}
            <div className="space-y-2">
              <Label htmlFor="edit-budget">Budget (EUR)</Label>
              <Textfield
                id="edit-budget"
                inputType="number"
                value={String(editedData.budget ?? "")}
                onChange={(e) =>
                  setEditedData({
                    ...editedData,
                    budget: parseFloat(e.target.value) || 0,
                  })
                }
                placeholder="0.00"
              />
            </div>

            {/* Delivery Date */}
            <div className="space-y-2">
              <Label htmlFor="edit-delivery">Delivery Date</Label>
              <Textfield
                id="edit-delivery"
                inputType="date"
                value={editedData.deliveryDate}
                onChange={(e) =>
                  setEditedData({ ...editedData, deliveryDate: e.target.value })
                }
              />
            </div>
          </CustomCard>

          {/* Proposal Message */}
          <CustomCard className="p-6 space-y-4">
            <Label htmlFor="proposal-message">
              Proposal Message (Optional)
            </Label>
            <TextArea
              id="proposal-message"
              value={proposalMessage}
              onChange={(e) => setProposalMessage(e.target.value)}
              placeholder="Explain the reason for these changes..."
              rows={3}
            />
          </CustomCard>

          {/* Changes Preview */}
          {detectChanges().length > 0 && (
            <CustomCard className="p-6">
              <h4 className="text-sm font-semibold mb-4">Changes Summary</h4>
              <div className="space-y-2">
                {detectChanges().map((change, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm">
                    <Badge variant="secondary" className="text-xs">
                      {change.label}
                    </Badge>
                    <span className="text-nav-accent-dim">will be updated</span>
                  </div>
                ))}
              </div>
            </CustomCard>
          )}
        </>
      )}

      {/* Start Edit Button (if not editing and can edit) */}
      {!isEditing && canEdit && proposedChanges.length === 0 && (
        <CustomButton onClick={onStartEdit} className="w-full">
          <Edit2 className="h-4 w-4 mr-2" />
          Propose Changes
        </CustomButton>
      )}
    </div>
  );
};
