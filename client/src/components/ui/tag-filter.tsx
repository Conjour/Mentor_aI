import { cn } from "@/lib/utils";

interface TagFilterProps {
  availableTags: string[];
  selectedTags: string[];
  onChange: (tags: string[]) => void;
  className?: string;
  emptyMessage?: string;
}

export function TagFilter({
  availableTags,
  selectedTags,
  onChange,
  className,
  emptyMessage = "No tags available",
}: TagFilterProps) {
  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      onChange(selectedTags.filter((t) => t !== tag));
    } else {
      onChange([...selectedTags, tag]);
    }
  };

  if (availableTags.length === 0) {
    return (
      <p className="text-sm text-muted-foreground" data-testid="text-no-tags">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className={cn("flex flex-wrap gap-2", className)} role="group" aria-label="Filter by tags">
      {availableTags.map((tag) => {
        const isSelected = selectedTags.includes(tag);
        return (
          <button
            key={tag}
            type="button"
            onClick={() => toggleTag(tag)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleTag(tag);
              }
            }}
            className={cn(
              "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors hover-elevate",
              isSelected
                ? "border-transparent bg-primary text-primary-foreground"
                : "border-border bg-background text-foreground"
            )}
            aria-pressed={isSelected}
            data-testid={`tag-filter-${tag}`}
          >
            {tag}
          </button>
        );
      })}
    </div>
  );
}
