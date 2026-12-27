export function BrandMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full border border-white/35 bg-[radial-gradient(circle_at_28%_24%,#f7845c_0%,#d54830_38%,#8e3024_78%,#60231f_100%)] shadow-[0_4px_12px_rgba(66,30,20,0.3)] ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full text-[#fff0dc]">
        <path d="M8 4C11 12 18 22 32 36" fill="none" stroke="currentColor" strokeWidth="1.4" opacity=".78" />
        <path d="M4 9C14 15 23 27 28 39" fill="none" stroke="currentColor" strokeWidth="1.1" opacity=".55" />
        <path d="M8 4C11 12 18 22 32 36" fill="none" stroke="currentColor" strokeWidth="2.3" strokeDasharray="1 3" opacity=".9" />
        <ellipse cx="13" cy="10" rx="5.5" ry="2.5" fill="white" opacity=".17" transform="rotate(-42 13 10)" />
      </svg>
    </span>
  );
}
