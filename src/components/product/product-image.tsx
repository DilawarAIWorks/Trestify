import Image from "next/image";

interface Props {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}

export function ProductImage({ src, alt, priority, className, sizes }: Props) {
  return (
    <Image
      src={src}
      alt={alt}
      width={1600}
      height={1200}
      sizes={sizes ?? "(min-width: 1280px) 310px, (min-width: 1024px) 31vw, (min-width: 640px) 47vw, 92vw"}
      priority={priority}
      fetchPriority={priority ? "high" : undefined}
      className={className ?? "h-full w-full object-cover"}
    />
  );
}
