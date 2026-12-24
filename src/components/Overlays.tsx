import { useState, useEffect, useRef, type FormEvent } from 'react';
import { X, Search, Heart, Trash2, ShoppingBag } from 'lucide-react';
import { Product, CategoryItem, formatINR } from '../data/catalog';
import { ProductVisual } from './ProductVisual';

interface SearchOverlayProps {
  isOpen: boolean;
  products: Product[];
  categories: CategoryItem[];
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  onSelectCategory: (categoryId: string) => void;
}

export function SearchOverlay({
  isOpen,
  products,
  categories,
  onClose,
  onAddToCart,
  onSelectCategory,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const trimmed = query.trim().toLowerCase();
  const matchedProducts = trimmed
    ? products.filter(
        (p) =>
          p.title.toLowerCase().includes(trimmed) ||
          p.categoryLabel.toLowerCase().includes(trimmed) ||
          p.description.toLowerCase().includes(trimmed)
      )
    : products.slice(0, 4);

  const matchedCategories = trimmed
    ? categories.filter((c) => c.label.toLowerCase().includes(trimmed))
    : categories.slice(0, 6);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20 px-4" role="dialog" aria-modal="true" aria-label="Search gifts">
      <div className="fixed inset-0 bg-black/35 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl bg-[#FAF9F6] rounded-[16px] shadow-2xl border border-[#E6DFD5] overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E6DFD5] bg-white">
          <Search className="w-5 h-5 text-[#C86D51] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search birthday hampers, engraved frames, roses, candles..."
            className="flex-1 bg-transparent text-sm text-[#222222] placeholder:text-[#9A9185] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs text-[#5C564F] hover:text-[#222222] px-2"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#5C564F] hover:bg-[#EFEAE2]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 max-h-[65vh] overflow-y-auto space-y-5">
          {matchedCategories.length > 0 && (
            <div>
              <p className="text-xs font-medium text-[#7B7266] mb-2.5">
                {trimmed ? 'Matching categories' : 'Popular categories'}
              </p>
              <div className="flex flex-wrap gap-2">
                {matchedCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat.id);
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-[8px] border border-[#E3DACA] bg-white text-xs text-[#222222] hover:border-[#C86D51] hover:bg-[#F7EAE5] transition-colors whitespace-nowrap"
                  >
                    {cat.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-medium text-[#7B7266] mb-3">
              {trimmed ? `Results (${matchedProducts.length})` : 'Trending picks'}
            </p>
            {matchedProducts.length === 0 ? (
              <div className="py-8 text-center text-sm text-[#5C564F]">
                No gifts matched &ldquo;{query}&rdquo;. Try searching for hamper, rose, watch, or candle.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {matchedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 p-2.5 rounded-[12px] bg-white border border-[#EAE3D8] hover:border-[#D4C5B2] transition-colors"
                  >
                    <div className="w-16 h-16 rounded-[8px] overflow-hidden shrink-0 bg-[#F3F0EA]">
                      <ProductVisual product={product} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#222222] truncate">{product.title}</p>
                      <p className="text-xs text-[#5C564F] tabular-nums mt-0.5">{formatINR(product.price)}</p>
                      <button
                        type="button"
                        onClick={() => {
                          onAddToCart(product);
                          onClose();
                        }}
                        className="mt-1 text-[11px] font-medium text-[#C86D51] hover:text-[#AE573D]"
                      >
                        Add to bag
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface WishlistDrawerProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onRemove: (productId: string) => void;
  onMoveToCart: (product: Product) => void;
}

export function WishlistDrawer({
  isOpen,
  products,
  onClose,
  onRemove,
  onMoveToCart,
}: WishlistDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Wishlist">
      <div className="fixed inset-0 bg-black/35 backdrop-blur-[2px]" onClick={onClose} />
      <aside className="relative z-10 w-full max-w-md bg-[#FAF9F6] text-[#222222] h-full flex flex-col shadow-2xl border-l border-[#E6DFD5]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6DFD5]">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-[#C86D51] stroke-[1.75]" />
            <h2 className="font-serif text-xl font-semibold">
              Saved Wishlist{' '}
              {products.length > 0 && (
                <span className="font-sans text-sm font-normal text-[#5C564F] tabular-nums">
                  ({products.length})
                </span>
              )}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#5C564F] hover:bg-[#EFEAE2]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {products.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-[#F3F0EA] flex items-center justify-center mb-4 text-[#C86D51]">
              <Heart className="w-7 h-7 stroke-[1.5]" />
            </div>
            <h3 className="font-serif text-xl font-semibold mb-2">No saved gifts yet</h3>
            <p className="text-sm text-[#5C564F] max-w-[240px] leading-relaxed">
              Tap the heart icon on any gift to keep a shortlist for upcoming birthdays and celebrations.
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="flex gap-4 p-3 rounded-[12px] bg-white border border-[#EAE3D8]"
              >
                <div className="w-20 h-20 rounded-[8px] overflow-hidden shrink-0 bg-[#F3F0EA]">
                  <ProductVisual product={product} />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#222222] leading-snug line-clamp-2">
                      {product.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemove(product.id)}
                      aria-label={`Remove ${product.title} from wishlist`}
                      className="text-[#8E857A] hover:text-[#AE573D] p-1 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm font-semibold tabular-nums">{formatINR(product.price)}</span>
                    <button
                      type="button"
                      onClick={() => onMoveToCart(product)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#C86D51] text-white text-xs font-medium hover:bg-[#AE573D] transition-colors whitespace-nowrap"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Add to Bag
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}

