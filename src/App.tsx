import { useState, useEffect, useMemo, type FormEvent } from 'react';
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  Star,
  ArrowRight,
  Cake,
  PenTool,
  Lamp,
  Package,
  Coffee,
  Flower2,
  Droplets,
  Watch,
  Briefcase,
  Gem,
  Smile,
  Check,
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
} from 'lucide-react';
import {
  CATEGORIES,
  PRODUCTS,
  TESTIMONIALS,
  formatINR,
  type CartItem,
  type CategoryIconKey,
  type Product,
} from './data/catalog';
import { ProductVisual, SafeImage } from './components/ProductVisual';
import { CartDrawer } from './components/CartDrawer';
import { SearchOverlay, WishlistDrawer } from './components/Overlays';

function CategoryIcon({ icon, className }: { icon: CategoryIconKey; className: string }) {
  const props = { className: `w-6 h-6 stroke-[1.45] ${className}` };
  switch (icon) {
    case 'cake':
      return <Cake {...props} />;
    case 'heart':
      return <Heart {...props} />;
    case 'pen-tool':
      return <PenTool {...props} />;
    case 'lamp':
      return <Lamp {...props} />;
    case 'package':
      return <Package {...props} />;
    case 'coffee':
      return <Coffee {...props} />;
    case 'flower':
      return <Flower2 {...props} />;
    case 'droplets':
      return <Droplets {...props} />;
    case 'watch':
      return <Watch {...props} />;
    case 'briefcase':
      return <Briefcase {...props} />;
    case 'gem':
      return <Gem {...props} />;
    case 'smile':
      return <Smile {...props} />;
  }
}

const PAYMENT_BADGES = ['UPI', 'Visa', 'Mastercard', 'RuPay', 'COD'];

const NAV_LINKS = [
  { label: 'Home', href: '#top' },
  { label: 'Shop All', href: '#products' },
  { label: 'Categories', href: '#categories' },
  { label: 'Contact', href: '#contact' },
];
<SafeImage
src="/images/hero-gift.jpg"
  alt="Hero gift collection showcase"
  fallbackTitle="Hero Gift Image"
  ratioHint="4:3"
  className="w-full h-full object-cover"
/>

