import "./snowfall.css";

const COUNT = 56;

// Fixed, scattered values. Random ones would differ between the prerendered
// page and the browser.
function scatter(index: number, step: number) {
  return (index * step) % 1;
}

const FLAKES = Array.from({ length: COUNT }, (_, index) => {
  const size = 3.5 + scatter(index, 0.618) * 3.5;
  const duration = 20 + scatter(index, 0.414) * 16;

  return {
    left: `${(scatter(index, 0.7549) * 100).toFixed(2)}%`,
    width: `${size.toFixed(2)}px`,
    height: `${size.toFixed(2)}px`,
    animationDuration: `${duration.toFixed(2)}s`,
    // Negative, so snow is already mid-air when the page opens.
    animationDelay: `-${(scatter(index, 0.5698) * duration).toFixed(2)}s`,
    "--drift": `${((scatter(index, 0.3247) - 0.5) * 120).toFixed(1)}px`,
    "--strength": (0.85 + scatter(index, 0.2361) * 0.15).toFixed(2),
  } as React.CSSProperties;
});

// Decorative snow that falls behind the whole interface.
export function Snowfall() {
  return (
    <div aria-hidden="true" data-snow className="lizt-snow">
      {FLAKES.map((style, index) => (
        <span key={index} className="lizt-snowflake" style={style} />
      ))}
    </div>
  );
}
