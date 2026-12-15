import Image from "next/image";

const RELACION_ASPECTO = 1255 / 505;

export default function Logo({
  height = 28,
  chip = false,
  priority = false,
  alt = "",
}: {
  height?: number;
  chip?: boolean;
  priority?: boolean;
  alt?: string;
}) {
  const width = Math.round(height * RELACION_ASPECTO);

  const imagen = (
    <Image
      src="/images/logo.svg"
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      unoptimized
      className="block h-full w-auto"
    />
  );

  if (chip) {
    return (
      <span
        className="inline-flex shrink-0 items-center justify-center rounded-xl bg-canvas px-2 py-1"
        style={{ height: height + 8 }}
      >
        {imagen}
      </span>
    );
  }

  return (
    <span
      className="inline-flex shrink-0 items-center justify-center"
      style={{ height }}
    >
      {imagen}
    </span>
  );
}
