import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  BLOG_ARTICLES,
  CATALOG_ITEMS,
  INITIAL_WARRANTY_RECORDS,
  type ActiveView,
  type BlogArticle,
  type CatalogItem,
  type ServiceCategoryId,
  type WarrantyRecord,
} from './data/storeData';
import { auth, testConnection } from './lib/firebase';
import {
  createOrUpdateRepairJob,
  DEFAULT_SITE_SETTINGS,
  fetchPublicBlogs,
  fetchPublicCatalog,
  fetchPublicSettings,
  type SiteSettings,
} from './lib/storeService';
import { IcareHeader } from './components/IcareHeader';
import { HomeView } from './components/HomeView';
import { CatalogView } from './components/CatalogView';
import { BlogView } from './components/BlogView';
import { BookingView } from './components/BookingView';
import { IcareFooter } from './components/IcareFooter';
import { FloatingWidgets } from './components/FloatingWidgets';
import { CartDrawer, type CartEntry } from './components/CartDrawer';
import { WarrantyModal } from './components/WarrantyModal';
import { AdminView } from './components/admin/AdminView';

const STORAGE_KEYS = {
  tickets: 'vttt_warranty_tickets_v2',
  cart: 'vttt_cart_v2',
} as const;

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>(() =>
    window.location.hash === '#admin' ? 'home' : 'home'
  );
  const [adminOpen, setAdminOpen] = useState<boolean>(
    () => window.location.hash === '#admin'
  );

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [catalogItems, setCatalogItems] =
    useState<CatalogItem[]>(CATALOG_ITEMS);
  const [isCatalogSeeded, setIsCatalogSeeded] = useState(false);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(
    DEFAULT_SITE_SETTINGS
  );
  const [blogs, setBlogs] = useState<BlogArticle[]>(BLOG_ARTICLES);

  const [selectedCategory, setSelectedCategory] =
    useState<ServiceCategoryId>('all');
  const [selectedSubTag, setSelectedSubTag] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [bookingCategory, setBookingCategory] =
    useState<Exclude<ServiceCategoryId, 'all'>>('laptop');
  const [bookingNote, setBookingNote] = useState('');

  const [cartItems, setCartItems] = useState<CartEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.cart);
      if (raw) {
        const parsed = JSON.parse(raw) as CartEntry[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore invalid storage
    }
    return [];
  });

  const [warrantyRecords, setWarrantyRecords] = useState<WarrantyRecord[]>(
    () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.tickets);
        if (raw) {
          const parsed = JSON.parse(raw) as WarrantyRecord[];
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // Fallback to seed records
      }
      return INITIAL_WARRANTY_RECORDS;
    }
  );

  const [cartOpen, setCartOpen] = useState(false);
  const [warrantyOpen, setWarrantyOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Firebase startup connection test & Auth state listener
  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, (u) => {
      setAuthUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Hash navigation for #admin
  useEffect(() => {
    const onHash = () => {
      setAdminOpen(window.location.hash === '#admin');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Load public storefront content from Firestore (falls back gracefully to defaults if empty)
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [cloudCatalog, cloudSettings, cloudBlogs] = await Promise.all([
          fetchPublicCatalog(),
          fetchPublicSettings(),
          fetchPublicBlogs(),
        ]);
        if (!active) return;
        if (cloudCatalog && cloudCatalog.length > 0) {
          setCatalogItems(cloudCatalog);
          setIsCatalogSeeded(true);
        }
        if (cloudSettings) {
          setSiteSettings(cloudSettings);
        }
        if (cloudBlogs && cloudBlogs.length > 0) {
          setBlogs(cloudBlogs);
        }
      } catch {
        // Graceful fallback to local bundled content when rules/network unavailable
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cartItems));
    } catch {
      // Ignore quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.tickets, JSON.stringify(warrantyRecords));
    } catch {
      // Ignore quota errors
    }
  }, [warrantyRecords]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  const openAdmin = () => {
    window.location.hash = 'admin';
    setAdminOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitAdmin = () => {
    window.location.hash = '';
    setAdminOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateTo = (
    view: ActiveView,
    category: ServiceCategoryId = 'all',
    subTag: string = 'all'
  ) => {
    setAdminOpen(false);
    setActiveView(view);
    setSelectedCategory(category);
    setSelectedSubTag(subTag);
    if (view === 'booking' && category !== 'all') {
      setBookingCategory(category);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (q: string) => {
    setSearchQuery(q);
    setAdminOpen(false);
    setActiveView('catalog');
    setSelectedCategory('all');
    setSelectedSubTag('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCardAction = (item: CatalogItem) => {
    if (item.itemType === 'product' && item.price !== null) {
      setCartItems((prev) => {
        const existing = prev.find((e) => e.product.id === item.id);
        if (existing) {
          return prev.map((e) =>
            e.product.id === item.id ? { ...e, quantity: e.quantity + 1 } : e
          );
        }
        return [...prev, { product: item, quantity: 1 }];
      });
      setToast(`Đã thêm "${item.title}" vào giỏ.`);
    } else {
      setBookingCategory(item.category);
      setBookingNote(`Cần tư vấn / đặt lịch: ${item.title}`);
      setActiveView('booking');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleShowcaseAction = (
    category: Exclude<ServiceCategoryId, 'all'>
  ) => {
    setBookingCategory(category);
    setBookingNote('');
    setActiveView('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateTicket = (ticket: WarrantyRecord) => {
    setWarrantyRecords((prev) => [ticket, ...prev]);
    // Push public booking ticket straight to Firestore so Admin sees it immediately
    createOrUpdateRepairJob({
      ...ticket,
      priceAmount: 0,
    }).catch(() => {
      // Ticket stays saved locally even if offline
    });
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((e) =>
          e.product.id === productId
            ? { ...e, quantity: e.quantity + delta }
            : e
        )
        .filter((e) => e.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCartItems((prev) => prev.filter((e) => e.product.id !== productId));
  };

  const totalCartCount = cartItems.reduce((sum, e) => sum + e.quantity, 0);

  if (adminOpen) {
    return (
      <>
        <AdminView
          user={authUser}
          authReady={authReady}
          catalogItems={catalogItems}
          isCatalogSeeded={isCatalogSeeded}
          siteSettings={siteSettings}
          blogs={blogs}
          onExitAdmin={exitAdmin}
          onCatalogUpdated={(next) => {
            setCatalogItems(next);
            setIsCatalogSeeded(true);
          }}
          onSettingsUpdated={setSiteSettings}
          onBlogsUpdated={setBlogs}
          onJobsUpdated={(jobs) => {
            if (jobs.length > 0) setWarrantyRecords(jobs);
          }}
          onNotify={notify}
        />

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white text-sm px-4 py-3 rounded-lg shadow-lg"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <IcareHeader
        activeView={activeView}
        activeCategory={selectedCategory}
        cartCount={totalCartCount}
        searchQuery={searchQuery}
        settings={siteSettings}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        onNavigate={navigateTo}
        onOpenCart={() => setCartOpen(true)}
        onOpenWarranty={() => setWarrantyOpen(true)}
        onOpenAdmin={openAdmin}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            catalogItems={catalogItems}
            settings={siteSettings}
            onNavigate={navigateTo}
            onCardAction={handleCardAction}
            onShowcaseAction={handleShowcaseAction}
          />
        )}

        {(activeView === 'catalog' || activeView === 'onsite') && (
          <CatalogView
            mode={activeView}
            catalogItems={catalogItems}
            selectedCategory={selectedCategory}
            selectedSubTag={selectedSubTag}
            searchQuery={searchQuery}
            onSelectCategory={setSelectedCategory}
            onSelectSubTag={setSelectedSubTag}
            onClearSearch={() => setSearchQuery('')}
            onGoHome={() => navigateTo('home', 'all')}
            onCardAction={handleCardAction}
          />
        )}

        {activeView === 'blog' && (
          <BlogView
            articles={blogs}
            onGoHome={() => navigateTo('home', 'all')}
            onBookNow={() => navigateTo('booking', 'laptop')}
          />
        )}

        {activeView === 'booking' && (
          <BookingView
            preselectedCategory={bookingCategory}
            preselectedNote={bookingNote}
            onCreateTicket={handleCreateTicket}
            onOpenWarranty={() => setWarrantyOpen(true)}
          />
        )}
      </main>

      <IcareFooter
        settings={siteSettings}
        onNavigate={navigateTo}
        onOpenWarranty={() => setWarrantyOpen(true)}
        onOpenAdmin={openAdmin}
      />

      <FloatingWidgets
        cartCount={totalCartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveCartItem}
        onClearCart={() => setCartItems([])}
      />

      <WarrantyModal
        isOpen={warrantyOpen}
        onClose={() => setWarrantyOpen(false)}
        records={warrantyRecords}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 max-w-sm w-[calc(100%-2rem)] bg-slate-900 text-white text-sm px-4 py-3 rounded-lg shadow-lg flex items-center justify-between gap-3"
        >
          <span className="truncate">{toast}</span>
          <button
            type="button"
            onClick={() => {
              setToast(null);
              setCartOpen(true);
            }}
            className="text-xs font-bold text-amber-300 hover:text-white whitespace-nowrap shrink-0"
          >
            Xem giỏ
          </button>
        </div>
      )}
    </div>
  );
}
