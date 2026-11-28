import s from './spa-int.module.css';

/* 원문 그림이나 설명 그림 한 장과 그 설명문. src가 없으면 children(SVG 등)을 그림 자리에 둔다. */
export default function Fig({
  src,
  alt,
  width,
  height,
  caption,
  narrow,
  children,
}: {
  src?: string;
  alt?: string;
  width?: number;
  height?: number;
  caption: React.ReactNode;
  narrow?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <figure className={`${s.fig} ${narrow ? s.figNarrow : ''}`}>
      <div className={s.figBody}>
        {src ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={src} alt={alt ?? ''} width={width} height={height} loading="lazy" />
        ) : (
          children
        )}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
