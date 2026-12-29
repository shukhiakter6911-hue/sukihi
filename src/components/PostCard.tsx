import { Heart } from 'lucide-react';
import {
  BlogPost,
  extractExcerpt,
  formatShortDate,
} from '../types/blog';
import { EditorialImage } from './EditorialImage';

interface PostCardProps {
  post: BlogPost;
  onRead: (post: BlogPost) => void;
  variant?: 'secondary' | 'archive';
}

export function PostCard({
  post,
  onRead,
  variant = 'secondary',
}: PostCardProps) {
  if (variant === 'archive') {
    return (
      <article className="group py-7 border-b border-[#e5dfd5] dark:border-[#2c2925] last:border-b-0">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-start">
          <div className="md:col-span-3 flex flex-col gap-1 text-[13px] text-[#78716c] dark:text-[#9c958b] tabular-nums pt-1">
            <span className="uppercase tracking-[0.1em] text-[11px] font-medium text-[#14532d] dark:text-[#86efac]">
              {post.category}
            </span>
            <span>{formatShortDate(post.createdAt)}</span>
          </div>

          <div className="md:col-span-6">
            <h3 className="font-serif text-[22px] sm:text-[24px] font-medium leading-[1.24] text-[#1c1917] dark:text-[#f5f2ec] mb-2">
              <button
                type="button"
                onClick={() => onRead(post)}
                className="text-left group-hover:text-[#14532d] dark:group-hover:text-[#86efac] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532d]"
              >
                {post.title}
              </button>
            </h3>
            <p className="text-[15px] leading-[1.62] text-[#57534e] dark:text-[#b5afa5] line-clamp-2 mb-3">
              {post.subtitle || extractExcerpt(post.content, 145)}
            </p>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[#78716c] dark:text-[#9c958b] tabular-nums">
              <span>{post.author}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readTime} min read</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Heart className="w-3 h-3" />
                {post.likes}
              </span>
            </div>
          </div>

          <div className="md:col-span-3">
            <button
              type="button"
              onClick={() => onRead(post)}
              aria-label={`Open ${post.title}`}
              className="block w-full aspect-[4/3] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532d]"
            >
              <EditorialImage
                src={post.coverImage}
                alt={post.title}
                fallbackTitle={post.title}
                className="w-full h-full"
                imgClassName="group-hover:scale-[1.03]"
              />
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col h-full">
      <button
        type="button"
        onClick={() => onRead(post)}
        aria-label={`Read ${post.title}`}
        className="block w-full aspect-[4/3] mb-5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532d]"
      >
        <EditorialImage
          src={post.coverImage}
          alt={post.title}
          fallbackTitle={post.title}
          className="w-full h-full"
          imgClassName="group-hover:scale-[1.03]"
        />
      </button>

      <div className="flex flex-col flex-1">
        <div className="flex items-center gap-2 text-[12px] text-[#78716c] dark:text-[#9c958b] mb-2.5 tabular-nums">
          <span className="uppercase tracking-[0.1em] text-[11px] font-medium text-[#14532d] dark:text-[#86efac]">
            {post.category}
          </span>
          <span aria-hidden="true">·</span>
          <span>{post.readTime} min read</span>
        </div>

        <h3 className="font-serif text-[21px] sm:text-[23px] font-medium leading-[1.24] text-[#1c1917] dark:text-[#f5f2ec] mb-2.5">
          <button
            type="button"
            onClick={() => onRead(post)}
            className="text-left group-hover:text-[#14532d] dark:group-hover:text-[#86efac] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532d]"
          >
            {post.title}
          </button>
        </h3>

        <p className="text-[14.5px] leading-[1.64] text-[#57534e] dark:text-[#b5afa5] line-clamp-3 mb-5">
          {post.subtitle || extractExcerpt(post.content, 130)}
        </p>

        <div className="mt-auto pt-3 border-t border-[#e5dfd5] dark:border-[#2c2925] flex items-center justify-between text-[12.5px] text-[#78716c] dark:text-[#9c958b] tabular-nums">
          <span>
            {post.author} · {formatShortDate(post.createdAt)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Heart className="w-3.5 h-3.5" />
            {post.likes}
          </span>
        </div>
      </div>
    </article>
  );
}
