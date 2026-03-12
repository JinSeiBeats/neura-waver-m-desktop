"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../atoms/dialog";
import { Input } from "../atoms/input";
import { Label } from "../atoms/Label";
import { CustomButton } from "../atoms/CustomButton";
import { DollarSign, MessageSquare } from "lucide-react";

export interface JobApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { message?: string; proposedBudget?: number }) => void;
  jobTitle: string;
  jobBudget?: number;
  loading?: boolean;
}

export const JobApplicationModal: React.FC<JobApplicationModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  jobTitle,
  jobBudget,
  loading = false,
}) => {
  const [message, setMessage] = useState("");
  const [proposedBudget, setProposedBudget] = useState<string>(
    jobBudget?.toString() || "",
  );
  const [errors, setErrors] = useState<{ message?: string; budget?: string }>(
    {},
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate inputs
    const newErrors: { message?: string; budget?: string } = {};

    if (!message.trim()) {
      newErrors.message = "Please include a message with your application";
    }

    if (proposedBudget && isNaN(Number(proposedBudget))) {
      newErrors.budget = "Please enter a valid number";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Submit application
    onSubmit({
      message: message.trim(),
      proposedBudget: proposedBudget ? Number(proposedBudget) : undefined,
    });

    // Reset form
    setMessage("");
    setProposedBudget("");
    setErrors({});
  };

  const handleClose = () => {
    setMessage("");
    setProposedBudget("");
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Apply to Job</DialogTitle>
          <DialogDescription>
            Submit your application for{" "}
            <span className="font-semibold text-primary">{jobTitle}</span>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Message field */}
          <div className="space-y-2">
            <Label htmlFor="message" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Cover Message <span className="text-destructive">*</span>
            </Label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell the business why you're a great fit for this job..."
              className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-nav-accent-dim focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 resize-none"
              maxLength={500}
              disabled={loading}
            />
            <div className="flex justify-between items-center">
              {errors.message && (
                <p className="text-sm text-destructive">{errors.message}</p>
              )}
              <p className="text-xs text-nav-accent-dim ml-auto">
                {message.length}/500 characters
              </p>
            </div>
          </div>

          {/* Proposed Budget field (optional) */}
          <div className="space-y-2">
            <Label htmlFor="proposedBudget" className="flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Proposed Budget (Optional)
            </Label>
            <div className="relative">
              <Input
                id="proposedBudget"
                type="number"
                value={proposedBudget}
                onChange={(e) => setProposedBudget(e.target.value)}
                placeholder={
                  jobBudget
                    ? `Original: €${jobBudget}`
                    : "Enter your proposed budget"
                }
                className="pl-8"
                min="0"
                step="0.01"
                disabled={loading}
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-nav-accent-dim text-sm">
                €
              </span>
            </div>
            {errors.budget && (
              <p className="text-sm text-destructive">{errors.budget}</p>
            )}
            <p className="text-xs text-nav-accent-dim">
              You can negotiate the budget or accept the original amount
            </p>
          </div>

          <DialogFooter className="gap-2">
            <CustomButton
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </CustomButton>
            <CustomButton type="submit" disabled={loading}>
              {loading ? "Submitting..." : "Submit Application"}
            </CustomButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
