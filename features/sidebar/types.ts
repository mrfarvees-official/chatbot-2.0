import { LucideIcon } from "lucide-react";

export interface MenuItem {
    name: string;
    url: string;
    icon: LucideIcon;
}

export interface NavItem extends MenuItem {
    isSelected: boolean;
    onSelect: () => void;
}