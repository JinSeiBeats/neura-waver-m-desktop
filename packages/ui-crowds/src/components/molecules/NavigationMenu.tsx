import React from "react";
import { MenuLink } from "../atoms/MenuLink";
import { cn } from "../..";

export interface NavigationMenuItem {
  label: string;
  isSelected?: boolean;
  onClick?: () => void;
}

export interface NavigationMenuProps {
  items: NavigationMenuItem[];
  className?: string;
}

export const NavigationMenu: React.FC<NavigationMenuProps> = ({
  items,
  className,
}) => {
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);

  return (
    <nav className={cn("flex items-center gap-8", className)}>
      {items.map((item, index) => (
        <MenuLink
          key={index}
          isSelected={item.isSelected}
          isHovered={hoveredIndex === index}
          onClick={item.onClick}
          onMouseEnter={() => setHoveredIndex(index)}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          {item.label}
        </MenuLink>
      ))}
    </nav>
  );
};
