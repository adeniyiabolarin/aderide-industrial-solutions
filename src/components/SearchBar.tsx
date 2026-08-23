"use client";

import Input from "@/components/ui/Input";

interface SearchBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchBar({
  searchTerm,
  onSearchChange,
  placeholder = "Search products...",
}: SearchBarProps) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base text-slate-400">
        🔎
      </span>
      <Input
        type="search"
        value={searchTerm}
        placeholder={placeholder}
        onChange={(e) => onSearchChange(e.target.value)}
        className="pl-11 pr-4"
        aria-label="Search products"
      />
    </div>
  );
}