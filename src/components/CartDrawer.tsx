import { useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, CheckCircle2, Gift } from 'lucide-react';
import { CartItem, formatINR } from '../data/catalog';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClearCart: () => void;
}

const FREE_SHIPPING_THRESHOLD = 999;

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
}: CartDrawerProps) {
  const [giftWrap, setGiftWrap] = useState(true);
  const [note, setNote] = useState('');
  const [orderConfirmed, setOrderConfirmed] = useState<{
    orderId: string;
    total: number;
    count: number;
  } | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingFee = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 79;
  const grandTotal = subtotal + shippingFee;
  const progressPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleCheckout = () => {
    const orderNum = `WW-${Math.floor(1000 + Math.random() * 8999)}`;
    setOrderConfirmed({ orderId: orderNum, total: grandTotal, count: totalCount });
    onClearCart();
  };

  const handleClose = () => {
    setOrderConfirmed(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-[2px] transition-opacity"
        onClick={handleClose}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#FAF9F6] text-[#222222] h-full flex flex-col shadow-2xl border-l border-[#E6DFD5]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6DFD5]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C86D51] stroke-[1.75]" />
            <h2 className="font-serif text-xl font-semibold">
              Your Gift Bag{' '}
              {totalCount > 0 && (
                <span className="font-sans text-sm font-normal text-[#5C564F] tabular-nums">
                  ({totalCount})
                </span>
              )}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping bag"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#5C564F] hover:text-[#222222] hover:bg-[#EFEAE2] transition-colors focus-visible:outline-2 focus-visible:outline-[#C86D51]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {orderConfirmed ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-14 h-14 rounded-full bg-[#EEF4EE] text-[#3F6B46] flex items-center justify-center mb-5">
              <CheckCircle2 className="w-8 h-8 stroke-[1.6]" />
            </div>
            <h3 className="font-serif text-2xl font-semibold mb-2">Order Confirmed</h3>
            <p className="text-sm text-[#5C564F] max-w-xs leading-relaxed mb-6">
              Order <span className="font-semibold text-[#222222] tabular-nums">#{orderConfirmed.orderId}</span> is received and being hand-wrapped with care.
            </p>
            <div className="w-full max-w-xs bg-[#F3F0EA] rounded-[12px] p-4 mb-6 text-left text-sm space-y-2 border border-[#E6DFD5]">
              <div className="flex justify-between text-[#5C564F]">
                <span>Items</span>
                <span className="tabular-nums text-[#222222] font-medium">{orderConfirmed.count}</span>
              </div>
              <div className="flex justify-between text-[#5C564F]">
                <span>Wrapping</span>
                <span className="text-[#222222] font-medium">
                  {giftWrap ? 'Complimentary Linen' : 'Standard Box'}
                </span>
              </div>
              <div className="pt-2 border-t border-[#E6DFD5] flex justify-between font-semibold text-[#222222]">
                <span>Total (Preview)</span>
                <span className="tabular-nums">{formatINR(orderConfirmed.total)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-2.5 rounded-[12px] bg-[#C86D51] text-white text-sm font-medium hover:bg-[#AE573D] transition-colors whitespace-nowrap"
            >
              Continue Browsing
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-[#F3F0EA] flex items-center justify-center mb-4 text-[#C86D51]">
              <Gift className="w-7 h-7 stroke-[1.5]" />
            </div>
            <h3 className="font-serif text-xl font-semibold mb-2">Your bag is empty</h3>
            <p className="text-sm text-[#5C564F] max-w-[260px] leading-relaxed mb-6">
              Explore curated hampers, custom engravings, and same-day floral gifts to get started.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-2.5 rounded-[12px] bg-[#C86D51] text-white text-sm font-medium hover:bg-[#AE573D] transition-colors whitespace-nowrap"
            >
              Explore Gifts
            </button>
          </div>
        ) : (
          <>
            <div className="px-6 py-3.5 bg-[#F3F0EA] border-b border-[#E6DFD5]">
              <p className="text-xs text-[#222222] mb-2">
                {remainingForFreeShip === 0 ? (
                  <span className="font-medium text-[#3B6241]">
                    Complimentary Express Shipping unlocked on your order.
                  </span>
                ) : (
                  <>
                    Add <span className="font-semibold tabular-nums">{formatINR(remainingForFreeShip)}</span> more for free Express Shipping.
                  </>
                )}
              </p>
              <div className="w-full h-1.5 rounded-full bg-[#E3DBD0] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#C86D51] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-4 pb-5 border-b border-[#ECE6DC] last:border-b-0"
                >
                  <div className="w-20 h-20 rounded-[10px] overflow-hidden shrink-0 border border-[#E6DFD5] bg-[#F3F0EA]">
                    <ProductVisual product={item.product} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#222222] leading-snug line-clamp-2">
                        {item.product.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemove(item.key)}
                        aria-label={`Remove ${item.product.title}`}
                        className="text-[#8E857A] hover:text-[#AE573D] transition-colors shrink-0 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#DED5C8] rounded-[8px] bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#5C564F] hover:text-[#222222] transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#5C564F] hover:text-[#222222] transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-[#222222] tabular-nums">
                        {formatINR(item.product.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <div className="pt-2 space-y-3">
                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => setGiftWrap(e.target.checked)}
                    className="mt-0.5 accent-[#C86D51] w-4 h-4 rounded"
                  />
                  <span className="text-xs text-[#222222] leading-relaxed">
                    Include complimentary signature linen gift wrap &amp; wax seal
                  </span>
                </label>
                <div>
                  <label htmlFor="gift-note" className="block text-xs font-medium text-[#5C564F] mb-1.5">
                    Greeting card note (optional)
                  </label>
                  <textarea
                    id="gift-note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={2}
                    placeholder="Happy Birthday! Wishing you warmth and joy..."
                    className="w-full rounded-[10px] border border-[#DED5C8] bg-white px-3 py-2 text-xs text-[#222222] placeholder:text-[#9A9185] focus:outline-none focus:border-[#C86D51]"
                  />
                </div>
              </div>
            </div>

            <div className="px-6 py-5 border-t border-[#E6DFD5] bg-white space-y-3">
              <div className="flex justify-between text-xs text-[#5C564F]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#222222]">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-xs text-[#5C564F]">
                <span>Express Shipping</span>
                <span className="tabular-nums font-medium text-[#222222]">
                  {shippingFee === 0 ? 'Free' : formatINR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#222222] pt-2 border-t border-[#EFEAE2]">
                <span>Total</span>
                <span className="tabular-nums">{formatINR(grandTotal)}</span>
              </div>
              <button
                type="button"
                onClick={handleCheckout}
                className="w-full py-3 px-4 rounded-[12px] bg-[#C86D51] text-white text-sm font-medium hover:bg-[#AE573D] transition-colors shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C86D51]"
              >
                Place Order Preview
              </button>
              <p className="text-[11px] text-center text-[#7E766B]">
                Front-end storefront preview — no payment will be charged.
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
