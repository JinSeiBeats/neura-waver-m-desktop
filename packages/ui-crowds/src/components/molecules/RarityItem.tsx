"use client";

import React from "react";
import { Badge } from "../atoms";

interface RarityItemProps {
  name: string;
  color: string;
  stars: string;
  className?: string;
}

export function RarityItem({
  name,
  color,
  stars,
  className = "",
}: RarityItemProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={`w-3 h-3 rounded-full ${color}`} />
      <span className="text-sm">{name}</span>
      <Badge variant="outline" className="ml-auto text-xs">
        {stars}
      </Badge>
    </div>
  );
}
