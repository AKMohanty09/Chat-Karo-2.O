import { cn } from "@/lib/utils";

export function ChatKaroLogo({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-8 w-8", className)}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
    >
      <path
        d="M21 2H3C1.89543 2 1 2.89543 1 4V16C1 17.1046 1.89543 18 3 18H16.1788L21.5794 22.1793C21.8415 22.3846 22.2155 22.4172 22.5113 22.2743C22.8071 22.1314 23 21.8016 23 21.458V4C23 2.89543 22.1046 2 21 2Z"
        fill="hsl(var(--primary))"
      />
      <circle cx="6.5" cy="10" r="1.5" fill="hsl(var(--primary-foreground))" />
      <circle cx="12" cy="10" r="1.5" fill="hsl(var(--primary-foreground))" />
      <circle cx="17.5" cy="10" r="1.5" fill="hsl(var(--primary-foreground))" />
    </svg>
  );
}
