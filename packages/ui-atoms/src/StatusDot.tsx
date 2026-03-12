interface StatusDotProps {
  status: "active" | "away" | "busy" | "offline";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeStyles = {
  sm: "w-2 h-2",
  md: "w-3 h-3",
  lg: "w-4 h-4",
};

const statusColors = {
  active: "bg-green-500",
  away: "bg-yellow-500",
  busy: "bg-red-500",
  offline: "bg-gray-400 dark:bg-gray-600",
};

export function StatusDot({
  status,
  size = "md",
  className = "",
}: StatusDotProps) {
  const statusColor = statusColors[status];
  const shouldAnimate = status === "active";

  return (
    <div
      className={`
        ${sizeStyles[size]}
        rounded-full border-2 border-background
        ${statusColor}
        ${shouldAnimate ? "animate-pulse" : ""}
        ${className}
      `}
      title={`Status: ${status}`}
    />
  );
}

export default StatusDot;
