"use client";

import Input from "@/components/ui/Input";

interface SearchBarProps {
  searchTerm: string;
  onSearchChange: (
    value: string
  ) => void;

  placeholder?: string;
}

export default function SearchBar({
  searchTerm,
  onSearchChange,
  placeholder = "Search products...",
}: SearchBarProps) {
  return (
    <Input
      type="search"
      value={searchTerm}
      placeholder={`🔍 ${placeholder}`}
      onChange={(e) =>
        onSearchChange(e.target.value)
      }
    />
  );
}