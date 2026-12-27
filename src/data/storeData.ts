export type ServiceCategoryId =
  | 'all'
  | 'pc'
  | 'laptop'
  | 'printer'
  | 'camera'
  | 'solar'
  | 'gps';

export type ActiveView = 'home' | 'catalog' | 'onsite' | 'blog' | 'booking';

export type ServiceMode = 'store' | 'onsite';

export interface CatalogItem {
  id: string;
  title: string;
  category: Exclude<ServiceCategoryId, 'all'>;
  categoryLabel: string;
  subTag: string;
  itemType: 'service' | 'product';
  modes: ServiceMode[];
  price: number | null; // null => "Liên hệ"
  priceDisplay?: string;
  duration: string;
  warranty: string;
  image: string;
  imageAlt: string;
  spec: string;
  featured?: boolean;
}

export interface ShowcaseBanner {
  id: string;
  category: Exclude<ServiceCategoryId, 'all'>;
  title: string;
  description: string;
  ctaLabel: string;
  image: string;
  imageAlt: string;
  badgeText: string;
}

export interface HeroSlide {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetCategory: Exclude<ServiceCategoryId, 'all'>;
  targetView: ActiveView;
  image: string;
  accentFrom: string;
  accentTo: string;
}

export interface BlogArticle {
  id: string;
  title: string;
  excerpt: string;
  content: string[];
  categoryLabel: string;
  publishedDate: string;
  readTime: string;
  image: string;
  imageAlt: string;
  featured?: boolean;
}

export interface WarrantyRecord {
  code: string;
  customerName: string;
  phone: string;
  device: string;
  category: string;
  issue: string;
  status: 'received' | 'diagnosing' | 'repairing' | 'completed' | 'cancelled';
  statusLabel: string;
  receivedDate: string;
  warrantyUntil: string;
  appointmentSlot?: string;
  note: string;
  priceEstimate: string;
}

export const SITE_IMAGES = {
  logo: '/assets/aistudio/logo_a6d4e31e.jpg',
  hero: '/src/assets/images/hero_tech_center_1798282631218.jpg',
  pcLaptop: '/src/assets/images/service_laptop_pc_1798282624174.jpg',
  printer: '/src/assets/images/service_printer_office_1798282626639.jpg',
  camera: '/src/assets/images/service_security_camera_1798282630325.jpg',
  solar: '/src/assets/images/service_solar_energy_1798282628091.jpg',
  gps: '/src/assets/images/service_gps_moto_1798282721416.jpg',
} as const;

export const BUSINESS_INFO = {
  name: 'Vi Tính Trần Trọng',
  tagline: 'Ba Chúc · An Giang',
  hotlineDisplay: '0937.86.95.86',
  hotlineHref: 'tel:0937869586',
  zaloHref: 'https://zalo.me/0937869586',
  facebookLabel: 'Vi Tính Trần Trọng',
  facebookHref:
    'https://www.facebook.com/search/top/?q=Vi%20T%C3%ADnh%20Tr%E1%BA%A7n%20Tr%E1%BB%8Dng',
  googleMapsHref:
    'https://www.google.com/maps/place/Vi+T%C3%ADnh+Tr%E1%BA%A7n+Tr%E1%BB%8Dng/@10.4994709,104.9038455,15z/data=!4m6!3m5!1s0x3109f1c00bb76b5b:0x9e923e0f31fc72c6!8m2!3d10.4967236!4d104.9060983!16s%2Fg%2F11h7k7c9pn?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D',
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=10.4967236,104.9060983+(Vi+T%C3%ADnh+Tr%E1%BA%A7n+Tr%E1%BB%8Dng)&z=17&ie=UTF8&iwloc=B&output=embed',
  email: 'trongc3bachuctt@gmail.com',
  address: 'Tổ 1 - Thanh Lương - Xã Ba Chúc - An Giang',
  hoursWeekday: '07:30 – 20:00 (Thứ 2 – Thứ 7)',
  hoursSunday: '08:00 – 19:00 (Chủ Nhật)',
} as const;

export const CATEGORY_LABELS: Record<ServiceCategoryId, string> = {
  all: 'Tất cả',
  pc: 'Máy tính PC',
  laptop: 'Laptop',
  printer: 'Máy in',
  camera: 'Camera',
  solar: 'Năng lượng mặt trời',
  gps: 'Định vị xe máy',
};

export const DROPDOWN_ITEMS: Record<
  Exclude<ServiceCategoryId, 'all'>,
  string[]
