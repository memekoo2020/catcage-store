import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X, CheckCircle2, Truck } from 'lucide-react';
import type { CatcageVariant } from '../data/products';

export interface CartItem {
  variant: CatcageVariant;
  qty: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (variantId: string, delta: number) => void;
  onRemove: (variantId: string) => void;
  onClear: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
}) => {
  const [checkedOut, setCheckedOut] = useState(false);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.variant.price * item.qty, 0);
  const freeShipThreshold = 40;
  const remaining = Math.max(0, freeShipThreshold - subtotal);

  const handleCheckout = () => {
    setCheckedOut(true);
    setTimeout(() => {
      onClear();
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#1c0b16]/55 backdrop-blur-md">
      <div className="flex h-full w-full max-w-md flex-col border-l border-white/20 bg-[#2a1222]/92 text-white shadow-2xl backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-white/15 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-white" />
            <h2 className="text-lg font-normal">Your CATCAGE Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setCheckedOut(false);
              onClose();
            }}
            aria-label="Close cart"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-white/12 bg-white/[0.06] px-6 py-3 text-xs text-white/85">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-white" />
            {remaining === 0 && subtotal > 0 ? (
              <span className="font-medium text-emerald-300">
                Unlocked FREE tracked worldwide shipping!
              </span>
            ) : (
              <span>
                Add <strong className="text-white">${remaining.toFixed(2)}</strong> more for FREE
                tracked shipping
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-white transition-all duration-500"
              style={{ width: `${Math.min(100, (subtotal / freeShipThreshold) * 100)}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {checkedOut ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <CheckCircle2 className="mb-3 h-12 w-12 text-emerald-300" />
              <h3 className="text-xl font-medium">Demo Checkout Confirmed!</h3>
              <p className="mt-2 max-w-xs text-sm font-light text-white/75">
                Your CATCAGE storefront prototype checkout flow works end-to-end. Ready to connect
                to your new Shopify store whenever you launch.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCheckedOut(false);
                  onClose();
                }}
                className="mt-6 cursor-pointer rounded-full bg-white px-6 py-2.5 text-sm font-medium text-[#3A1830]"
              >
                Continue Exploring
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-white/65">
              <ShoppingBag className="mb-3 h-10 w-10 opacity-40" />
              <p className="text-sm font-normal text-white">Your bag is currently empty.</p>
              <p className="mt-1 text-xs font-light text-white/65">
                Pick Dynamic or Static Laser above and click Buy Now.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map(({ variant, qty }) => (
                <li
                  key={variant.id}
                  className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.08] p-3.5"
                >
                  <div
                    className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl p-2"
                    style={{ backgroundColor: variant.bg }}
                  >
                    <img
                      src={variant.image}
                      alt={variant.name}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate text-sm font-medium text-white">
                        CATCAGE {variant.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemove(variant.id)}
                        aria-label={`Remove ${variant.name}`}
                        className="cursor-pointer text-white/50 transition hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs font-light text-white/65">{variant.badge}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-2 py-1">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(variant.id, -1)}
                          aria-label="Decrease item quantity"
                          className="cursor-pointer p-0.5 text-white/80 hover:text-white"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[18px] text-center text-xs font-medium">{qty}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(variant.id, 1)}
                          aria-label="Increase item quantity"
                          className="cursor-pointer p-0.5 text-white/80 hover:text-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-medium text-white">
                        ${(variant.price * qty).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && !checkedOut && (
          <div className="border-t border-white/15 bg-white/[0.06] px-6 py-5">
            <div className="flex items-center justify-between text-sm font-light text-white/80">
              <span>Shipping</span>
              <span>{remaining === 0 ? 'FREE' : '$4.99'}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-lg font-medium text-white">
              <span>Estimated Total</span>
              <span>${(subtotal + (remaining === 0 ? 0 : 4.99)).toFixed(2)} USD</span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="art-spring mt-4 w-full cursor-pointer rounded-full bg-white py-3.5 text-sm font-medium text-[#3A1830] shadow-lg hover:scale-[1.02]"
            >
              Proceed to Checkout
            </button>
            <p className="mt-2.5 text-center text-[11px] font-light text-white/60">
              30-Day Money-Back Guarantee · Secure Encrypted Checkout
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
