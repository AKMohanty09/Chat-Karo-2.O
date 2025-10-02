import { cn } from "@/lib/utils";

export function ChatKaroLogo({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-8 w-8", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g>
        <path 
            d="M8.2,20.5a2,2,0,0,1-2-2V7.5a4,4,0,0,1,4-4h8a4,4,0,0,1,4,4v7a4,4,0,0,1-4,4H8.2Z" 
            fill="hsl(var(--primary))"
            stroke="hsl(var(--primary))"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="0"
        >
        </path>
        <circle cx="8" cy="11" r="1.25" strokeWidth="1.5" stroke="#fff" fill="none"></circle>
        <circle cx="12" cy="11" r="1.25" strokeWidth="1.5" stroke="#fff" fill="none"></circle>
        <circle cx="16" cy="11" r="1.25" strokeWidth="1.5" stroke="#fff" fill="none"></circle>
      </g>
    </svg>
  );
}