> = {
  pc: [
    'Lắp ráp PC Văn Phòng',
    'PC Gaming & Đồ Họa',
    'Nâng cấp RAM / SSD',
    'Sửa nguồn & Mainboard',
    'Vệ sinh PC tận nơi',
  ],
  laptop: [
    'Thay Màn Hình',
    'Thay Bàn Phím',
    'Thay PIN Laptop',
    'Nâng cấp SSD / RAM',
    'Vệ sinh & Cài Windows',
    'Laptop cũ tuyển chọn',
  ],
  printer: [
    'Nạp mực Laser tận nơi',
    'Sửa kẹt giấy, sọc mực',
    'Thay Drum / Gạt mực',
    'Cài đặt in Wi-Fi / LAN',
    'Mua bán máy in mới',
  ],
  camera: [
    'Camera Wi-Fi Trong Nhà',
    'Camera Ngoài Trời 2K',
    'Trọn bộ 4 - 8 Camera đầu ghi',
    'Sửa chữa & Di dời camera',
  ],
  solar: [
    'Hệ hòa lưới bám tải',
    'Hệ Hybrid có lưu trữ',
    'Đèn năng lượng mặt trời',
    'Vệ sinh & Bảo trì tấm pin',
  ],
  gps: [
    'Định vị GPS 4G cơ bản',
    'Định vị chống trộm tắt máy',
    'Gia hạn SIM data định vị',
    'Lắp đặt tận nơi xe máy',
  ],
};

export const CRITERIA_TAGS = [
  { id: 'all', label: 'Tất cả', category: 'all' as ServiceCategoryId },
  { id: 'Màn hình', label: 'Màn hình', category: 'laptop' as ServiceCategoryId },
  { id: 'PIN & Sạc', label: 'PIN & Sạc', category: 'laptop' as ServiceCategoryId },
  { id: 'Bàn phím', label: 'Bàn phím', category: 'laptop' as ServiceCategoryId },
  { id: 'Ổ cứng SSD', label: 'Ổ cứng SSD', category: 'pc' as ServiceCategoryId },
  { id: 'RAM', label: 'RAM', category: 'pc' as ServiceCategoryId },
  { id: 'Vệ sinh', label: 'Vệ sinh', category: 'laptop' as ServiceCategoryId },
  { id: 'Cài Windows', label: 'Cài Windows', category: 'pc' as ServiceCategoryId },
  { id: 'Nạp mực', label: 'Nạp mực', category: 'printer' as ServiceCategoryId },
  { id: 'Camera IP', label: 'Camera IP', category: 'camera' as ServiceCategoryId },
  { id: 'Đèn NLMT', label: 'Đèn NLMT', category: 'solar' as ServiceCategoryId },
  { id: 'GPS 4G', label: 'GPS 4G', category: 'gps' as ServiceCategoryId },
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-1',
    kicker: 'VI TÍNH TRẦN TRỌNG · BA CHÚC, AN GIANG',
    title: 'Sửa Máy Tính, Laptop & Máy In Tận Nơi 60 Phút',
    subtitle: 'Kiểm tra đúng lỗi · Báo giá minh bạch · Bảo hành rõ ràng tại cửa hàng và tận nhà',
    ctaLabel: 'Đặt lịch ngay',
    targetCategory: 'laptop',
    targetView: 'booking',
    image: SITE_IMAGES.hero,
    accentFrom: '#B91C1C',
    accentTo: '#EA580C',
  },
  {
    id: 'slide-2',
    kicker: 'AN NINH GIA ĐÌNH & CỬA HÀNG',
    title: 'Lắp Đặt Camera An Ninh 2K Có Màu Ban Đêm',
    subtitle: 'Khảo sát tận nơi · Đi dây thẩm mỹ · Xem trực tiếp mượt mà trên điện thoại',
    ctaLabel: 'Xem gói Camera',
    targetCategory: 'camera',
    targetView: 'catalog',
    image: SITE_IMAGES.camera,
    accentFrom: '#991B1B',
    accentTo: '#D97706',
  },
  {
    id: 'slide-3',
    kicker: 'TIẾT KIỆM ĐIỆN & AN TOÀN PHƯƠNG TIỆN',
    title: 'Điện Năng Lượng Mặt Trời & Định Vị Xe Máy GPS 4G',
    subtitle: 'Khảo sát mái miễn phí · Lắp đặt định vị chống trộm nhỏ gọn 30 phút',
    ctaLabel: 'Nhận tư vấn miễn phí',
    targetCategory: 'solar',
    targetView: 'booking',
    image: SITE_IMAGES.solar,
    accentFrom: '#0F172A',
    accentTo: '#C2410C',
  },
];

