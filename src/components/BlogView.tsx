import { useState } from 'react';
import { Home, ChevronRight, Newspaper, ArrowLeft } from 'lucide-react';
import { BLOG_ARTICLES, type BlogArticle } from '../data/storeData';
import { SafeImage } from './SafeImage';

interface BlogViewProps {
  articles?: BlogArticle[];
  onGoHome: () => void;
  onBookNow: () => void;
}

export function BlogView({ articles, onGoHome, onBookNow }: BlogViewProps) {
  const [selectedPost, setSelectedPost] = useState<BlogArticle | null>(null);
  const effectivePosts = articles ?? BLOG_ARTICLES;

  return (
    <div className="bg-white min-h-[60vh]">
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 pt-5 pb-16">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-[13px] text-slate-500 pb-4 border-b border-slate-100"
        >
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1 hover:text-[#E31E24] transition-colors"
          >
            <Home className="w-3.5 h-3.5 text-[#E31E24]" />
            <span>Trang chủ</span>
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <button
            type="button"
            onClick={() => setSelectedPost(null)}
            className={
              selectedPost
                ? 'hover:text-[#E31E24] transition-colors'
                : 'text-[#E31E24] font-medium'
            }
          >
            Dịch vụ &amp; Tin tức
          </button>
          {selectedPost && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[#E31E24] font-medium truncate max-w-[260px]">
                {selectedPost.title}
              </span>
            </>
          )}
        </nav>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main left column (8 cols) */}
          <div className="lg:col-span-8">
            {selectedPost ? (
              <article>
                <button
                  type="button"
                  onClick={() => setSelectedPost(null)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#E31E24] mb-4"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại danh sách bài viết</span>
                </button>

                <div className="text-xs font-medium text-slate-500 mb-2">
                  <span className="text-[#E31E24] font-semibold">
                    {selectedPost.categoryLabel}
                  </span>{' '}
                  · {selectedPost.publishedDate} · {selectedPost.readTime}
                </div>

                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                  {selectedPost.title}
                </h1>

                <div className="mt-5 rounded-xl overflow-hidden aspect-[16/9] border border-slate-200 bg-slate-100">
                  <SafeImage
                    src={selectedPost.image}
                    alt={selectedPost.imageAlt}
                    className="w-full h-full object-cover"
                  />
                </div>

                <p className="mt-5 text-base font-medium text-slate-800 italic leading-relaxed">
                  {selectedPost.excerpt}
                </p>

                <div className="mt-4 space-y-4 text-[15px] text-slate-700 leading-[1.75]">
                  {selectedPost.content.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>

                <div className="mt-8 p-5 rounded-xl bg-red-50 border border-red-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="font-display font-bold text-slate-900">
                      Cần kiểm tra hoặc tư vấn thực tế tại Ba Chúc?
                    </div>
                    <div className="text-sm text-slate-600 mt-0.5">
                      Vi Tính Trần Trọng hỗ trợ tận nơi nhanh, báo giá trước khi làm.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onBookNow}
                    className="h-10 px-5 rounded-md bg-[#E31E24] hover:bg-[#C4161C] text-white text-sm font-semibold whitespace-nowrap shrink-0"
                  >
                    Đặt lịch tư vấn
                  </button>
                </div>
              </article>
            ) : (
              <div>
                <h1 className="font-display text-2xl font-extrabold text-slate-900 mb-6">
                  Dịch vụ &amp; Cẩm nang công nghệ
                </h1>

                <div className="space-y-6">
                  {effectivePosts.map((post) => (
                    <article
                      key={post.id}
                      className="flex flex-col sm:flex-row gap-4 sm:gap-5 pb-6 border-b border-slate-100 group"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedPost(post)}
                        className="sm:w-[240px] shrink-0 aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 block"
                      >
                        <SafeImage
                          src={post.image}
                          alt={post.imageAlt}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </button>

                      <div className="flex-1 min-w-0">
                        <h2 className="font-display text-lg font-bold text-[#E31E24] group-hover:underline leading-snug">
                          <button
                            type="button"
                            onClick={() => setSelectedPost(post)}
                            className="text-left"
                          >
                            {post.title}
                          </button>
                        </h2>
                        <p className="mt-2 text-sm text-slate-700 italic leading-relaxed line-clamp-3">
                          {post.excerpt}
                        </p>
                        <div className="mt-3 text-xs text-slate-500">
                          {post.categoryLabel} · {post.publishedDate} ·{' '}
                          {post.readTime}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right sidebar: Tin nổi bật (4 cols) matching 5_6d2aed96.png */}
          <aside className="lg:col-span-4">
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden sticky top-28">
              <div className="px-4 py-3 border-b border-slate-200 bg-[#F8F9FB] flex items-center gap-2">
                <Newspaper className="w-4 h-4 text-[#E31E24]" />
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Tin nổi bật
                </h2>
              </div>

              <div className="divide-y divide-slate-100">
                {effectivePosts.map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => {
                      setSelectedPost(post);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full p-3.5 flex items-start gap-3 text-left hover:bg-red-50/40 transition-colors"
                  >
                    <div className="w-20 h-14 rounded-md overflow-hidden bg-slate-100 shrink-0 border border-slate-200/80">
                      <SafeImage
                        src={post.image}
                        alt={post.imageAlt}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="text-[13px] font-medium text-slate-800 hover:text-[#E31E24] leading-snug line-clamp-3">
                      {post.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
