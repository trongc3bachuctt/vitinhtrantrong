import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  FileEdit,
  Wrench,
  Wallet,
  UserCog,
  LogOut,
  ExternalLink,
  ShieldAlert,
  Menu,
  X,
  Eye,
  EyeOff,
  MailCheck,
} from 'lucide-react';
import {
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  auth,
  googleProvider,
  isAllowedAdminEmail,
} from '../../lib/firebase';
import {
  createOrUpdateRepairJob,
  fetchAllCatalogTags,
  fetchAllCustomers,
  fetchAllRepairJobs,
  fetchAllSalesOrders,
  fetchAllStaffUsers,
  fetchAllTransactions,
  fetchMyStaffProfile,
  removeBlogPost,
  removeCatalogItem,
  removeCustomer,
  removeRepairJob,
  removeSalesOrder,
  removeStaffUser,
  removeTransaction,
  saveBlogPost,
  saveCatalogItem,
  saveCatalogTag,
  saveCustomer,
  saveSalesOrder,
  saveSiteSettings,
  saveStaffUser,
  saveTransaction,
  seedInitialStoreData,
  type AdminPermission,
  type CatalogTag,
  type CustomerRecord,
  type RepairJobExtended,
  type SalesOrder,
  type SiteSettings,
  type StaffUser,
  type TransactionRecord,
} from '../../lib/storeService';
import {
  SITE_IMAGES,
  type BlogArticle,
  type CatalogItem,
} from '../../data/storeData';
import { AdminOverviewTab } from './AdminOverviewTab';
import { AdminSalesTab } from './AdminSalesTab';
import { AdminCatalogTab } from './AdminCatalogTab';
import { AdminContentTab } from './AdminContentTab';
import { AdminJobsTab } from './AdminJobsTab';
import { AdminFinanceTab } from './AdminFinanceTab';
import { AdminUsersTab } from './AdminUsersTab';

interface AdminViewProps {
  user: User | null;
  authReady: boolean;
  catalogItems: CatalogItem[];
  isCatalogSeeded: boolean;
  siteSettings: SiteSettings;
  blogs: BlogArticle[];
  onExitAdmin: () => void;
  onCatalogUpdated: (next: CatalogItem[]) => void;
  onSettingsUpdated: (next: SiteSettings) => void;
  onBlogsUpdated: (next: BlogArticle[]) => void;
  onJobsUpdated: (next: RepairJobExtended[]) => void;
  onNotify: (msg: string) => void;
}

const ALL_OWNER_PERMISSIONS: AdminPermission[] = [
  'overview',
  'sales',
  'catalog',
  'content',
  'jobs',
  'finance',
  'users',
];

const SIDEBAR_ITEMS: Array<{
  id: AdminPermission;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'sales', label: 'Bán Hàng', icon: ShoppingBag },
  { id: 'catalog', label: 'Sản phẩm & Dịch vụ', icon: Package },
  { id: 'content', label: 'Nội dung website', icon: FileEdit },
  { id: 'jobs', label: 'Tiến độ sửa chữa', icon: Wrench },
  { id: 'finance', label: 'Danh mục Thu – Chi', icon: Wallet },
  { id: 'users', label: 'Nhân viên & Phân quyền', icon: UserCog },
];

