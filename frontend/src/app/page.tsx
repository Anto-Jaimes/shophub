'use client';

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Star,
  X,
} from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  rating: number;
  badge?: string;
  imageEmoji: string;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  total: number;
  status: string;
  createdAt: string;
  items: { productId: string; name: string; quantity: number; subtotal: number }[];
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  const loadProducts = useCallback(async () => {
    try {
      setError(null);
      const qs = new URLSearchParams();
      if (selectedCategory !== 'Todas') qs.set('category', selectedCategory);
      if (search.trim()) qs.set('search', search.trim());
      const res = await fetch(`/api/products${qs.toString() ? `?${qs.toString()}` : ''}`);
      if (!res.ok) throw new Error('Error al cargar productos');
      const json = await res.json();
      setProducts(json.data);
      setCategories(['Todas', ...(json.categories || [])]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo conectar con NestJS API');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, search]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadProducts();
    }, 150);
    return () => clearTimeout(t);
  }, [loadProducts]);

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => Number(cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0).toFixed(2)),
    [cart]
  );

  function addToCart(product: Product) {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }

  function updateQty(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId) return item;
          const next = item.quantity + delta;
          if (next <= 0) return null;
          if (next > item.product.stock) return item;
          return { ...item, quantity: next };
        })
        .filter(Boolean) as CartItem[]
    );
  }

  async function handleCheckout(e: FormEvent) {
    e.preventDefault();
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          items: cart.map((c) => ({ productId: c.product.id, quantity: c.quantity })),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'No se pudo procesar la orden');
      setLastOrder(json.data);
      setCart([]);
      setCustomerName('');
      setCustomerEmail('');
      await loadProducts();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al confirmar compra');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-900/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 shadow-lg shadow-violet-600/25">
              <ShoppingBag className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">ShopHub</h1>
              <p className="text-xs text-slate-400">Next.js App Router · NestJS REST API</p>
            </div>
          </div>

          <button
            onClick={() => {
              setLastOrder(null);
              setCartOpen(true);
            }}
            className="relative inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:border-violet-500"
          >
            <ShoppingCart className="h-4 w-4 text-violet-400" />
            Carrito
            {cartCount > 0 && (
              <span className="rounded-full bg-violet-600 px-2 py-0.5 text-xs font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Search & Category filters */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar productos tech..."
              className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-violet-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                  selectedCategory === cat
                    ? 'border-violet-500 bg-violet-600/20 text-violet-200'
                    : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        {/* Product Grid */}
        {loading ? (
          <div className="py-20 text-center text-sm text-slate-400">Cargando catálogo...</div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <article
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition hover:border-violet-500/50"
              >
                <div>
                  <div className="mb-4 flex h-36 items-center justify-center rounded-xl bg-slate-950/80 text-6xl relative">
                    <span>{product.imageEmoji}</span>
                    {product.badge && (
                      <span className="absolute left-3 top-3 rounded-lg bg-violet-600/20 px-2.5 py-1 text-[11px] font-semibold text-violet-300 border border-violet-500/30">
                        {product.badge}
                      </span>
                    )}
                  </div>

                  <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
                    <span>{product.category}</span>
                    <span className="inline-flex items-center gap-1 text-amber-400">
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                      {product.rating}
                    </span>
                  </div>

                  <h2 className="text-base font-semibold text-white">{product.name}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {product.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4">
                  <div>
                    <p className="text-lg font-bold text-white">${product.price.toFixed(2)}</p>
                    <p className="text-[11px] text-slate-400">
                      {product.stock > 0 ? `${product.stock} disponibles` : 'Agotado'}
                    </p>
                  </div>

                  <button
                    disabled={product.stock === 0}
                    onClick={() => addToCart(product)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-violet-500 disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Agregar
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                <Package className="h-5 w-5 text-violet-400" />
                Tu Carrito
              </h2>
              <button
                onClick={() => setCartOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {lastOrder ? (
              <div className="my-auto rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
                <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-emerald-400" />
                <h3 className="text-base font-semibold text-white">¡Orden confirmada!</h3>
                <p className="mt-1 text-xs text-slate-300">Código: {lastOrder.id}</p>
                <p className="mt-2 text-lg font-bold text-emerald-300">
                  Total: ${lastOrder.total.toFixed(2)}
                </p>
                <button
                  onClick={() => setCartOpen(false)}
                  className="mt-5 w-full rounded-xl bg-emerald-600 py-2 text-sm font-medium text-white hover:bg-emerald-500"
                >
                  Seguir comprando
                </button>
              </div>
            ) : cart.length === 0 ? (
              <div className="my-auto text-center text-sm text-slate-400">
                Tu carrito está vacío. Agrega productos del catálogo.
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                  {cart.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{product.imageEmoji}</span>
                        <div>
                          <p className="text-sm font-medium text-white">{product.name}</p>
                          <p className="text-xs text-slate-400">
                            ${product.price.toFixed(2)} c/u
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQty(product.id, -1)}
                          className="rounded-lg bg-slate-800 p-1 text-slate-300 hover:bg-slate-700"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-5 text-center text-sm font-semibold">{quantity}</span>
                        <button
                          onClick={() => updateQty(product.id, 1)}
                          className="rounded-lg bg-slate-800 p-1 text-slate-300 hover:bg-slate-700"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleCheckout} className="mt-5 space-y-3 border-t border-slate-800 pt-4">
                  <div className="flex items-center justify-between text-base font-bold text-white">
                    <span>Total</span>
                    <span>${cartTotal.toFixed(2)}</span>
                  </div>

                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Tu nombre completo"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-violet-500"
                  />
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-violet-500"
                  />

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-xl bg-violet-600 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
                  >
                    {submitting ? 'Procesando orden...' : 'Confirmar compra'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
