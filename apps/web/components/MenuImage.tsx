import Image from 'next/image';

/** Menu photo (placeholder SVG illustrations until real photos are uploaded). */
export function MenuImage({
  src,
  alt,
  className = '',
  sizes = '(max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 290px',
  priority = false,
}: {
  src: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const url = src || '/menu/phin-iced.svg';
  return (
    <div className={`relative overflow-hidden bg-rattan ${className}`}>
      <Image
        src={url}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={url.endsWith('.svg')}
        className="object-cover"
      />
    </div>
  );
}
