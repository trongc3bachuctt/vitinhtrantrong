import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  BUSINESS_INFO,
  type BlogArticle,
  type CatalogItem,
  type WarrantyRecord,
} from '../data/storeData';

export interface SiteSettings {
  name: string;
  tagline: string;
  hotlineDisplay: string;
  address: string;
  email: string;
  facebookLabel: string;
  facebookHref: string;
  googleMapsHref: string;
  hoursWeekday: string;
  hoursSunday: string;
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  announcement: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  name: BUSINESS_INFO.name,
  tagline: BUSINESS_INFO.tagline,
  hotlineDisplay: BUSINESS_INFO.hotlineDisplay,
  address: BUSINESS_INFO.address,
  email: BUSINESS_INFO.email,
  facebookLabel: BUSINESS_INFO.facebookLabel,
  facebookHref: BUSINESS_INFO.facebookHref,
  googleMapsHref: BUSINESS_INFO.googleMapsHref,
  hoursWeekday: BUSINESS_INFO.hoursWeekday,
  hoursSunday: BUSINESS_INFO.hoursSunday,
  heroKicker: 'VI TÍNH TRẦN TRỌNG · BA CHÚC, AN GIANG',
  heroTitle: 'Sửa Máy Tính, Laptop & Máy In Tận Nơi 60 Phút',
  heroSubtitle:
    'Kiểm tra đúng lỗi · Báo giá minh bạch · Bảo hành rõ ràng tại cửa hàng và tận nhà',
  announcement: '',
};

export interface TransactionRecord {
  id: string;
  type: 'income' | 'expense';
  category: string;
  title: string;
  amount: number;
  date: string; // YYYY-MM-DD
  paymentMethod: 'cash' | 'transfer';
  linkedJobCode?: string;
  note?: string;
  createdBy: string;
}

export interface RepairJobExtended extends WarrantyRecord {
  technician?: string;
  priceAmount?: number;
}

function makeDocId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

/**
 * Generates the next ascending sequential code like TT-2026-01, TT-2026-02, ...
 * Scans all provided existing codes for the current year and increments the max number.
 */
export function getNextSequentialTicketCode(
  existingCodes: Array<string | undefined | null>,
  prefix: string = 'TT'
): string {
  const year = new Date().getFullYear();
  const pattern = new RegExp(`^${prefix}-${year}-(\\d+)$`, 'i');
  let maxSeq = 0;

  for (const raw of existingCodes) {
    if (!raw) continue;
    const match = raw.trim().match(pattern);
    if (match) {
      const n = parseInt(match[1], 10);
      if (Number.isFinite(n) && n > maxSeq) maxSeq = n;
    }
  }

  return `${prefix}-${year}-${String(maxSeq + 1).padStart(2, '0')}`;
}

