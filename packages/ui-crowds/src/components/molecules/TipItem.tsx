"use client";

import React from "react";

interface TipItemProps {
  emoji: string;
  text: string;
  className?: string;
}

export function TipItem({ emoji, text, className = "" }: TipItemProps) {
  return (
    <li className={`flex gap-2 ${className}`}>
      <span>{emoji}</span>
      <span>{text}</span>
    </li>
  );
}
