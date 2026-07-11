import Input from "@/components/ui/Input";

interface AdminSearchBarProps {
  action?: string;
  defaultValue?: string;
  placeholder?: string;
}

export default function AdminSearchBar({
  action = "/admin/products",
  defaultValue = "",
  placeholder = "Search...",
}: AdminSearchBarProps) {
  return (
    <form
      action={action}
      className="mb-8"
    >
      <Input
        type="search"
        name="search"
        defaultValue={defaultValue}
        placeholder={`🔍 ${placeholder}`}
      />
    </form>
  );
}