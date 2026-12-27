const base =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md font-semibold transition-[background-color,border-color,color,transform] duration-150 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60";

const variants = {
  primary: "bg-ember text-on-ember hover:bg-ember-hover",
  secondary: "border border-edge bg-surface text-ink hover:border-ink hover:bg-sunken",
  quiet: "text-muted hover:bg-sunken hover:text-ink",
};

const sizes = {
  sm: "px-2.5 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-5 py-3 text-base",
};

/** Shared look for buttons, links, and file-picker labels. */
export function buttonClass(variant: keyof typeof variants, size: keyof typeof sizes = "md") {
  return `${base} ${variants[variant]} ${sizes[size]}`;
}
