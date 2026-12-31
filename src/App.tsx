import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import { ArtToysHero } from './components/ArtToysHero';
import { LaserSimulator } from './components/LaserSimulator';
import { StoreDetails } from './components/StoreDetails';
import { CartDrawer, type CartItem } from './components/CartDrawer';
import { CATCAGE_VARIANTS, type CatcageVariant } from './data/products';

export const App: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleAddToCart = (variant: CatcageVariant, qty: number) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.variant.id === variant.id);
      if (existing) {
        return prev.map((i) =>
          i.variant.id === variant.id ? { ...i, qty: Math.min(9, i.qty + qty) } : i
        );
      }
      return [...prev, { variant, qty }];
    });
  };

  const handleUpdateQty = (variantId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.variant.id === variantId ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemove = (variantId: string) => {
    setCartItems((prev) => prev.filter((item) => item.variant.id !== variantId));
  };

  const cartCount = cartItems.reduce((sum, i) => sum + i.qty, 0);
  const filteredVariants = CATCAGE_VARIANTS.filter(
    (v) =>
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.specLine.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="page-shell">
      <ArtToysHero
        activeIndex={activeIndex}
        onChangeIndex={setActiveIndex}
        cartCount={cartCount}
        onAddToCart={handleAddToCart}
        onOpenCart={() => setCartOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main>
        <LaserSimulator />
        <StoreDetails
          onSelectVariantAndBuy={(variant) => {
            handleAddToCart(variant, 1);
            setCartOpen(true);
          }}
        />
      </main>

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
        onClear={() => setCartItems([])}
      />

      {/* Quick Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-[#1c0b16]/55 px-4 pt-24 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-3xl border border-white/25 bg-[#2a1222]/90 p-5 text-white shadow-2xl backdrop-blur-xl">
            <div className="flex items-center gap-3 border-b border-white/15 pb-3">
              <Search className="h-4 w-4 text-white/70" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Dynamic, Static, Duo Pack..."
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/45"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="cursor-pointer rounded-full p-1 text-white/70 hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="mt-3 space-y-2">
              {filteredVariants.map((v) => {
                const idx = CATCAGE_VARIANTS.findIndex((item) => item.id === v.id);
                return (
                  <li key={v.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveIndex(idx);
                        setSearchOpen(false);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded-2xl p-2.5 text-left transition hover:bg-white/12"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-12 w-12 items-center justify-center rounded-xl p-1.5"
                          style={{ backgroundColor: v.bg }}
                        >
                          <img src={v.image} alt={v.name} className="h-full w-full object-contain" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{v.name}</p>
                          <p className="text-xs text-white/65">{v.specLine}</p>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-white">
                        ${v.price.toFixed(2)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
