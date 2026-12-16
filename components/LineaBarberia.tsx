export default function LineaBarberia({
  className = "",
}: {
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`signal-line block h-1.5 rounded-full border border-carbon/20 ${className}`}
    />
  );
}