export default function App() {
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('ww_cart_v1');
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ww_wishlist_v1');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [toast, setToast] = useState<string | null>(null);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSent, setContactSent] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('ww_cart_v1', JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('ww_wishlist_v1', JSON.stringify(wishlistIds));
    } catch {
      // ignore storage errors
    }
  }, [wishlistIds]);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      return !activeCategoryId || product.categoryId === activeCategoryId;
    });
  }, [activeCategoryId]);

  const wishlistProducts = useMemo(
    () => PRODUCTS.filter((p) => wishlistIds.includes(p.id)),
    [wishlistIds]
  );

  const activeCategoryLabel = activeCategoryId
    ? CATEGORIES.find((c) => c.id === activeCategoryId)?.label
    : null;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id.replace('#', ''));
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCategorySelect = (categoryId: string) => {
    const hasExactProducts = PRODUCTS.some((p) => p.categoryId === categoryId);

    if (hasExactProducts) {
      setActiveCategoryId((prev) => (prev === categoryId ? null : categoryId));
    } else {
      setActiveCategoryId(null);
    }
    scrollToSection('products');
  };

  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.key === product.id);
      if (existing) {
        return prev.map((item) =>
          item.key === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { key: product.id, product, quantity: 1 }];
    });

    showToast(`Added ${product.title.split(' ').slice(0, 3).join(' ')} to bag`);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleToggleWishlist = (product: Product) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(product.id);
      if (exists) {
        showToast('Removed from wishlist');
        return prev.filter((id) => id !== product.id);
      }
      showToast('Saved to wishlist');
      return [...prev, product.id];
    });
  };

  const handleNewsletterSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterDone(true);
    setNewsletterEmail('');
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) return;
    setContactSent(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
    showToast('Message sent — our gifting desk will reply shortly');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#222222]">
      {/* Slim Non-Sticky Announcement Bar */}
      {showAnnouncement && (
        <div className="bg-[#222222] text-[#FAF9F6] text-[12px] leading-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-center relative">
            <p className="text-center truncate pr-6 tracking-[0.01em]">
              Free Express Shipping on orders over ₹999
              <span className="mx-2 text-[#D4AF37]" aria-hidden="true">
                |
              </span>
              Same-Day Delivery Available
            </p>
            <button
              type="button"
              onClick={() => setShowAnnouncement(false)}
              aria-label="Dismiss announcement"
              className="absolute right-3 sm:right-6 p-1 text-[#C8C0B6] hover:text-white transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Sticky Header Navbar */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E6DFD5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Left: Mobile toggle + Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="lg:hidden w-9 h-9 rounded-[8px] flex items-center justify-center text-[#222222] hover:bg-[#EFEAE2] transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <a
              href="#top"
              className="font-serif text-[22px] sm:text-[24px] font-semibold tracking-tight text-[#222222] whitespace-nowrap shrink-0"
            >
              Wrap &amp; Wonder
            </a>
          </div>

          {/* Center: Clean single-line links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-[13.5px] font-medium text-[#4B453E]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.href);
                }}
                className="relative py-1 whitespace-nowrap shrink-0 hover:text-[#222222] transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-[#C86D51] after:transition-all after:duration-200 hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right: Utility Icons */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search gifts"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-[#222222] hover:bg-[#EFEAE2] transition-colors focus-visible:outline-2 focus-visible:outline-[#C86D51]"
            >
              <Search className="w-[18px] h-[18px] stroke-[1.75]" />
            </button>
            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label="Open wishlist"
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-[#222222] hover:bg-[#EFEAE2] transition-colors focus-visible:outline-2 focus-visible:outline-[#C86D51]"
            >
              <Heart className="w-[18px] h-[18px] stroke-[1.75]" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#222222] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums leading-none">
                  {wishlistIds.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open shopping cart"
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-[#222222] hover:bg-[#EFEAE2] transition-colors focus-visible:outline-2 focus-visible:outline-[#C86D51]"
            >
              <ShoppingBag className="w-[18px] h-[18px] stroke-[1.75]" />
              {totalCartCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#C86D51] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums leading-none">
                  {totalCartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E6DFD5] bg-[#FAF9F6] px-4 py-3 space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  scrollToSection(link.href);
                }}
                className="block py-2.5 px-3 rounded-[8px] text-sm font-medium text-[#222222] hover:bg-[#EFEAE2] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 sm:pt-10 sm:pb-16 lg:pt-12 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Editorial Copy Left */}
            <div className="lg:col-span-5 flex flex-col justify-center py-2 lg:py-8">
              <p className="text-xs font-medium tracking-[0.04em] text-[#9B7B16] mb-4">
                Curated Gifting · Hand-Wrapped &amp; Wax-Sealed
              </p>
              <h1
                className="font-serif font-semibold text-[#222222] leading-[1.12] tracking-[-0.015em]"
                style={{ fontSize: 'clamp(2.35rem, 4.2vw, 3.65rem)', textWrap: 'balance' }}
              >
                Thoughtful Gifts for Every Moment
              </h1>
              <p className="mt-5 text-[15px] sm:text-base text-[#5C564F] leading-[1.68] max-w-[46ch]">
                Discover artisanal hampers, engraved keepsakes, fresh blooms, and self-care rituals—thoughtfully wrapped and delivered right to their doorstep.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategoryId(null);
                    scrollToSection('products');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[12px] bg-[#C86D51] text-white text-sm font-medium hover:bg-[#AE573D] transition-all duration-200 shadow-sm hover:-translate-y-0.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C86D51]"
                >
                  Shop All Gifts
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('categories')}
                  className="inline-flex items-center justify-center px-6 py-3 rounded-[12px] border border-[#222222]/20 bg-white text-[#222222] text-sm font-medium hover:border-[#C86D51] hover:text-[#C86D51] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C86D51]"
                >
                  Browse Categories
                </button>
              </div>
              <div className="mt-8 pt-6 border-t border-[#E6DFD5] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#5C564F]">
                <span>4.9/5 customer rating</span>
                <span aria-hidden="true" className="text-[#C8B9A6]">
                  ·
                </span>
                <span>Same-day dispatch</span>
                <span aria-hidden="true" className="text-[#C8B9A6]">
                  ·
                </span>
                <span>Free note card included</span>
              </div>
            </div>

            {/* Editorial Gift Box Image Right */}
            <div className="lg:col-span-7 flex">
              <div className="relative w-full aspect-[4/3] lg:aspect-auto lg:min-h-[460px] rounded-[12px] overflow-hidden border border-[#E6DFD5] bg-[#F3F0EA] shadow-sm">
                <SafeImage
                  src="https://images.pexels.com/photos/12714316/pexels-photo-12714316.jpeg"
                  alt="Hero gift collection showcase"
                  fallbackTitle="Hero Gift Image"
                  ratioHint="4:3"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* All Categories Grid (Core Section — 12 categories) */}
        <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 border-t border-[#ECE6DC]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <h2 className="font-serif text-[28px] sm:text-[34px] font-semibold text-[#222222] leading-tight">
                Shop by Category
              </h2>
              <p className="text-sm text-[#5C564F] mt-1.5 max-w-[54ch]">
                Every celebration covered, from heirloom home keepsakes to same-day floral stems and curated gourmet boxes.
              </p>
            </div>
            {activeCategoryId && (
              <button
                type="button"
                onClick={() => setActiveCategoryId(null)}
                className="text-xs font-medium text-[#C86D51] hover:text-[#AE573D] underline underline-offset-4 self-start sm:self-auto whitespace-nowrap"
              >
                Show all categories
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 sm:gap-5">
            {CATEGORIES.map((category) => {
              const isSelected = activeCategoryId === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleCategorySelect(category.id)}
                  className={`group flex flex-col items-center text-center rounded-[12px] p-4 border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#C86D51] ${
                    isSelected
                      ? 'bg-[#F7EAE5] border-[#C86D51]'
                      : 'bg-white border-[#EAE3D8] hover:border-[#D7C6B3]'
                  }`}
                >
                  <div
                    className={`w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full overflow-hidden flex items-center justify-center mb-3.5 transition-transform duration-200 group-hover:scale-105 ${category.toneClass} border border-black/[0.04]`}
                  >
                    {category.image ? (
                      <img
                        src={category.image}
                        alt={category.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <CategoryIcon icon={category.icon} className={category.iconColorClass} />
                    )}
                  </div>
                  <h3 className="font-sans text-[13px] font-semibold text-[#222222] leading-snug line-clamp-2 min-h-[34px] flex items-center">
                    {category.label}
                  </h3>
                  <p className="mt-1 text-[11px] text-[#756C61] tabular-nums">
                    {category.itemCount} gifts
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Trending Product Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 border-t border-[#ECE6DC]">
          <div id="products" className="scroll-mt-24">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-serif text-[28px] sm:text-[34px] font-semibold text-[#222222] leading-tight">
                  Trending &amp; Bestselling Gifts
                </h2>
                <p className="text-sm text-[#5C564F] mt-1.5">
                  {activeCategoryLabel
                    ? `Showing ${activeCategoryLabel} · ${filteredProducts.length} curated items`
                    : `${filteredProducts.length} handpicked articles ready to wrap and send`}
                </p>
              </div>
              {activeCategoryId !== null && (
                <button
                  type="button"
                  onClick={() => setActiveCategoryId(null)}
                  className="text-xs font-medium text-[#C86D51] hover:text-[#AE573D] underline underline-offset-4 self-start md:self-auto whitespace-nowrap"
                >
                  Clear filter
                </button>
              )}
            </div>

            {/* 4-Column Responsive Product Grid */}
            {filteredProducts.length === 0 ? (
              <div className="rounded-[12px] bg-[#F3F0EA] border border-[#E6DFD5] p-12 text-center">
                <p className="font-serif text-xl text-[#222222] mb-2">
                  No gifts match this category
                </p>
                <p className="text-sm text-[#5C564F] mb-5">
                  Try clearing your category filter to view all trending articles.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveCategoryId(null)}
                  className="px-5 py-2.5 rounded-[12px] bg-[#C86D51] text-white text-sm font-medium hover:bg-[#AE573D] transition-colors"
                >
                  Show All Gifts
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredProducts.map((product) => {
                  const isWishlisted = wishlistIds.includes(product.id);
                  const savingsPct =
                    product.originalPrice && product.originalPrice > product.price
                      ? Math.round(
                          ((product.originalPrice - product.price) / product.originalPrice) * 100
                        )
                      : 0;

                  return (
                    <article
                      key={product.id}
                      className="group flex flex-col bg-white rounded-[12px] border border-[#EAE3D8] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                    >
                      {/* Media Container */}
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3F0EA]">
                        <ProductVisual
                          product={product}
                          className="transition-transform duration-300 group-hover:scale-[1.03]"
                        />

                        {product.badge && (
                          <span
                            className={`absolute top-3 left-3 px-2.5 py-1 rounded-[6px] text-[11px] font-medium tracking-[0.01em] shadow-sm ${
                              product.badge === '20% Off'
                                ? 'bg-[#C86D51] text-white'
                                : 'bg-[#FAF9F6]/95 text-[#222222]'
                            }`}
                          >
                            {product.badge}
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => handleToggleWishlist(product)}
                          aria-label={
                            isWishlisted
                              ? `Remove ${product.title} from wishlist`
                              : `Save ${product.title} to wishlist`
                          }
                          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors ${
                            isWishlisted
                              ? 'bg-[#C86D51] text-white'
                              : 'bg-[#FAF9F6]/90 text-[#4A433C] hover:bg-white hover:text-[#C86D51]'
                          }`}
                        >
                          <Heart
                            className="w-4 h-4 stroke-[1.8]"
                            fill={isWishlisted ? 'currentColor' : 'none'}
                          />
                        </button>
                      </div>

                      {/* Uniform Metadata Body */}
                      <div className="flex flex-col flex-1 p-4">
                        <p className="text-[11px] text-[#7A7166] truncate">
                          {product.categoryLabel}
                        </p>
                        <h3 className="mt-1 font-sans text-[14.5px] font-semibold text-[#222222] leading-snug line-clamp-2 min-h-[40px]">
                          {product.title}
                        </h3>

                        {/* Rating + Review Count */}
                        <div className="mt-2 flex items-center gap-1.5 text-xs text-[#5C564F]">
                          <Star
                            className="w-3.5 h-3.5 text-[#D4AF37] shrink-0"
                            fill="#D4AF37"
                          />
                          <span className="font-medium text-[#222222] tabular-nums">
                            {product.rating.toFixed(1)}
                          </span>
                          <span aria-hidden="true" className="text-[#C8B9A6]">
                            ·
                          </span>
                          <span className="tabular-nums">{product.reviewCount} reviews</span>
                        </div>

                        {/* Price + Action pushed cleanly to baseline */}
                        <div className="mt-auto pt-4">
                          <div className="flex items-baseline gap-2 mb-3">
                            <span className="text-[16px] font-semibold text-[#222222] tabular-nums">
                              {formatINR(product.price)}
                            </span>
                            {product.originalPrice && (
                              <span className="text-xs text-[#8D8377] line-through tabular-nums">
                                {formatINR(product.originalPrice)}
                              </span>
                            )}
                            {savingsPct > 0 && (
                              <span className="text-[11px] font-medium text-[#B0583D] tabular-nums ml-auto">
                                Save {savingsPct}%
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAddToCart(product)}
                            className="w-full py-2.5 px-4 rounded-[10px] bg-[#C86D51] text-white text-[13px] font-medium hover:bg-[#AE573D] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#C86D51]"
                          >
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Customer Testimonials */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="font-serif text-[28px] sm:text-[34px] font-semibold text-[#222222]">
              Loved by Thoughtful Gifters
            </h2>
            <p className="text-sm text-[#5C564F] mt-2">
              Real notes from customers celebrating birthdays, weddings, and milestones across India.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <figure
                key={t.id}
                className="flex flex-col justify-between rounded-[12px] bg-white border border-[#EAE3D8] p-6 transition-shadow duration-200 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center gap-0.5 mb-4" aria-label={`${t.rating} out of 5 stars`}>
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-4 h-4 text-[#D4AF37]"
                        fill="#D4AF37"
                      />
                    ))}
                  </div>
                  <blockquote className="text-sm text-[#35302B] leading-[1.68]">
                    &ldquo;{t.quote}&rdquo;
                  </blockquote>
                </div>
                <figcaption className="mt-6 pt-4 border-t border-[#F0EAE1] flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-[#222222]">{t.name}</p>
                    <p className="text-[#756C61] mt-0.5">{t.city}</p>
                  </div>
                  <span className="text-[#8E8478]">{t.giftLabel}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 border-t border-[#ECE6DC] scroll-mt-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Contact Details */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h2 className="font-serif text-[28px] sm:text-[34px] font-semibold text-[#222222] leading-tight">
                  Get in Touch
                </h2>
                <p className="mt-2.5 text-sm text-[#5C564F] leading-relaxed max-w-[42ch]">
                  Have a question about custom engraving, same-day delivery, or bulk corporate gifting? Our studio team is happy to help.
                </p>
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-[10px] bg-[#F3F0EA] border border-[#E6DFD5] flex items-center justify-center shrink-0 text-[#C86D51]">
                    <Mail className="w-4 h-4 stroke-[1.75]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#222222]">Email</p>
                    <p className="text-sm text-[#5C564F] mt-0.5">care@wrapandwonder.in</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-[10px] bg-[#F3F0EA] border border-[#E6DFD5] flex items-center justify-center shrink-0 text-[#C86D51]">
                    <Phone className="w-4 h-4 stroke-[1.75]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#222222]">Phone &amp; WhatsApp</p>
                    <p className="text-sm text-[#5C564F] mt-0.5 tabular-nums">+91 98201 44500</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-[10px] bg-[#F3F0EA] border border-[#E6DFD5] flex items-center justify-center shrink-0 text-[#C86D51]">
                    <Clock className="w-4 h-4 stroke-[1.75]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#222222]">Studio Hours</p>
                    <p className="text-sm text-[#5C564F] mt-0.5">Monday – Sunday, 9:00 AM – 8:00 PM</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-[10px] bg-[#F3F0EA] border border-[#E6DFD5] flex items-center justify-center shrink-0 text-[#C86D51]">
                    <MapPin className="w-4 h-4 stroke-[1.75]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#222222]">Studio</p>
                    <p className="text-sm text-[#5C564F] mt-0.5">
                      12th Main, Indiranagar, Bengaluru 560038
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7 bg-white rounded-[12px] border border-[#EAE3D8] p-6 sm:p-8 shadow-sm">
              {contactSent ? (
                <div className="py-10 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#EEF4EE] text-[#3F6B46] flex items-center justify-center mx-auto">
                    <Check className="w-6 h-6 stroke-[2]" />
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-[#222222]">
                    Thank you for reaching out
                  </h3>
                  <p className="text-sm text-[#5C564F] max-w-sm mx-auto leading-relaxed">
                    Your inquiry has been received. Our gifting concierge will respond within a few hours during studio hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => setContactSent(false)}
                    className="mt-2 inline-flex items-center justify-center px-5 py-2.5 rounded-[10px] border border-[#DED5C8] text-xs font-medium text-[#222222] hover:border-[#C86D51] hover:text-[#C86D51] transition-colors"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-medium text-[#222222] mb-1.5">
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-[10px] border border-[#DED5C8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#222222] placeholder:text-[#9A9185] focus:outline-none focus:bg-white focus:border-[#C86D51]"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-medium text-[#222222] mb-1.5">
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-[10px] border border-[#DED5C8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#222222] placeholder:text-[#9A9185] focus:outline-none focus:bg-white focus:border-[#C86D51]"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-medium text-[#222222] mb-1.5">
                      How can we help?
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Tell us about your gift order, custom engraving request, or delivery timing..."
                      className="w-full rounded-[10px] border border-[#DED5C8] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#222222] placeholder:text-[#9A9185] focus:outline-none focus:bg-white focus:border-[#C86D51]"
                    />
                  </div>
                  <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[12px] bg-[#C86D51] text-white text-sm font-medium hover:bg-[#AE573D] transition-colors shadow-sm whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C86D51]"
                    >
                      <Send className="w-4 h-4" />
                      Send Message
                    </button>
                    <span className="text-[11px] text-[#7A7166]">
                      Preview form — typically replies within 2 hours.
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Multi-Column Boutique Footer */}
      <footer className="bg-[#1E1C1A] text-[#FAF9F6] mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#34302C]">
            {/* Brand Bio */}
            <div className="lg:col-span-4 space-y-4">
              <a href="#top" className="font-serif text-2xl font-semibold tracking-tight text-[#FAF9F6]">
                Wrap &amp; Wonder
              </a>
              <p className="text-sm text-[#C7BEB4] leading-relaxed max-w-[34ch]">
                A boutique gifting house crafting curated hampers, engraved keepsakes, and floral rituals wrapped with quiet care for every milestone.
              </p>
              <div className="pt-2 space-y-2 text-xs text-[#C7BEB4]">
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>care@wrapandwonder.in</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span className="tabular-nums">+91 98201 44500 (9 AM – 8 PM)</span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Indiranagar, Bengaluru · Delivering Pan-India</span>
                </p>
              </div>
            </div>

            {/* Quick Links */}
            <div className="lg:col-span-2">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.06em] text-[#E6DFD5] mb-4">
                Quick Links
              </h3>
              <ul className="space-y-2.5 text-sm text-[#C7BEB4]">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('top')}
                    className="hover:text-white transition-colors"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('products')}
                    className="hover:text-white transition-colors"
                  >
                    Shop All Gifts
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('categories')}
                    className="hover:text-white transition-colors"
                  >
                    Shop by Category
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('contact')}
                    className="hover:text-white transition-colors"
                  >
                    Contact Us
                  </button>
                </li>
              </ul>
            </div>

            {/* Categories */}
            <div className="lg:col-span-2">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.06em] text-[#E6DFD5] mb-4">
                Categories
              </h3>
              <ul className="space-y-2.5 text-sm text-[#C7BEB4]">
                {CATEGORIES.slice(0, 6).map((cat) => (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => handleCategorySelect(cat.id)}
                      className="hover:text-white transition-colors text-left"
                    >
                      {cat.shortLabel}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Newsletter */}
            <div className="lg:col-span-4 space-y-4">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.06em] text-[#E6DFD5]">
                Join the Gifting List
              </h3>
              <p className="text-sm text-[#C7BEB4] leading-relaxed">
                Receive festive hamper previews, seasonal notes, and early access to limited keepsakes.
              </p>
              {newsletterDone ? (
                <div className="flex items-center gap-2 rounded-[10px] bg-[#2D2A26] border border-[#453F38] px-4 py-3 text-sm text-[#EAE2D8]">
                  <Check className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  <span>Thank you for subscribing to Wrap &amp; Wonder.</span>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email"
                    aria-label="Email address for newsletter"
                    className="flex-1 min-w-0 rounded-[10px] bg-[#2A2724] border border-[#3F3A35] px-3.5 py-2.5 text-sm text-white placeholder:text-[#988E83] focus:outline-none focus:border-[#C86D51]"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-[10px] bg-[#C86D51] text-white text-sm font-medium hover:bg-[#AE573D] transition-colors whitespace-nowrap shrink-0"
                  >
                    Subscribe
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A79E93]">
            <p>© {new Date().getFullYear()} Wrap &amp; Wonder. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[#8E857A]">We accept</span>
              {PAYMENT_BADGES.map((badge) => (
                <span
                  key={badge}
                  className="px-2.5 py-1 rounded-[6px] bg-[#2B2825] border border-[#3D3833] text-[11px] font-medium text-[#E4DBD0]"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* Subtle Bottom Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#222222] text-[#FAF9F6] text-xs font-medium shadow-lg border border-[#3D3833] flex items-center gap-2 whitespace-nowrap"
        >
          <Check className="w-3.5 h-3.5 text-[#D4AF37]" />
          {toast}
        </div>
      )}

      {/* Interactive Drawers & Modals */}
      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveCartItem}
        onClearCart={() => setCart([])}
      />

      <WishlistDrawer
        isOpen={wishlistOpen}
        products={wishlistProducts}
        onClose={() => setWishlistOpen(false)}
        onRemove={(id) => setWishlistIds((prev) => prev.filter((item) => item !== id))}
        onMoveToCart={(product) => {
          handleAddToCart(product);
          setWishlistIds((prev) => prev.filter((id) => id !== product.id));
        }}
      />

      <SearchOverlay
        isOpen={searchOpen}
        products={PRODUCTS}
        categories={CATEGORIES}
        onClose={() => setSearchOpen(false)}
        onAddToCart={(product) => handleAddToCart(product)}
        onSelectCategory={handleCategorySelect}
      />
    </div>
  );
}
