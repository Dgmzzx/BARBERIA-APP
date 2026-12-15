export default function LineaBarberia({
  className = "",
  variant = "brass",
}: {
  className?: string;
  variant?: "brass" | "signal";
}) {
  return (
    <span
      aria-hidden="true"
      className={`${
        variant === "signal" ? "signal-line" : "barber-line"
      } block h-1.5 rounded-full ${className}`}
    />
  );
}
