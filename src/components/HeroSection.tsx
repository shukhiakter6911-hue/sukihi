import { ArrowRight } from 'lucide-react';
import {
  BlogPost,
  extractExcerpt,
  formatDisplayDate,
} from '../types/blog';
import { EditorialImage } from './EditorialImage';

interface HeroSectionProps {
  post: BlogPost;
  totalPosts: number;
  totalLikes: number;
  onRead: (post: BlogPost) => void;
  onToggleTheme: () => void;
  darkMode: boolean;
}

export function HeroSection({
  post,
  totalPosts,
  totalLikes,
  onRead,
  onToggleTheme,
  darkMode,
}: HeroSectionProps) {
  return (
    <section
      id="featured"
      className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16"
    >
      {/* Split-screen Lead Story */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between py-1">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-[#14532d] dark:text-[#86efac] font-medium mb-4">
              Featured {post.category}
            </p>
            <h1 className="font-serif text-[clamp(2.1rem,3.6vw,3.15rem)] font-medium leading-[1.12] tracking-[-0.02em] text-[#1c1917] dark:text-[#f5f2ec] mb-5">
              <button
                type="button"
                onClick={() => onRead(post)}
                className="text-left hover:text-[#14532d] dark:hover:text-[#86efac] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532d]"
              >
                {post.title}
              </button>
            </h1>
            <p className="text-[16px] leading-[1.68] text-[#57534e] dark:text-[#b5afa5] mb-6 max-w-[52ch]">
              {post.subtitle || extractExcerpt(post.content, 175)}
            </p>
          </div>

          <div className="space-y-6 pt-2">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-[#78716c] dark:text-[#9c958b] tabular-nums">
              <span className="font-medium text-[#1c1917] dark:text-[#e7e2da]">
                {post.author}
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatDisplayDate(post.createdAt)}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readTime} min read</span>
            </div>

            <div>
              <button
                type="button"
                onClick={() => onRead(post)}
                className="group inline-flex items-center gap-2.5 px-5 py-2.5 text-sm font-medium bg-[#1c1917] dark:bg-[#f5f2ec] text-[#fbf9f5] dark:text-[#1c1917] hover:bg-[#14532d] dark:hover:bg-[#dcfce7] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532d] focus-visible:ring-offset-2"
              >
                <span>Read Story</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <button
            type="button"
            onClick={() => onRead(post)}
            aria-label={`Read featured story: ${post.title}`}
            className="group block w-full h-full min-h-[280px] sm:min-h-[380px] lg:min-h-[440px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532d] focus-visible:ring-offset-2"
          >
            <EditorialImage
              src={post.coverImage}
              alt={post.title}
              fallbackTitle={post.title}
              className="w-full h-full"
              imgClassName="group-hover:scale-[1.02]"
            />
          </button>
        </div>
      </div>

      {/* Quiet Editorial Utility Strip */}
      <div className="mt-10 pt-5 border-t border-[#e5dfd5] dark:border-[#2c2925] flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#78716c] dark:text-[#9c958b]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
          <span>{totalPosts} published {totalPosts === 1 ? 'entry' : 'entries'}</span>
          <span aria-hidden="true">·</span>
          <span>{totalLikes} reader appreciations</span>
          <span aria-hidden="true">·</span>
          <span>Stories in English &amp; বাংলা</span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="text-[13px] font-medium text-[#57534e] dark:text-[#d6d0c6] hover:text-[#14532d] dark:hover:text-[#86efac] transition-colors cursor-pointer underline underline-offset-4 decoration-[#d6cebe] dark:decoration-[#4a453f] whitespace-nowrap shrink-0"
        >
          {darkMode ? 'Switch to Paper Light' : 'Switch to Evening Dark'}
        </button>
      </div>
    </section>
  );
}
