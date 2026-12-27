/** Decorative 3×3 pixel loader in the current text color; pair it with a text status. */
export function PixelLoader() {
  return (
    <span aria-hidden="true" className="grid size-3.5 shrink-0 grid-cols-3 gap-px">
      {Array.from({ length: 9 }, (_, index) => (
        <span
          key={index}
          className="animate-[pixel-blink_1s_linear_infinite] bg-current motion-reduce:opacity-60!"
          style={{ animationDelay: `${((index % 3) + Math.floor(index / 3)) * 0.1}s` }}
        />
      ))}
    </span>
  );
}