export const CATALOG_ITEMS: CatalogItem[] = [
  // Laptop & PC Services / Products
  {
    id: 'lt-1',
    title: 'Thay Màn Hình Laptop Dell / HP / Asus Full HD',
    category: 'laptop',
    categoryLabel: 'Laptop',
    subTag: 'Màn hình',
    itemType: 'service',
    modes: ['store'],
    price: 1250000,
    duration: '1 – 2 Giờ',
    warranty: '6 – 12 Tháng',
    image: SITE_IMAGES.hero,
    imageAlt: 'Thay màn hình laptop Full HD tại Vi Tính Trần Trọng',
    spec: 'Màn hình mới chính hãng, kiểm tra điểm chết và màu sắc trước bàn giao.',
    featured: true,
  },
  {
    id: 'lt-2',
    title: 'Thay PIN Laptop Dell / HP / Lenovo / Asus',
    category: 'laptop',
    categoryLabel: 'Laptop',
    subTag: 'PIN & Sạc',
    itemType: 'service',
    modes: ['store', 'onsite'],
    price: 550000,
    duration: '30 Phút',
    warranty: '6 – 12 Tháng',
    image: SITE_IMAGES.pcLaptop,
    imageAlt: 'Thay pin laptop chính hãng bảo hành dài hạn',
    spec: 'Dung lượng chuẩn, bảo hành đổi mới nếu chai phồng sớm.',
    featured: true,
  },
  {
    id: 'lt-3',
    title: 'Thay Bàn Phím Laptop Lấy Liền',
    category: 'laptop',
    categoryLabel: 'Laptop',
    subTag: 'Bàn phím',
    itemType: 'service',
    modes: ['store'],
    price: 380000,
    duration: '45 – 60 Phút',
    warranty: '6 – 12 Tháng',
    image: SITE_IMAGES.hero,
    imageAlt: 'Thay bàn phím laptop tại cửa hàng Ba Chúc',
    spec: 'Phím gõ êm, đúng chuẩn layout, test từng phím kỹ lưỡng.',
    featured: true,
  },
  {
    id: 'lt-4',
    title: 'Nâng Cấp Ổ Cứng SSD 256GB / 512GB NVMe',
    category: 'laptop',
    categoryLabel: 'Laptop',
    subTag: 'Ổ cứng SSD',
    itemType: 'service',
    modes: ['store', 'onsite'],
    price: 650000,
    duration: '45 Phút',
    warranty: '36 Tháng',
    image: SITE_IMAGES.pcLaptop,
    imageAlt: 'Nâng cấp ổ cứng SSD NVMe tăng tốc máy tính',
    spec: 'Tăng tốc khởi động gấp 4–5 lần, hỗ trợ chuyển dữ liệu và Windows.',
    featured: true,
  },
  {
    id: 'lt-5',
    title: 'Vệ Sinh Laptop & Tra Keo Tản Nhiệt',
    category: 'laptop',
    categoryLabel: 'Laptop',
    subTag: 'Vệ sinh',
    itemType: 'service',
    modes: ['store', 'onsite'],
    price: 180000,
    duration: '45 Phút',
    warranty: '3 Tháng',
    image: SITE_IMAGES.hero,
    imageAlt: 'Vệ sinh bảo dưỡng laptop tra keo tản nhiệt',
    spec: 'Làm sạch bụi quạt, khe tản nhiệt, giúp máy mát và chạy êm hơn.',
    featured: true,
  },
  {
    id: 'pc-1',
    title: 'Cài Windows + Trọn Bộ Phần Mềm Văn Phòng',
    category: 'pc',
    categoryLabel: 'Máy tính PC',
    subTag: 'Cài Windows',
    itemType: 'service',
    modes: ['store', 'onsite'],
    price: 150000,
    duration: '45 – 60 Phút',
    warranty: '14 Ngày',
    image: SITE_IMAGES.pcLaptop,
    imageAlt: 'Cài đặt Windows và phần mềm văn phòng tận nơi Ba Chúc',
    spec: 'Cài đặt sạch, đủ driver, Office, Unikey, trình duyệt và tối ưu tốc độ.',
    featured: true,
  },
  {
    id: 'pc-2',
    title: 'Nâng Cấp RAM Laptop / PC DDR4 8GB',
    category: 'pc',
    categoryLabel: 'Máy tính PC',
    subTag: 'RAM',
    itemType: 'service',
    modes: ['store', 'onsite'],
    price: 490000,
    duration: '20 Phút',
    warranty: '36 Tháng',
    image: SITE_IMAGES.pcLaptop,
    imageAlt: 'Nâng cấp thanh RAM DDR4 chính hãng cho máy tính PC',
    spec: 'Chạy đa nhiệm mượt mà hơn khi mở nhiều tab, Excel và đồ họa.',
    featured: true,
  },
  {
    id: 'pc-3',
    title: 'Kiểm Tra Lỗi Phần Mềm / Phần Cứng Tận Nơi',
    category: 'pc',
    categoryLabel: 'Máy tính PC',
    subTag: 'Vệ sinh',
    itemType: 'service',
    modes: ['onsite'],
    price: 120000,
    duration: '30 – 60 Phút',
    warranty: 'Hỗ trợ nhanh',
    image: SITE_IMAGES.hero,
    imageAlt: 'Kỹ thuật kiểm tra lỗi máy tính tận nhà Ba Chúc',
    spec: 'Đến tận nhà hoặc văn phòng kiểm tra, tư vấn phương án rõ ràng.',
    featured: true,
  },
  {
    id: 'pc-4',
    title: 'Bộ PC Văn Phòng Core i5-12400 · 16GB · SSD 512GB',
    category: 'pc',
    categoryLabel: 'Máy tính PC',
    subTag: 'Ổ cứng SSD',
    itemType: 'product',
    modes: ['store', 'onsite'],
    price: 8950000,
    duration: 'Giao tận nơi',
    warranty: '36 Tháng',
    image: SITE_IMAGES.pcLaptop,
    imageAlt: 'Bộ PC văn phòng Core i5 lắp sẵn tại Vi Tính Trần Trọng',
    spec: 'Phù hợp kế toán, văn phòng, học tập và xử lý đa nhiệm nhanh.',
    featured: true,
  },
  {
    id: 'lt-6',
    title: 'Laptop Dell Latitude 5420 i5 · 16GB · SSD 512GB',
    category: 'laptop',
    categoryLabel: 'Laptop',
    subTag: 'Màn hình',
    itemType: 'product',
    modes: ['store', 'onsite'],
    price: 10900000,
    duration: 'Sẵn hàng',
    warranty: '12 Tháng',
    image: SITE_IMAGES.hero,
    imageAlt: 'Laptop văn phòng Dell Latitude màn hình 14 inch bền bỉ',
    spec: 'Màn hình 14" Full HD IPS chống chói, pin tốt, cài sẵn phần mềm.',
    featured: true,
  },

  // Printers
  {
    id: 'pr-1',
    title: 'Nạp Mực Máy In Laser Trắng Đen Tận Nơi',
    category: 'printer',
    categoryLabel: 'Máy in',
    subTag: 'Nạp mực',
    itemType: 'service',
    modes: ['store', 'onsite'],
    price: 120000,
    duration: '20 – 30 Phút',
    warranty: 'Đến hết mực',
    image: SITE_IMAGES.printer,
    imageAlt: 'Nạp mực máy in laser trắng đen Canon HP Brother tận nơi',
    spec: 'Áp dụng Canon, HP, Brother. Bản in sắc nét, không lem bẩn.',
    featured: true,
  },
  {
    id: 'pr-2',
    title: 'Sửa Kẹt Giấy, Thay Trống (Drum) & Gạt Mực',
    category: 'printer',
    categoryLabel: 'Máy in',
    subTag: 'Nạp mực',
    itemType: 'service',
    modes: ['store', 'onsite'],
    price: 180000,
    duration: '30 – 60 Phút',
    warranty: '3 – 6 Tháng',
    image: SITE_IMAGES.printer,
    imageAlt: 'Sửa máy in kẹt giấy thay trống từ tại Ba Chúc',
    spec: 'Xử lý triệt để vệt đen, mờ chữ, kéo nhiều giấy liên tục.',
    featured: true,
  },
  {
    id: 'pr-3',
    title: 'Máy In Laser Đa Chức Năng Wi-Fi A4 In 2 Mặt',
    category: 'printer',
    categoryLabel: 'Máy in',
    subTag: 'Nạp mực',
    itemType: 'product',
    modes: ['store', 'onsite'],
    price: 4290000,
    duration: 'Lắp tận nơi',
    warranty: '12 Tháng',
    image: SITE_IMAGES.printer,
    imageAlt: 'Máy in laser đa chức năng Wi-Fi văn phòng',
    spec: 'In, scan, copy 2 mặt tự động, kết nối điện thoại và máy tính dễ dàng.',
    featured: true,
  },

  // Cameras
  {
    id: 'cam-1',
    title: 'Camera IP Wi-Fi Trong Nhà Full HD Xoay 360°',
    category: 'camera',
    categoryLabel: 'Camera',
    subTag: 'Camera IP',
    itemType: 'product',
    modes: ['store', 'onsite'],
    price: 790000,
    duration: 'Lắp 60 Phút',
    warranty: '24 Tháng',
    image: SITE_IMAGES.camera,
    imageAlt: 'Camera IP Wi-Fi xoay 360 độ xem trực tiếp trên điện thoại',
    spec: 'Đàm thoại 2 chiều, cảnh báo chuyển động về điện thoại.',
    featured: true,
  },
  {
    id: 'cam-2',
    title: 'Camera IP Ngoài Trời 2K Có Màu Ban Đêm IP67',
    category: 'camera',
    categoryLabel: 'Camera',
    subTag: 'Camera IP',
    itemType: 'product',
    modes: ['store', 'onsite'],
    price: 1190000,
    duration: 'Lắp 90 Phút',
    warranty: '24 Tháng',
    image: SITE_IMAGES.camera,
    imageAlt: 'Camera an ninh ngoài trời 2K chống nước IP67',
    spec: 'Chống mưa nắng bền bỉ, hình ảnh rõ nét cả ban đêm.',
    featured: true,
  },
  {
    id: 'cam-3',
    title: 'Trọn Bộ 4 Camera Có Đầu Ghi + Ổ Cứng Lưu Trữ',
    category: 'camera',
    categoryLabel: 'Camera',
    subTag: 'Camera IP',
    itemType: 'service',
    modes: ['onsite'],
    price: 4800000,
    duration: 'Trong 1 Ngày',
    warranty: '24 Tháng',
    image: SITE_IMAGES.camera,
    imageAlt: 'Thi công trọn bộ 4 camera đầu ghi cho gia đình và cửa hàng',
    spec: 'Bao gồm công khảo sát, đi dây gọn gàng thẩm mỹ và cài app.',
    featured: true,
  },

  // Solar Energy
  {
    id: 'sol-1',
    title: 'Đèn Đường Năng Lượng Mặt Trời 300W Kháng Nước',
    category: 'solar',
    categoryLabel: 'Năng lượng mặt trời',
    subTag: 'Đèn NLMT',
    itemType: 'product',
    modes: ['store', 'onsite'],
    price: 1450000,
    duration: 'Lắp 45 Phút',
    warranty: '24 Tháng',
    image: SITE_IMAGES.solar,
    imageAlt: 'Đèn đường năng lượng mặt trời 300W tấm pin rời',
    spec: 'Tự động sáng khi trời tối, không tốn tiền điện, chiếu sáng sân vườn.',
    featured: true,
  },
  {
    id: 'sol-2',
    title: 'Hệ Điện Mặt Trời Hòa Lưới Bám Tải 3kW – 5kW',
    category: 'solar',
    categoryLabel: 'Năng lượng mặt trời',
    subTag: 'Đèn NLMT',
    itemType: 'service',
    modes: ['onsite'],
    price: null,
    priceDisplay: 'Khảo sát báo giá',
    duration: '2 – 3 Ngày',
    warranty: '12 – 25 Năm Pin',
    image: SITE_IMAGES.solar,
    imageAlt: 'Thi công hệ thống điện năng lượng mặt trời áp mái Ba Chúc',
    spec: 'Tư vấn công suất theo hóa đơn điện thực tế, theo dõi sản lượng qua app.',
    featured: true,
  },

  // GPS Motorbike
  {
    id: 'gps-1',
    title: 'Thiết Bị Định Vị Xe Máy GPS 4G Cơ Bản',
    category: 'gps',
    categoryLabel: 'Định vị xe máy',
    subTag: 'GPS 4G',
    itemType: 'product',
    modes: ['store', 'onsite'],
    price: 1150000,
    duration: 'Lắp 30 Phút',
    warranty: '12 Tháng',
    image: SITE_IMAGES.gps,
    imageAlt: 'Thiết bị định vị xe máy GPS 4G giấu kín chống nước',
    spec: 'Theo dõi vị trí thời gian thực, xem lại hành trình 90 ngày, kèm SIM năm đầu.',
    featured: true,
  },
  {
    id: 'gps-2',
    title: 'Định Vị GPS 4G Cao Cấp + Chống Trộm Tắt Máy',
    category: 'gps',
    categoryLabel: 'Định vị xe máy',
    subTag: 'GPS 4G',
    itemType: 'service',
    modes: ['store', 'onsite'],
    price: 1650000,
    duration: 'Lắp 45 Phút',
    warranty: '24 Tháng',
    image: SITE_IMAGES.gps,
    imageAlt: 'Lắp định vị GPS 4G cao cấp có tắt máy từ xa',
    spec: 'Cảnh báo dắt xe, rung lắc, mở khóa trái phép và ngắt máy từ xa qua app.',
    featured: true,
  },
];

