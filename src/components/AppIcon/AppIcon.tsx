interface AppIconProps {
  src: string;
  alt: string;
  size?: number;
}

export function AppIcon({ src, alt, size = 24 }: AppIconProps) {
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      className="app-official-icon"
      loading="lazy"
      decoding="async"
    />
  );
}
