import { useState } from 'react';
import { ImagePlus } from 'lucide-react';
import type { Product } from '../data/catalog';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  ratioHint?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  ratioHint = '4:3',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F3F0EA] text-[#7D7164] border border-dashed border-[#D6CBB8] p-5 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-10 h-10 rounded-full bg-white/80 border border-[#E4DCD0] flex items-center justify-center mb-2.5 text-[#C86D51]">
          <ImagePlus className="w-5 h-5 stroke-[1.5]" />
        </div>
        {fallbackTitle && (
          <span className="font-serif text-[13px] font-medium text-[#3E3730] leading-snug max-w-[210px] line-clamp-2">
            {fallbackTitle}
          </span>
        )}
        <span className="mt-1 text-[11px] text-[#8E8274]">
          Add image ({ratioHint})
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

interface ProductVisualProps {
  product: Product;
  className?: string;
}

export function ProductVisual({ product, className = '' }: ProductVisualProps) {
  return (
    <SafeImage
      src={product.image}
      alt={product.imageAlt}
      fallbackTitle={product.title}
      ratioHint="4:3"
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
