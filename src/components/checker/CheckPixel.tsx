import type { Finding } from "@/lib/checker/report";

export type PixelState = "unlit" | "checking" | Finding["severity"];

const LIT: Record<Finding["severity"], { fill: string; glyph: string }> = {
  pass: { fill: "bg-good text-paper", glyph: "M3 6h2v2H3zM5 8h2v2H5zM7 6h2v2H7zM9 4h2v2H9z" },
  warning: { fill: "bg-warn text-paper", glyph: "M6 3h2v5H6zM6 9h2v2H6z" },
  fail: { fill: "bg-bad text-paper", glyph: "M3 3h2v2H3zM5 5h4v4H5zM9 3h2v2H9zM3 9h2v2H3zM9 9h2v2H9z" },
  info: { fill: "border border-edge bg-paper text-muted", glyph: "M6 3h2v2H6zM6 6h2v5H6z" },
};

/** One check on the board. Decorative: the area it belongs to carries the same result as text. */
export function CheckPixel({ state, delay = 0 }: { state: PixelState; delay?: number }) {
  const style = { animationDelay: `${delay.toFixed(2)}s` };
  return (
    <span data-pixel={state} className="block size-5 bg-line sm:size-6">
      {state === "checking" && <span className="block size-full animate-[pixel-blink_1.4s_linear_infinite_backwards] bg-ember motion-reduce:opacity-50" style={style} />}
      {state !== "checking" && state !== "unlit" && (
        <span className={`block size-full animate-[pixel-lit_0.35s_cubic-bezier(0.3,1.4,0.5,1)_backwards] ${LIT[state].fill}`} style={style}>
          <svg viewBox="0 0 14 14" shapeRendering="crispEdges" fill="currentColor" className="size-full">
            <path d={LIT[state].glyph} />
          </svg>
        </span>
      )}
    </span>
  );
}