export const SHOWCASE_BANNERS: ShowcaseBanner[] = [
  {
    id: 'bn-pc',
    category: 'pc',
    title: 'Build PC Chuẩn Nhu Cầu',
    description:
      'Tư vấn lắp ráp PC văn phòng, học tập, gaming và đồ họa đúng ngân sách. Tối ưu linh kiện, bảo hành từng món rõ ràng.',
    ctaLabel: 'Đăng ký ngay',
    image: SITE_IMAGES.pcLaptop,
    imageAlt: 'Lắp ráp máy tính PC tại Vi Tính Trần Trọng',
    badgeText: 'Lắp ráp & nâng cấp',
  },
  {
    id: 'bn-laptop',
    category: 'laptop',
    title: 'Laptop Chính Hãng Giá Tốt',
    description:
      'Mua bán laptop mới & qua sử dụng tuyển chọn cho học sinh, sinh viên, nhân viên văn phòng. Hỗ trợ cài đặt trọn gói.',
    ctaLabel: 'Xem ngay',
    image: SITE_IMAGES.hero,
    imageAlt: 'Kiểm tra và bán laptop tại Ba Chúc An Giang',
    badgeText: 'Sẵn máy tại cửa hàng',
  },
  {
    id: 'bn-printer',
    category: 'printer',
    title: 'Nạp Mực & Sửa Máy In Tận Nơi',
    description:
      'Có mặt nhanh tại Ba Chúc và lân cận. Xử lý bản in mờ, sọc, kẹt giấy và cung cấp máy in Laser, đa chức năng chính hãng.',
    ctaLabel: 'Đặt lịch ngay',
    image: SITE_IMAGES.printer,
    imageAlt: 'Dịch vụ nạp mực máy in tận nơi Ba Chúc',
    badgeText: 'Có mặt 30 – 60 phút',
  },
  {
    id: 'bn-camera',
    category: 'camera',
    title: 'Thi Công Camera An Ninh Trọn Gói',
    description:
      'Khảo sát góc nhìn tối ưu, đi dây gọn gàng thẩm mỹ cho gia đình, cửa hàng và kho xưởng. Bảo hành tận nơi 24 tháng.',
    ctaLabel: 'Khảo sát miễn phí',
    image: SITE_IMAGES.camera,
    imageAlt: 'Thi công camera an ninh tại An Giang',
    badgeText: 'Bảo hành 24 tháng',
  },
  {
    id: 'bn-solar',
    category: 'solar',
    title: 'Điện Năng Lượng Mặt Trời Áp Mái',
    description:
      'Hệ hòa lưới bám tải, hybrid lưu trữ và đèn đường năng lượng mặt trời giúp giảm hóa đơn điện hàng tháng bền vững.',
    ctaLabel: 'Tư vấn công suất',
    image: SITE_IMAGES.solar,
    imageAlt: 'Lắp đặt điện năng lượng mặt trời Ba Chúc An Giang',
    badgeText: 'Pin bảo hành 25 năm',
  },
  {
    id: 'bn-gps',
    category: 'gps',
    title: 'Định Vị Xe Máy GPS 4G Chống Trộm',
    description:
      'Nhỏ gọn, giấu kín, chống nước và không hao bình ắc quy. Theo dõi hành trình 24/7 và tắt máy từ xa ngay trên điện thoại.',
    ctaLabel: 'Lắp đặt ngay',
    image: SITE_IMAGES.gps,
    imageAlt: 'Thiết bị định vị xe máy GPS 4G chống trộm',
    badgeText: 'Lắp gọn trong 30 phút',
  },
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'blog-1',
    title: 'Khi nào nên nâng cấp SSD & RAM thay vì mua máy tính mới?',
    excerpt:
      'Rất nhiều máy tính văn phòng và laptop chỉ cần nâng cấp đúng ổ cứng SSD NVMe và thêm 8GB RAM là khởi động nhanh gấp 4 lần, tiết kiệm đáng kể chi phí.',
    content: [
      'Với máy tính Windows chạy chậm, treo đơ khi mở nhiều tab trình duyệt hoặc đợi 2–3 phút mới khởi động xong, nguyên nhân phổ biến nhất là ổ cứng HDD đã xuống cấp và dung lượng RAM thấp.',
      'Tại Vi Tính Trần Trọng (Ba Chúc, An Giang), chúng tôi kiểm tra sức khỏe ổ cứng và mức tiêu thụ RAM trước khi tư vấn. Đa số trường hợp chỉ cần nâng lên SSD 256GB/512GB kết hợp vệ sinh tra keo tản nhiệt là máy hoạt động mượt mà trở lại.',
      'Giải pháp này đặc biệt tiết kiệm cho học sinh, giáo viên và văn phòng cần tối ưu chi phí mà vẫn giữ nguyên dữ liệu làm việc hiện tại.',
    ],
    categoryLabel: 'Máy tính & Laptop',
    publishedDate: '22/12/2026',
    readTime: '3 phút đọc',
    image: SITE_IMAGES.pcLaptop,
    imageAlt: 'Hướng dẫn nâng cấp SSD và RAM cho máy tính văn phòng',
    featured: true,
  },
  {
    id: 'blog-2',
    title: 'Kinh nghiệm chọn lắp Camera an ninh rõ nét ban đêm cho gia đình',
    excerpt:
      'Nên chọn camera Wi-Fi hay hệ thống có đầu ghi? Lưu ý vị trí đặt camera trước cổng, sân nhà và cửa hàng để hình ảnh không bị ngược sáng.',
    content: [
      'Khi lắp camera tại khu vực nhà ở hoặc tiệm kinh doanh nhỏ ở Ba Chúc, camera IP Wi-Fi 2K có màu ban đêm là lựa chọn linh hoạt, dễ thi công và tiết kiệm chi phí.',
      'Đối với cửa hàng lớn, kho vật tư hoặc nhà có nhiều góc khuất cần lưu trữ dài ngày (15–30 ngày), hệ thống 4–8 camera kết nối đầu ghi và ổ cứng chuyên dụng sẽ ổn định hơn rất nhiều.',
      'Trước khi lắp, kỹ thuật viên luôn khảo sát vị trí ổ điện, tầm phủ sóng Wi-Fi và đi ống nẹp gọn gàng để đảm bảo thẩm mỹ cũng như độ bền ngoài trời.',
    ],
    categoryLabel: 'Camera an ninh',
    publishedDate: '18/12/2026',
    readTime: '4 phút đọc',
    image: SITE_IMAGES.camera,
    imageAlt: 'Tư vấn lắp đặt camera an ninh ngoài trời chống nước',
    featured: true,
  },
  {
    id: 'blog-3',
    title: 'Dấu hiệu máy in cần nạp mực hoặc thay trống (drum) sớm',
    excerpt:
      'Bản in bị mờ một bên, xuất hiện vệt đen dọc lặp lại hoặc máy báo đèn mực liên tục là những lỗi dễ xử lý tận nơi trong vòng 30 phút.',
    content: [
      'Nếu chữ in nhạt dần đều từ giữa trang hoặc có mảng trắng dọc tờ giấy, khả năng cao hộp mực đã cạn. Việc nạp mực đúng chuẩn định lượng giúp bản in sắc nét và giữ bền linh kiện.',
      'Trường hợp sau khi nạp mực vẫn có chấm đen đều nhau hoặc sọc đen dọc, bạn có thể cần thay trống từ (drum) hoặc gạt mực. Vi Tính Trần Trọng luôn test bản in trước khi bàn giao.',
    ],
    categoryLabel: 'Máy in',
    publishedDate: '14/12/2026',
    readTime: '3 phút đọc',
    image: SITE_IMAGES.printer,
    imageAlt: 'Xử lý lỗi bản in mờ và nạp mực máy in laser',
    featured: true,
  },
  {
    id: 'blog-4',
    title: 'Lợi ích thực tế của điện năng lượng mặt trời cho hộ gia đình An Giang',
    excerpt:
      'An Giang có số giờ nắng ổn định quanh năm, rất thuận lợi để lắp hệ thống hòa lưới bám tải hoặc đèn sân vườn năng lượng mặt trời tiết kiệm chi phí.',
    content: [
      'Với mức nắng tốt đặc trưng tại miền Tây và Ba Chúc, hệ điện năng lượng mặt trời áp mái 3kW – 5kW giúp hộ gia đình và cửa hàng dùng điện ban ngày (máy lạnh, tủ đông, máy tính) giảm rõ rệt hóa đơn hàng tháng.',
      'Bên cạnh hệ áp mái, các bộ đèn đường năng lượng mặt trời 300W kháng nước IP66 cũng được ưa chuộng lắp cho sân nhà, cổng rào và lối đi vì không cần kéo dây điện phức tạp.',
    ],
    categoryLabel: 'Năng lượng mặt trời',
    publishedDate: '09/12/2026',
    readTime: '4 phút đọc',
    image: SITE_IMAGES.solar,
    imageAlt: 'Điện năng lượng mặt trời áp mái tại Ba Chúc An Giang',
    featured: true,
  },
  {
    id: 'blog-5',
    title: 'Định vị xe máy GPS 4G có làm hao bình ắc quy không?',
    excerpt:
      'Giải đáp chi tiết cơ chế tiết kiệm điện thông minh trên các dòng định vị GPS 4G thế hệ mới và cách theo dõi hành trình an toàn.',
    content: [
      'Thiết bị định vị GPS 4G hiện đại tích hợp cảm biến rung lắc và chế độ ngủ sâu khi xe tắt máy đứng yên, giúp mức tiêu thụ điện cực thấp nên hoàn toàn an toàn cho ắc quy xe số lẫn xe tay ga.',
      'Chủ xe có thể xem vị trí trực tiếp 24/7, kiểm tra lại lộ trình đã đi trong 90 ngày, cài vùng cảnh báo an toàn và kích hoạt ngắt nguồn từ xa trong trường hợp khẩn cấp.',
    ],
    categoryLabel: 'Định vị xe máy',
    publishedDate: '02/12/2026',
    readTime: '3 phút đọc',
    image: SITE_IMAGES.gps,
    imageAlt: 'Lắp đặt định vị xe máy GPS 4G an toàn không hao bình',
    featured: true,
  },
];