// ---------- PUBLIC STOREFRONT LOADERS ----------
export async function fetchPublicCatalog(): Promise<CatalogItem[] | null> {
  const path = 'catalogItems';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    if (snap.empty) return null;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CatalogItem, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchPublicSettings(): Promise<SiteSettings | null> {
  const path = 'siteSettings/main';
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'main'));
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<SiteSettings>;
    return { ...DEFAULT_SITE_SETTINGS, ...data };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function fetchPublicBlogs(): Promise<BlogArticle[] | null> {
  const path = 'blogPosts';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    if (snap.empty) return null;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BlogArticle, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

// ---------- CATALOG CRUD (ADMIN) ----------
export async function saveCatalogItem(item: CatalogItem): Promise<CatalogItem> {
  const id = item.id && /^[a-zA-Z0-9_-]+$/.test(item.id) ? item.id : makeDocId('sp');
  const path = `catalogItems/${id}`;
  const payload = {
    title: item.title.trim().slice(0, 160),
    category: item.category,
    categoryLabel: item.categoryLabel.trim().slice(0, 60),
    subTag: item.subTag.trim().slice(0, 60),
    itemType: item.itemType,
    modes: item.modes.length > 0 ? item.modes.slice(0, 2) : ['store'],
    price: item.price === null ? null : Math.max(0, Math.round(item.price)),
    priceDisplay: (item.priceDisplay || '').trim().slice(0, 60),
    duration: item.duration.trim().slice(0, 60),
    warranty: item.warranty.trim().slice(0, 60),
    image: item.image.trim().slice(0, 500),
    imageAlt: (item.imageAlt || item.title).trim().slice(0, 200),
    spec: item.spec.trim().slice(0, 500),
    featured: Boolean(item.featured),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'catalogItems', id), payload);
    return { ...item, id };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeCatalogItem(id: string): Promise<void> {
  const path = `catalogItems/${id}`;
  try {
    await deleteDoc(doc(db, 'catalogItems', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---------- SITE SETTINGS (ADMIN) ----------
export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const path = 'siteSettings/main';
  const payload = {
    name: settings.name.trim().slice(0, 100),
    tagline: settings.tagline.trim().slice(0, 100),
    hotlineDisplay: settings.hotlineDisplay.trim().slice(0, 30),
    address: settings.address.trim().slice(0, 240),
    email: settings.email.trim().slice(0, 120),
    facebookLabel: settings.facebookLabel.trim().slice(0, 100),
    facebookHref: settings.facebookHref.trim().slice(0, 400),
    googleMapsHref: settings.googleMapsHref.trim().slice(0, 500),
    hoursWeekday: settings.hoursWeekday.trim().slice(0, 100),
    hoursSunday: settings.hoursSunday.trim().slice(0, 100),
    heroKicker: settings.heroKicker.trim().slice(0, 120),
    heroTitle: settings.heroTitle.trim().slice(0, 160),
    heroSubtitle: settings.heroSubtitle.trim().slice(0, 300),
    announcement: settings.announcement.trim().slice(0, 240),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'siteSettings', 'main'), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// ---------- REPAIR JOBS ----------
export async function fetchAllRepairJobs(): Promise<RepairJobExtended[]> {
  const path = 'repairJobs';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs.map((d) => d.data() as RepairJobExtended);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createOrUpdateRepairJob(
  job: RepairJobExtended
): Promise<void> {
  const code = job.code.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || makeDocId('TT');
  const path = `repairJobs/${code}`;
  const payload = {
    code,
    customerName: job.customerName.trim().slice(0, 120),
    phone: job.phone.trim().slice(0, 20),
    device: job.device.trim().slice(0, 160),
    category: job.category.trim().slice(0, 60),
    issue: job.issue.trim().slice(0, 600),
    status: job.status,
    statusLabel: job.statusLabel.trim().slice(0, 60),
    receivedDate: job.receivedDate.trim().slice(0, 30),
    appointmentSlot: (job.appointmentSlot || '').trim().slice(0, 60),
    warrantyUntil: job.warrantyUntil.trim().slice(0, 60),
    technician: (job.technician || '').trim().slice(0, 100),
    note: job.note.trim().slice(0, 600),
    priceEstimate: job.priceEstimate.trim().slice(0, 60),
    priceAmount: Math.max(0, Math.round(job.priceAmount ?? 0)),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'repairJobs', code), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeRepairJob(code: string): Promise<void> {
  const path = `repairJobs/${code}`;
  try {
    await deleteDoc(doc(db, 'repairJobs', code));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---------- TRANSACTIONS (THU / CHI) ----------
export async function fetchAllTransactions(): Promise<TransactionRecord[]> {
  const path = 'transactions';
  try {
    const snap = await getDocs(query(collection(db, path), limit(300)));
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<TransactionRecord, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveTransaction(
  tx: Omit<TransactionRecord, 'id' | 'createdBy'> & { id?: string; createdBy?: string }
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Vui lòng đăng nhập Quản trị viên.');
  const id = tx.id && /^[a-zA-Z0-9_-]+$/.test(tx.id) ? tx.id : makeDocId('tc');
  const path = `transactions/${id}`;
  const isNew = !tx.id;

  const payload = {
    type: tx.type,
    category: tx.category.trim().slice(0, 80),
    title: tx.title.trim().slice(0, 180),
    amount: Math.max(1, Math.round(tx.amount)),
    date: tx.date,
    paymentMethod: tx.paymentMethod,
    linkedJobCode: (tx.linkedJobCode || '').trim().slice(0, 40),
    note: (tx.note || '').trim().slice(0, 400),
    updatedAt: serverTimestamp(),
    ...(isNew ? { createdBy: uid, createdAt: serverTimestamp() } : {}),
  };

  try {
    await setDoc(doc(db, 'transactions', id), payload, { merge: !isNew });
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeTransaction(id: string): Promise<void> {
  const path = `transactions/${id}`;
  try {
    await deleteDoc(doc(db, 'transactions', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---------- BLOG POSTS (ADMIN) ----------
export async function saveBlogPost(post: BlogArticle): Promise<BlogArticle> {
  const id = post.id && /^[a-zA-Z0-9_-]+$/.test(post.id) ? post.id : makeDocId('blog');
  const path = `blogPosts/${id}`;
  const payload = {
    title: post.title.trim().slice(0, 180),
    excerpt: post.excerpt.trim().slice(0, 400),
    content: post.content
      .map((p) => p.trim().slice(0, 2000))
      .filter(Boolean)
      .slice(0, 20),
    categoryLabel: post.categoryLabel.trim().slice(0, 60),
    publishedDate: post.publishedDate.trim().slice(0, 20),
    readTime: post.readTime.trim().slice(0, 30),
    image: post.image.trim().slice(0, 500),
    imageAlt: (post.imageAlt || post.title).trim().slice(0, 200),
    featured: Boolean(post.featured),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'blogPosts', id), payload);
    return { ...post, id };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeBlogPost(id: string): Promise<void> {
  const path = `blogPosts/${id}`;
  try {
    await deleteDoc(doc(db, 'blogPosts', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---------- ONE-CLICK INITIAL SEED (Explicit Admin Action Only) ----------
export async function seedInitialStoreData(
  items: CatalogItem[],
  blogs: BlogArticle[],
  settings: SiteSettings
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'siteSettings', 'main'), {
      ...settings,
      updatedAt: serverTimestamp(),
    });
    for (const item of items) {
      batch.set(doc(db, 'catalogItems', item.id), {
        title: item.title,
        category: item.category,
        categoryLabel: item.categoryLabel,
        subTag: item.subTag,
        itemType: item.itemType,
        modes: item.modes,
        price: item.price,
        priceDisplay: item.priceDisplay || '',
        duration: item.duration,
        warranty: item.warranty,
        image: item.image,
        imageAlt: item.imageAlt,
        spec: item.spec,
        featured: Boolean(item.featured),
        updatedAt: serverTimestamp(),
      });
    }
    for (const b of blogs) {
      batch.set(doc(db, 'blogPosts', b.id), {
        title: b.title,
        excerpt: b.excerpt,
        content: b.content,
        categoryLabel: b.categoryLabel,
        publishedDate: b.publishedDate,
        readTime: b.readTime,
        image: b.image,
        imageAlt: b.imageAlt,
        featured: Boolean(b.featured),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'batch-seed');
  }
}

// ---------- CATALOG TAGS (CUSTOM DROPDOWN OPTIONS) ----------
export interface CatalogTag {
  id: string;
  label: string;
  category?: string;
}

export async function fetchAllCatalogTags(): Promise<CatalogTag[]> {
  const path = 'catalogTags';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CatalogTag, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveCatalogTag(
  label: string,
  category: string = 'all'
): Promise<CatalogTag> {
  const cleanLabel = label.trim().slice(0, 60);
  const slug = cleanLabel
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  const id = slug ? `tag-${slug}` : makeDocId('tag');
  const path = `catalogTags/${id}`;
  try {
    await setDoc(doc(db, 'catalogTags', id), {
      label: cleanLabel,
      category: category.trim().slice(0, 30),
      updatedAt: serverTimestamp(),
    });
    return { id, label: cleanLabel, category };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeCatalogTag(id: string): Promise<void> {
  const path = `catalogTags/${id}`;
  try {
    await deleteDoc(doc(db, 'catalogTags', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---------- STAFF USERS & RBAC PERMISSIONS ----------
export type AdminPermission =
  | 'overview'
  | 'sales'
  | 'catalog'
  | 'content'
  | 'jobs'
  | 'finance'
  | 'users';

export const ALL_PERMISSIONS: Array<{
  id: AdminPermission;
  label: string;
  description: string;
}> = [
  { id: 'overview', label: 'Tổng quan', description: 'Xem báo cáo KPI & biểu đồ doanh thu' },
  { id: 'sales', label: 'Bán hàng & Khách hàng', description: 'Lập hóa đơn, in phiếu, quản lý khách hàng' },
  { id: 'catalog', label: 'Sản phẩm & Dịch vụ', description: 'Thêm, sửa, xóa sản phẩm và tiêu chí (tag)' },
  { id: 'content', label: 'Nội dung website', description: 'Chỉnh sửa thông tin cửa hàng & bài viết' },
  { id: 'jobs', label: 'Tiến độ sửa chữa', description: 'Nhận phiếu và cập nhật trạng thái sửa chữa' },
  { id: 'finance', label: 'Danh mục Thu – Chi', description: 'Xem và quản lý sổ thu chi nội bộ' },
  { id: 'users', label: 'Quản lý User & Phân quyền', description: 'Thêm nhân viên và chỉ định quyền hạn' },
];

export interface StaffUser {
  email: string; // lowercased email (also Firestore docId)
  displayName: string;
  roleLabel: string;
  permissions: AdminPermission[];
  active: boolean;
  note?: string;
}

export async function fetchMyStaffProfile(email: string): Promise<StaffUser | null> {
  const key = email.trim().toLowerCase();
  if (!key) return null;
  const path = `staffUsers/${key}`;
  try {
    const snap = await getDoc(doc(db, 'staffUsers', key));
    if (!snap.exists()) return null;
    return snap.data() as StaffUser;
  } catch {
    return null;
  }
}

export async function fetchAllStaffUsers(): Promise<StaffUser[]> {
  const path = 'staffUsers';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((d) => d.data() as StaffUser);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveStaffUser(staff: StaffUser): Promise<StaffUser> {
  const email = staff.email.trim().toLowerCase();
  const path = `staffUsers/${email}`;
  const clean: StaffUser = {
    email,
    displayName: staff.displayName.trim().slice(0, 120),
    roleLabel: staff.roleLabel.trim().slice(0, 60) || 'Nhân viên',
    permissions: Array.from(new Set(staff.permissions)),
    active: Boolean(staff.active),
    note: (staff.note || '').trim().slice(0, 300),
  };
  try {
    await setDoc(doc(db, 'staffUsers', email), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeStaffUser(email: string): Promise<void> {
  const key = email.trim().toLowerCase();
  const path = `staffUsers/${key}`;
  try {
    await deleteDoc(doc(db, 'staffUsers', key));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---------- CUSTOMERS DIRECTORY ----------
export interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  address?: string;
  email?: string;
  note?: string;
}

export async function fetchAllCustomers(): Promise<CustomerRecord[]> {
  const path = 'customers';
  try {
    const snap = await getDocs(query(collection(db, path), limit(500)));
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CustomerRecord, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveCustomer(
  customer: Omit<CustomerRecord, 'id'> & { id?: string }
): Promise<CustomerRecord> {
  const id =
    customer.id && /^[a-zA-Z0-9_-]+$/.test(customer.id)
      ? customer.id
      : makeDocId('kh');
  const path = `customers/${id}`;
  const clean: CustomerRecord = {
    id,
    name: customer.name.trim().slice(0, 120),
    phone: customer.phone.trim().slice(0, 20),
    address: (customer.address || '').trim().slice(0, 240),
    email: (customer.email || '').trim().slice(0, 120),
    note: (customer.note || '').trim().slice(0, 400),
  };
  try {
    await setDoc(doc(db, 'customers', id), {
      name: clean.name,
      phone: clean.phone,
      address: clean.address,
      email: clean.email,
      note: clean.note,
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removeCustomer(id: string): Promise<void> {
  const path = `customers/${id}`;
  try {
    await deleteDoc(doc(db, 'customers', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---------- SALES ORDERS (BÁN HÀNG) ----------
export interface SalesOrderItem {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  warranty: string;
  lineTotal: number;
}

export interface SalesOrder {
  id: string;
  code: string;
  date: string; // YYYY-MM-DD
  customerId?: string;
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  items: SalesOrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: 'cash' | 'transfer';
  paymentStatus: 'paid' | 'partial' | 'unpaid';
  paidAmount: number;
  note?: string;
  soldBy: string;
  linkedTxId?: string;
  createdBy?: string;
}

export async function fetchAllSalesOrders(): Promise<SalesOrder[]> {
  const path = 'salesOrders';
  try {
    const snap = await getDocs(query(collection(db, path), limit(300)));
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<SalesOrder, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveSalesOrder(
  order: Omit<SalesOrder, 'id' | 'createdBy'> & { id?: string; createdBy?: string }
): Promise<SalesOrder> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Vui lòng đăng nhập để lưu hóa đơn.');
  const code =
    order.code.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) ||
    `BH-${Date.now().toString().slice(-6)}`;
  const id =
    order.id && /^[a-zA-Z0-9_-]+$/.test(order.id) ? order.id : code;
  const isNew = !order.id;
  const path = `salesOrders/${id}`;

  const cleanItems = order.items.slice(0, 50).map((it) => {
    const qty = Math.max(1, Math.round(it.quantity));
    const unit = Math.max(0, Math.round(it.unitPrice));
    return {
      productId: (it.productId || '').slice(0, 80),
      productName: it.productName.trim().slice(0, 160),
      unitPrice: unit,
      quantity: qty,
      warranty: (it.warranty || '').trim().slice(0, 60),
      lineTotal: unit * qty,
    };
  });

  const subtotal = cleanItems.reduce((s, it) => s + it.lineTotal, 0);
  const discount = Math.max(0, Math.min(subtotal, Math.round(order.discount || 0)));
  const total = Math.max(0, subtotal - discount);
  const paidAmount =
    order.paymentStatus === 'paid'
      ? total
      : order.paymentStatus === 'unpaid'
      ? 0
      : Math.max(0, Math.min(total, Math.round(order.paidAmount || 0)));

  const payload = {
    code,
    date: order.date,
    customerId: (order.customerId || '').trim().slice(0, 80),
    customerName: (order.customerName || 'Khách lẻ').trim().slice(0, 120),
    customerPhone: (order.customerPhone || '').trim().slice(0, 20),
    customerAddress: (order.customerAddress || '').trim().slice(0, 240),
    items: cleanItems,
    subtotal,
    discount,
    total,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    paidAmount,
    note: (order.note || '').trim().slice(0, 400),
    soldBy: (order.soldBy || auth.currentUser?.email || 'Nhân viên').trim().slice(0, 120),
    linkedTxId: (order.linkedTxId || '').trim().slice(0, 80),
    updatedAt: serverTimestamp(),
    ...(isNew ? { createdBy: uid, createdAt: serverTimestamp() } : {}),
  };

  try {
    await setDoc(doc(db, 'salesOrders', id), payload, { merge: !isNew });
    return {
      ...order,
      id,
      code,
      items: cleanItems,
      subtotal,
      discount,
      total,
      paidAmount,
      soldBy: payload.soldBy,
      createdBy: isNew ? uid : order.createdBy,
    };
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeSalesOrder(id: string): Promise<void> {
  const path = `salesOrders/${id}`;
  try {
    await deleteDoc(doc(db, 'salesOrders', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

