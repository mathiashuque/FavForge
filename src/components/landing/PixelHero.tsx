import { BrandMark } from "@/components/landing/BrandMark";

/** The FavForge "F" on a 16×16 favicon canvas: `#` is the letter, `o` the ember dot. */
const PIXELS = [
  "................",
  "................",
  "....########....",
  "....########....",
  "....########....",
  "....###.........",
  "....###.........",
  "....#######.....",
  "....#######.....",
  "....#######.....",
  "....###.........",
  "....###...ooo...",
  "....###...ooo...",
  "....###...ooo...",
  "................",
  "................",
].join("");

const SIZE = 16;
const FORGE_SECONDS = 1.1;

const OUTPUTS = [
  { size: 48, className: "size-12 rounded-[10px]" },
  { size: 32, className: "size-8 rounded-[7px]" },
  { size: 16, className: "size-4 rounded-[3px]" },
];

function pixelClass(pixel: string) {
  if (pixel === "#") return "bg-ink";
  if (pixel === "o") return "bg-ember";
  // Empty pixels leave a short ember trail behind the pointer.
  return "bg-surface transition-colors duration-1000 hover:bg-ember hover:duration-0";
}

/** Decorative: one icon is forged pixel by pixel, then lands at real favicon sizes. The hero copy says the same in words. */
export function PixelHero({ siteTitle }: { siteTitle: string }) {
  return (
    <div aria-hidden="true" className="mx-auto w-full max-w-md min-w-0">
      <div className="grid aspect-square grid-cols-16 gap-px border border-line bg-line">
        {Array.from(PIXELS, (pixel, index) => {
          const row = Math.floor(index / SIZE);
          const column = index % SIZE;
          // Diagonal sweep with a fixed scatter, so server and client render the same delays.
          const delay = ((row + column) / (2 * SIZE)) * FORGE_SECONDS + ((index * 7) % 5) * 0.05;
          return (
            <span
              key={index}
              className={`${pixelClass(pixel)} ${pixel === "." ? "" : "animate-[pixel-on_0.45s_ease-out_backwards]"}`}
              style={pixel === "." ? undefined : { animationDelay: `${delay.toFixed(2)}s` }}
            />
          );
        })}
      </div>

      <div className="mt-6 flex items-end justify-between gap-3">
        <div className="flex items-end gap-5">
          {OUTPUTS.map((output, index) => (
            <div
              key={output.size}
              className="flex animate-[pop-in_0.4s_cubic-bezier(0.3,1.5,0.5,1)_backwards] flex-col items-center gap-2"
              style={{ animationDelay: `${1.3 + index * 0.12}s` }}
            >
              <BrandMark className={output.className} />
              <span className="text-xs tabular-nums text-muted">{output.size}</span>
            </div>
          ))}
        </div>
        <div
          className="flex min-w-0 animate-[pop-in_0.45s_cubic-bezier(0.2,0.7,0.2,1)_backwards] items-center gap-2 rounded-t-lg border border-b-2 border-line border-b-ember bg-surface px-3 py-2.5"
          style={{ animationDelay: "1.75s" }}
        >
          <BrandMark className="size-4 shrink-0 rounded-[3px]" />
          <span className="truncate text-xs font-medium text-ink">{siteTitle}</span>
          <span className="pl-2 text-xs text-muted">×</span>
        </div>
      </div>
    </div>
  );
}