export const INITIAL_WARRANTY_RECORDS: WarrantyRecord[] = [
  {
    code: 'TT-2026-01',
    customerName: 'Nguyễn Minh Quân',
    phone: '0909111222',
    device: 'Laptop Dell Inspiron 15',
    category: 'Laptop',
    issue: 'Nâng cấp SSD 512GB + vệ sinh tra keo tản nhiệt',
    status: 'completed',
    statusLabel: 'Đã hoàn tất & bàn giao',
    receivedDate: '20/12/2026',
    warrantyUntil: '20/12/2029',
    note: 'Nhiệt độ CPU giảm 14°C, bảo hành SSD 36 tháng theo tem.',
    priceEstimate: '950.000₫',
  },
  {
    code: 'TT-2026-02',
    customerName: 'Trần Thị Thu Hà',
    phone: '0918333444',
    device: 'Máy in Laser Canon LBP 2900',
    category: 'Máy in',
    issue: 'Bản in mờ sọc dọc, nạp mực và thay trống từ',
    status: 'repairing',
    statusLabel: 'Đang sửa chữa',
    receivedDate: '26/12/2026',
    warrantyUntil: '26/06/2027',
    note: 'Đang thay drum mới và chạy test bản in liên tiếp.',
    priceEstimate: '280.000₫',
  },
  {
    code: 'TT-2026-03',
    customerName: 'Lê Hoàng Nam',
    phone: '0987555666',
    device: 'Hệ thống 4 Camera IP cửa hàng',
    category: 'Camera',
    issue: 'Lắp đặt trọn gói 4 mắt 2K + đầu ghi 1TB',
    status: 'completed',
    statusLabel: 'Đã nghiệm thu',
    receivedDate: '12/12/2026',
    warrantyUntil: '12/12/2028',
    note: 'Đã bàn giao tài khoản xem trên 3 điện thoại.',
    priceEstimate: '5.400.000₫',
  },
];

export const APPOINTMENT_SLOTS = [
  '08:00',
  '09:30',
  '11:00',
  '14:00',
  '15:30',
  '17:00',
] as const;

export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}₫`;
}
