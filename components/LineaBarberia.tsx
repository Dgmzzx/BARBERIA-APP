export default function LineaBarberia({
  className = "",
}: {
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`barber-line block h-1.5 rounded-full ${className}`}
    />
  );
}