export function AdminView({
  user,
  authReady,
  catalogItems,
  isCatalogSeeded,
  siteSettings,
  blogs,
  onExitAdmin,
  onCatalogUpdated,
  onSettingsUpdated,
  onBlogsUpdated,
  onJobsUpdated,
  onNotify,
}: AdminViewProps) {
  const [activeTab, setActiveTab] = useState<AdminPermission>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [staffProfile, setStaffProfile] = useState<StaffUser | null>(null);
  const [checkingRole, setCheckingRole] = useState(false);

  const [jobs, setJobs] = useState<RepairJobExtended[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [customTags, setCustomTags] = useState<CatalogTag[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [staffUsers, setStaffUsers] = useState<StaffUser[]>([]);

  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const [prefillTx, setPrefillTx] = useState<Omit<
    TransactionRecord,
    'id' | 'createdBy'
  > | null>(null);

  const isOwnerEmail = Boolean(user) && isAllowedAdminEmail(user?.email);

  // Resolve staff profile for non-owner signed-in users
  useEffect(() => {
    let active = true;
    if (!authReady || !user || !user.email || isOwnerEmail || !user.emailVerified) {
      setStaffProfile(null);
      setCheckingRole(false);
      return;
    }
    setCheckingRole(true);
    fetchMyStaffProfile(user.email)
      .then((profile) => {
        if (!active) return;
        setStaffProfile(profile && profile.active ? profile : null);
      })
      .finally(() => {
        if (active) setCheckingRole(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user, isOwnerEmail]);

  const effectivePermissions = useMemo<AdminPermission[]>(() => {
    if (isOwnerEmail && user?.emailVerified) return ALL_OWNER_PERMISSIONS;
    if (staffProfile && staffProfile.active && user?.emailVerified) {
      return staffProfile.permissions;
    }
    return [];
  }, [isOwnerEmail, user?.emailVerified, staffProfile]);

  const hasAccess = effectivePermissions.length > 0;
  const visibleSidebarItems = useMemo(
    () => SIDEBAR_ITEMS.filter((item) => effectivePermissions.includes(item.id)),
    [effectivePermissions]
  );

  // Ensure activeTab is always one the user is allowed to view
  useEffect(() => {
    if (visibleSidebarItems.length === 0) return;
    if (!visibleSidebarItems.some((it) => it.id === activeTab)) {
      setActiveTab(visibleSidebarItems[0].id);
    }
  }, [visibleSidebarItems, activeTab]);

  const loadPrivateData = useCallback(async () => {
    if (!hasAccess) return;
    setLoadingData(true);
    setDataError(null);
    const can = (p: AdminPermission) => effectivePermissions.includes(p);
    try {
      const tasks: Promise<void>[] = [];

      if (can('catalog')) {
        tasks.push(
          fetchAllCatalogTags()
            .then(setCustomTags)
            .catch(() => undefined)
        );
      }
      if (can('jobs') || can('overview')) {
        tasks.push(
          fetchAllRepairJobs()
            .then((data) => {
              setJobs(data);
              onJobsUpdated(data);
            })
            .catch(() => undefined)
        );
      }
      if (can('finance') || can('overview')) {
        tasks.push(
          fetchAllTransactions()
            .then(setTransactions)
            .catch(() => undefined)
        );
      }
      if (can('sales') || can('jobs')) {
        tasks.push(
          fetchAllCustomers()
            .then(setCustomers)
            .catch(() => undefined)
        );
      }
      if (can('sales') || can('finance') || can('overview')) {
        tasks.push(
          fetchAllSalesOrders()
            .then(setSalesOrders)
            .catch(() => undefined)
        );
      }
      if (can('users')) {
        tasks.push(
          fetchAllStaffUsers()
            .then(setStaffUsers)
            .catch(() => undefined)
        );
      }

      await Promise.all(tasks);
    } catch {
      setDataError(
        'Không thể tải dữ liệu từ cơ sở dữ liệu. Vui lòng kiểm tra quyền truy cập.'
      );
    } finally {
      setLoadingData(false);
    }
  }, [hasAccess, effectivePermissions, onJobsUpdated]);

  useEffect(() => {
    if (authReady && hasAccess) {
      loadPrivateData();
    }
  }, [authReady, hasAccess, loadPrivateData]);

  // --- Auth Handlers ---
  const mapAuthErrorMessage = (err: unknown): string => {
    const code =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code: unknown }).code)
        : '';
    switch (code) {
      case 'auth/operation-not-allowed':
        return 'Phương thức đăng nhập Email/Mật khẩu chưa được bật trên Firebase Console. Vui lòng bật trong Authentication → Sign-in method hoặc dùng "Đăng nhập bằng Google".';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Email hoặc mật khẩu chưa đúng, hoặc tài khoản chưa được tạo trên Firebase Authentication.';
      case 'auth/invalid-email':
        return 'Địa chỉ email không hợp lệ.';
      case 'auth/too-many-requests':
        return 'Thử đăng nhập quá nhiều lần. Vui lòng đợi ít phút rồi thử lại.';
      case 'auth/popup-closed-by-user':
        return 'Cửa sổ đăng nhập Google đã đóng trước khi hoàn tất.';
      default:
        return 'Đăng nhập chưa hoàn tất. Vui lòng kiểm tra lại thông tin và thử lại.';
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    const cleanEmail = emailInput.trim();
    if (!cleanEmail || !passwordInput) {
      setAuthError('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }
    setSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, cleanEmail, passwordInput);
      setPasswordInput('');
    } catch (err) {
      setAuthError(mapAuthErrorMessage(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handlePasswordReset = async () => {
    setAuthError(null);
    setAuthSuccess(null);
    const cleanEmail = emailInput.trim();
    if (!cleanEmail) {
      setAuthError('Vui lòng nhập email quản trị trước khi bấm "Quên mật khẩu?".');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setAuthSuccess(
        `Đã gửi liên kết đặt lại mật khẩu tới ${cleanEmail}. Vui lòng kiểm tra hộp thư (kể cả thư rác).`
      );
    } catch (err) {
      setAuthError(mapAuthErrorMessage(err));
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setAuthSuccess(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(mapAuthErrorMessage(err));
    }
  };

  const handleSendVerification = async () => {
    if (!user) return;
    setVerifying(true);
    setAuthError(null);
    setAuthSuccess(null);
    try {
      await sendEmailVerification(user);
      setAuthSuccess(
        `Đã gửi email xác minh đến ${user.email}. Hãy mở hộp thư và bấm vào liên kết xác nhận.`
      );
    } catch {
      setAuthError('Chưa gửi được email xác minh. Vui lòng thử lại sau ít phút.');
    } finally {
      setVerifying(false);
    }
  };

  const handleRefreshVerification = async () => {
    if (!user) return;
    setVerifying(true);
    setAuthError(null);
    try {
      await reload(user);
      await user.getIdToken(true);
      if (auth.currentUser?.emailVerified) {
        onNotify('Email đã được xác minh thành công.');
        await loadPrivateData();
      } else {
        setAuthError(
          'Hệ thống chưa nhận được xác nhận. Vui lòng bấm vào liên kết trong email rồi thử lại.'
        );
      }
    } catch {
      setAuthError('Không thể kiểm tra trạng thái xác minh lúc này.');
    } finally {
      setVerifying(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    setAuthSuccess(null);
    await signOut(auth);
  };

  const handleSeedCloud = async () => {
    setSeeding(true);
    try {
      await seedInitialStoreData(catalogItems, blogs, siteSettings);
      onNotify('Đã đồng bộ dữ liệu mẫu lên Firebase thành công.');
      await loadPrivateData();
    } catch {
      onNotify('Không thể đồng bộ dữ liệu. Vui lòng thử lại.');
    } finally {
      setSeeding(false);
    }
  };

  // --- CRUD Handlers ---
  const handleSaveCatalog = async (item: CatalogItem) => {
    const saved = await saveCatalogItem(item);
    const exists = catalogItems.some((i) => i.id === saved.id);
    const next = exists
      ? catalogItems.map((i) => (i.id === saved.id ? saved : i))
      : [saved, ...catalogItems];
    onCatalogUpdated(next);
    onNotify('Đã lưu sản phẩm / dịch vụ.');
  };

  const handleDeleteCatalog = async (id: string) => {
    await removeCatalogItem(id);
    onCatalogUpdated(catalogItems.filter((i) => i.id !== id));
    onNotify('Đã xóa sản phẩm / dịch vụ.');
  };

  const handleAddTag = async (label: string, category?: string): Promise<CatalogTag> => {
    const saved = await saveCatalogTag(label, category);
    setCustomTags((prev) =>
      prev.some((t) => t.id === saved.id) ? prev : [...prev, saved]
    );
    onNotify(`Đã thêm tiêu chí "${saved.label}".`);
    return saved;
  };

  const handleSaveSettings = async (next: SiteSettings) => {
    await saveSiteSettings(next);
    onSettingsUpdated(next);
    onNotify('Đã cập nhật thông tin website.');
  };

  const handleSaveBlog = async (post: BlogArticle) => {
    const saved = await saveBlogPost(post);
    const exists = blogs.some((b) => b.id === saved.id);
    const next = exists
      ? blogs.map((b) => (b.id === saved.id ? saved : b))
      : [saved, ...blogs];
    onBlogsUpdated(next);
    onNotify('Đã lưu bài viết.');
  };

  const handleDeleteBlog = async (id: string) => {
    await removeBlogPost(id);
    onBlogsUpdated(blogs.filter((b) => b.id !== id));
    onNotify('Đã xóa bài viết.');
  };

  const handleSaveJob = async (job: RepairJobExtended) => {
    await createOrUpdateRepairJob(job);
    const exists = jobs.some((j) => j.code === job.code);
    const next = exists
      ? jobs.map((j) => (j.code === job.code ? job : j))
      : [job, ...jobs];
    setJobs(next);
    onJobsUpdated(next);
    onNotify(`Đã lưu phiếu ${job.code}.`);
  };

  const handleDeleteJob = async (code: string) => {
    await removeRepairJob(code);
    const next = jobs.filter((j) => j.code !== code);
    setJobs(next);
    onJobsUpdated(next);
    onNotify(`Đã xóa phiếu ${code}.`);
  };

  const handleQuickRecordIncome = (job: RepairJobExtended) => {
    const d = new Date();
    const todayIso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(d.getDate()).padStart(2, '0')}`;
    setPrefillTx({
      type: 'income',
      category: 'Sửa chữa máy tính / laptop',
      title: `Thu ${job.device} (${job.customerName})`,
      amount: job.priceAmount && job.priceAmount > 0 ? job.priceAmount : 0,
      date: todayIso,
      paymentMethod: 'cash',
      linkedJobCode: job.code,
      note: job.issue,
    });
    setActiveTab('finance');
  };

  const handleSaveTx = async (
    tx: Omit<TransactionRecord, 'id' | 'createdBy'> & { id?: string }
  ) => {
    const savedId = await saveTransaction(tx);
    const full: TransactionRecord = {
      ...tx,
      id: savedId,
      createdBy: user?.uid || '',
    };
    const exists = transactions.some((t) => t.id === savedId);
    const next = exists
      ? transactions.map((t) => (t.id === savedId ? full : t))
      : [full, ...transactions];
    setTransactions(next);
    onNotify('Đã lưu giao dịch Thu – Chi.');
  };

  const handleDeleteTx = async (id: string) => {
    await removeTransaction(id);
    setTransactions(transactions.filter((t) => t.id !== id));
    onNotify('Đã xóa giao dịch.');
  };

  // --- Customers & Sales Handlers ---
  const handleSaveCustomer = async (
    customer: Omit<CustomerRecord, 'id'> & { id?: string }
  ): Promise<CustomerRecord> => {
    const saved = await saveCustomer(customer);
    setCustomers((prev) => {
      const exists = prev.some((c) => c.id === saved.id);
      return exists ? prev.map((c) => (c.id === saved.id ? saved : c)) : [saved, ...prev];
    });
    onNotify(`Đã lưu khách hàng "${saved.name}".`);
    return saved;
  };

  const handleDeleteCustomer = async (id: string) => {
    await removeCustomer(id);
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    onNotify('Đã xóa khách hàng.');
  };

  const handleSaveOrder = async (
    order: Omit<SalesOrder, 'id' | 'createdBy'> & { id?: string; createdBy?: string },
    autoRecordIncome: boolean
  ): Promise<SalesOrder> => {
    const saved = await saveSalesOrder(order);
    let finalOrder = saved;
    if (autoRecordIncome && saved.paidAmount > 0) {
      try {
        const txId = await saveTransaction({
          type: 'income',
          category: 'Bán hàng tại cửa hàng',
          title: `HĐ ${saved.code} – ${saved.customerName}`,
          amount: saved.paidAmount,
          date: saved.date,
          paymentMethod: saved.paymentMethod,
          linkedJobCode: saved.code,
          note: saved.items.map((i) => `${i.productName} x${i.quantity}`).join(', ').slice(0, 380),
        });
        if (effectivePermissions.includes('finance')) {
          setTransactions((prev) => [
            {
              id: txId,
              type: 'income',
              category: 'Bán hàng tại cửa hàng',
              title: `HĐ ${saved.code} – ${saved.customerName}`,
              amount: saved.paidAmount,
              date: saved.date,
              paymentMethod: saved.paymentMethod,
              linkedJobCode: saved.code,
              createdBy: user?.uid || '',
            },
            ...prev,
          ]);
        }
        finalOrder = { ...saved, linkedTxId: txId };
      } catch {
        // Sale is still saved cleanly
      }
    }

    setSalesOrders((prev) => {
      const exists = prev.some((o) => o.id === finalOrder.id);
      return exists
        ? prev.map((o) => (o.id === finalOrder.id ? finalOrder : o))
        : [finalOrder, ...prev];
    });
    onNotify(`Đã lưu hóa đơn ${finalOrder.code}.`);
    return finalOrder;
  };

  const handleDeleteOrder = async (id: string) => {
    await removeSalesOrder(id);
    setSalesOrders((prev) => prev.filter((o) => o.id !== id));
    onNotify('Đã xóa hóa đơn bán hàng.');
  };

  // --- Staff Users Handlers ---
  const handleSaveStaff = async (staff: StaffUser) => {
    const saved = await saveStaffUser(staff);
    setStaffUsers((prev) => {
      const exists = prev.some((u) => u.email === saved.email);
      return exists ? prev.map((u) => (u.email === saved.email ? saved : u)) : [saved, ...prev];
    });
    onNotify(`Đã lưu phân quyền cho ${saved.displayName}.`);
  };

  const handleDeleteStaff = async (email: string) => {
    await removeStaffUser(email);
    setStaffUsers((prev) => prev.filter((u) => u.email !== email));
    onNotify(`Đã xóa nhân viên ${email}.`);
  };

  // --- Auth Gate Screens ---
  if (!authReady || checkingRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F6F8] text-sm text-slate-600">
        Đang kiểm tra trạng thái đăng nhập &amp; phân quyền...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F6F8] p-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-8 w-full max-w-md shadow-sm">
          <img
            src={SITE_IMAGES.logo}
            alt={`Logo ${siteSettings.name}`}
            className="w-16 h-16 rounded-full bg-white object-contain p-1 border border-slate-200 shadow-xs mx-auto"
          />
          <h1 className="mt-4 font-display text-xl font-extrabold text-slate-900 text-center">
            Trang Quản Trị Vi Tính Trần Trọng
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed text-center">
            Đăng nhập bằng tài khoản quản trị hoặc nhân viên đã được phân quyền.
          </p>

          <form onSubmit={handleEmailLogin} className="mt-5 space-y-3.5" noValidate>
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Email đăng nhập
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="vitinhtrantrong@gmail.com"
                className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#E31E24]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Mật khẩu
                </label>
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  className="text-xs font-medium text-[#E31E24] hover:underline"
                >
                  Quên mật khẩu?
                </button>
              </div>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  className="w-full h-10 pl-3.5 pr-10 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#E31E24]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md p-2.5">
                {authError}
              </p>
            )}

            {authSuccess && (
              <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md p-2.5">
                {authSuccess}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="w-full h-11 rounded-lg bg-[#E31E24] hover:bg-[#C4161C] disabled:opacity-60 text-white font-semibold text-sm transition-colors"
            >
              {signingIn ? 'Đang đăng nhập...' : 'Đăng nhập bằng Email'}
            </button>
          </form>

          <div className="my-4 flex items-center gap-3">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-[11px] font-medium text-slate-400 uppercase">hoặc</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full h-10 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm transition-colors"
          >
            Đăng nhập bằng Google
          </button>

          <button
            type="button"
            onClick={onExitAdmin}
            className="mt-3 w-full h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium text-xs"
          >
            Quay lại trang web bán hàng
          </button>
        </div>
      </div>
    );
  }

  if (!user.emailVerified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F6F8] p-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 w-full max-w-md text-center shadow-sm">
          <MailCheck className="w-10 h-10 text-[#E31E24] mx-auto" />
          <h1 className="mt-3 font-display text-lg font-extrabold text-slate-900">
            Cần xác minh địa chỉ email
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Để bảo mật dữ liệu cửa hàng, tài khoản <strong>{user.email}</strong> cần được xác minh email trước khi truy cập trang Quản Trị.
          </p>

          {authError && (
            <p className="mt-4 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md p-2.5">
              {authError}
            </p>
          )}
          {authSuccess && (
            <p className="mt-4 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md p-2.5">
              {authSuccess}
            </p>
          )}

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              disabled={verifying}
              onClick={handleSendVerification}
              className="h-10 rounded-lg bg-[#E31E24] hover:bg-[#C4161C] disabled:opacity-60 text-white font-semibold text-sm"
            >
              Gửi email xác minh
            </button>
            <button
              type="button"
              disabled={verifying}
              onClick={handleRefreshVerification}
              className="h-10 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs"
            >
              Tôi đã xác minh, kiểm tra lại
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="h-9 rounded-lg border border-slate-200 text-slate-600 text-xs font-medium"
            >
              Đăng xuất &amp; đổi tài khoản
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F6F8] p-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 w-full max-w-md text-center shadow-sm">
          <ShieldAlert className="w-10 h-10 text-[#E31E24] mx-auto" />
          <h1 className="mt-3 font-display text-lg font-extrabold text-slate-900">
            Tài khoản chưa được cấp quyền
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Bạn đang đăng nhập với <strong>{user.email}</strong>. Vui lòng liên hệ chủ cửa hàng để được thêm vào mục <strong>Nhân viên &amp; Phân quyền</strong>.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="h-10 rounded-lg bg-[#E31E24] text-white font-semibold text-sm"
            >
              Đăng xuất &amp; đổi tài khoản
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="h-10 rounded-lg border border-slate-200 text-slate-700 text-xs font-medium"
            >
              Quay lại trang web
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentTabTitle =
    visibleSidebarItems.find((t) => t.id === activeTab)?.label || 'Quản Trị';
  const currentUserLabel = staffProfile?.displayName || user.email || 'Quản trị';

  return (
    <div className="min-h-screen bg-[#F5F6F8] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-60 shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen print:hidden">
        <div className="h-16 px-5 border-b border-slate-200 flex items-center gap-2.5">
          <img
            src={SITE_IMAGES.logo}
            alt={`Logo ${siteSettings.name}`}
            className="w-9 h-9 rounded-full bg-white object-contain p-0.5 border border-slate-200 shrink-0"
          />
          <div className="min-w-0">
            <div className="font-display text-sm font-extrabold text-slate-900 truncate">
              Quản Trị Cửa Hàng
            </div>
            <div className="text-[11px] text-slate-500 truncate">
              {isOwnerEmail ? 'Chủ cửa hàng' : staffProfile?.roleLabel || 'Nhân viên'}
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {visibleSidebarItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors text-left ${
                  active
                    ? 'bg-red-50 text-[#E31E24] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 space-y-1.5">
          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Xem trang web</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-500 hover:text-[#E31E24] hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-slate-950/40 flex print:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            className="w-64 bg-white h-full p-4 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <span className="flex items-center gap-2 font-display font-extrabold text-sm text-[#E31E24]">
                <img
                  src={SITE_IMAGES.logo}
                  alt={`Logo ${siteSettings.name}`}
                  className="w-7 h-7 rounded-full bg-white object-contain p-0.5 border border-slate-200 shrink-0"
                />
                <span>Quản Trị Cửa Hàng</span>
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 py-3 space-y-1">
              {visibleSidebarItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-left ${
                      active ? 'bg-red-50 text-[#E31E24] font-semibold' : 'text-slate-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-slate-200 pt-3 space-y-1">
              <button
                type="button"
                onClick={onExitAdmin}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Xem trang web</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#E31E24]"
              >
                <LogOut className="w-4 h-4" />
                <span>Đăng xuất</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Mở menu quản trị"
              className="lg:hidden p-2 rounded-md text-slate-700 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm truncate">
              <span className="text-slate-400">Quản Trị</span>
              <span className="mx-2 text-slate-300">/</span>
              <strong className="text-slate-900 font-display">{currentTabTitle}</strong>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-slate-500 truncate max-w-[200px]">
              {user.email}
            </span>
            <button
              type="button"
              onClick={onExitAdmin}
              className="h-9 px-3.5 rounded-md border border-slate-300 hover:border-[#E31E24] hover:text-[#E31E24] text-xs font-semibold text-slate-700 whitespace-nowrap"
            >
              Trang bán hàng
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1280px] w-full mx-auto">
          {dataError && (
            <div className="mb-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center justify-between gap-3">
              <span>{dataError}</span>
              <button
                type="button"
                onClick={loadPrivateData}
                className="font-semibold underline whitespace-nowrap"
              >
                Thử lại
              </button>
            </div>
          )}

          {loadingData &&
          jobs.length === 0 &&
          transactions.length === 0 &&
          salesOrders.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-24 rounded-xl bg-white border border-slate-200 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <>
              {activeTab === 'overview' && effectivePermissions.includes('overview') && (
                <AdminOverviewTab
                  jobs={jobs}
                  transactions={transactions}
                  catalogCount={catalogItems.length}
                  isCatalogSeeded={isCatalogSeeded}
                  seeding={seeding}
                  onSeedCloud={handleSeedCloud}
                  onJumpTab={(t) => setActiveTab(t)}
                />
              )}

              {activeTab === 'sales' && effectivePermissions.includes('sales') && (
                <AdminSalesTab
                  catalogItems={catalogItems}
                  customers={customers}
                  orders={salesOrders}
                  siteSettings={siteSettings}
                  currentUserLabel={currentUserLabel}
                  canRecordFinance={
                    effectivePermissions.includes('finance') ||
                    effectivePermissions.includes('sales')
                  }
                  onSaveCustomer={handleSaveCustomer}
                  onDeleteCustomer={handleDeleteCustomer}
                  onSaveOrder={handleSaveOrder}
                  onDeleteOrder={handleDeleteOrder}
                />
              )}

              {activeTab === 'catalog' && effectivePermissions.includes('catalog') && (
                <AdminCatalogTab
                  items={catalogItems}
                  customTags={customTags}
                  onSave={handleSaveCatalog}
                  onDelete={handleDeleteCatalog}
                  onAddTag={handleAddTag}
                />
              )}

              {activeTab === 'content' && effectivePermissions.includes('content') && (
                <AdminContentTab
                  settings={siteSettings}
                  blogs={blogs}
                  onSaveSettings={handleSaveSettings}
                  onSaveBlog={handleSaveBlog}
                  onDeleteBlog={handleDeleteBlog}
                />
              )}

              {activeTab === 'jobs' && effectivePermissions.includes('jobs') && (
                <AdminJobsTab
                  jobs={jobs}
                  existingTicketCodes={transactions.map((t) => t.linkedJobCode || '')}
                  onSaveJob={handleSaveJob}
                  onDeleteJob={handleDeleteJob}
                  onQuickRecordIncome={handleQuickRecordIncome}
                />
              )}

              {activeTab === 'finance' && effectivePermissions.includes('finance') && (
                <AdminFinanceTab
                  transactions={transactions}
                  existingTicketCodes={jobs.map((j) => j.code)}
                  prefillTx={prefillTx}
                  onClearPrefill={() => setPrefillTx(null)}
                  onSaveTx={handleSaveTx}
                  onDeleteTx={handleDeleteTx}
                />
              )}

              {activeTab === 'users' && effectivePermissions.includes('users') && (
                <AdminUsersTab
                  staffUsers={staffUsers}
                  onSaveStaff={handleSaveStaff}
                  onDeleteStaff={handleDeleteStaff}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
