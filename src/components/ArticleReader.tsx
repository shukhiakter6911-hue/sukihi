import { useEffect, useState, useMemo } from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  Link2,
  MessageSquare,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  BlogComment,
  BlogPost,
  FIELD_LIMITS,
  containsBengali,
  formatDisplayDate,
  formatShortDate,
} from '../types/blog';
import { addComment, fetchComments } from '../services/blogService';
import { EditorialImage } from './EditorialImage';
import { PostCard } from './PostCard';

interface ArticleReaderProps {
  post: BlogPost;
  relatedPosts: BlogPost[];
  liked: boolean;
  onBack: () => void;
  onLike: (post: BlogPost) => Promise<void>;
  onEdit: (post: BlogPost) => void;
  onDelete: (post: BlogPost) => Promise<void>;
  onSelectPost: (post: BlogPost) => void;
}

export function renderArticleBlocks(content: string) {
  const rawBlocks = content
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  let dropCapUsed = false;

  return rawBlocks.map((block, idx) => {
    if (block.startsWith('## ')) {
      return (
        <h2
          key={idx}
          className="font-serif text-[26px] sm:text-[30px] font-medium leading-[1.22] text-[#1c1917] dark:text-[#f5f2ec] mt-11 mb-4"
        >
          {block.replace(/^##\s+/, '')}
        </h2>
      );
    }

    if (block.startsWith('# ')) {
      return (
        <h2
          key={idx}
          className="font-serif text-[28px] sm:text-[32px] font-medium leading-[1.2] text-[#1c1917] dark:text-[#f5f2ec] mt-11 mb-4"
        >
          {block.replace(/^#\s+/, '')}
        </h2>
      );
    }

    if (block.startsWith('> ')) {
      const quoteText = block
        .split('\n')
        .map((line) => line.replace(/^>\s?/, ''))
        .join(' ');
      return (
        <blockquote
          key={idx}
          className="my-10 py-7 border-t border-b border-[#d6cebe] dark:border-[#3b3630] text-center font-serif italic text-[22px] sm:text-[26px] leading-[1.42] text-[#1c1917] dark:text-[#f5f2ec] px-2 sm:px-6"
        >
          “{quoteText}”
        </blockquote>
      );
    }

    const useDropCap = !dropCapUsed && !containsBengali(block) && block.length > 60;
    if (useDropCap) {
      dropCapUsed = true;
    }

    return (
      <p
        key={idx}
        className={`text-[17px] leading-[1.82] text-[#292524] dark:text-[#e2ddd4] mb-6 ${
          useDropCap ? 'drop-cap' : ''
        }`}
      >
        {block}
      </p>
    );
  });
}

export function ArticleReader({
  post,
  relatedPosts,
  liked,
  onBack,
  onLike,
  onEdit,
  onDelete,
  onSelectPost,
}: ArticleReaderProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [liking, setLiking] = useState(false);

  const [comments, setComments] = useState<BlogComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setConfirmDelete(false);
    setCommentError('');
  }, [post.id]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [post.id]);

  useEffect(() => {
    let active = true;
    setLoadingComments(true);
    fetchComments(post.id)
      .then((list) => {
        if (active) setComments(list);
      })
      .catch(() => {
        if (active) setComments([]);
      })
      .finally(() => {
        if (active) setLoadingComments(false);
      });
    return () => {
      active = false;
    };
  }, [post.id]);

  const renderedBody = useMemo(
    () => renderArticleBlocks(post.content),
    [post.content]
  );

  const handleCopyLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}#post-${post.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleLikeClick = async () => {
    if (liked || liking) return;
    setLiking(true);
    try {
      await onLike(post);
    } finally {
      setLiking(false);
    }
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(post);
    } finally {
      setDeleting(false);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommentError('');
    if (!commentText.trim()) {
      setCommentError('Please write a short note before posting.');
      return;
    }
    setSubmittingComment(true);
    try {
      const created = await addComment(post.id, commentAuthor, commentText);
      setComments((prev) => [created, ...prev]);
      setCommentAuthor('');
      setCommentText('');
    } catch {
      setCommentError(
        'Could not save your comment right now. Please verify Firestore write rules.'
      );
    } finally {
      setSubmittingComment(false);
    }
  };

  return (
    <article className="relative bg-[#fbf9f5] dark:bg-[#141311] pb-20">
      {/* Reading depth indicator */}
      <div
        aria-hidden="true"
        className="fixed top-16 left-0 right-0 h-[2px] z-30 bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-[#14532d] dark:bg-[#86efac] transition-[width] duration-100"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-8 sm:pt-10">
        {/* Top utility row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#e5dfd5] dark:border-[#2c2925]">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#57534e] dark:text-[#b5afa5] hover:text-[#1c1917] dark:hover:text-[#f5f2ec] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Journal</span>
          </button>

          <div className="flex items-center gap-4 text-sm">
            <button
              type="button"
              onClick={() => onEdit(post)}
              className="inline-flex items-center gap-1.5 text-[#57534e] dark:text-[#b5afa5] hover:text-[#14532d] dark:hover:text-[#86efac] transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 text-[#57534e] dark:text-[#b5afa5] hover:text-[#991b1b] dark:hover:text-[#fca5a5] transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-2 text-xs">
                <span className="text-[#78716c] dark:text-[#9c958b]">Remove post?</span>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="font-semibold text-[#991b1b] dark:text-[#fca5a5] hover:underline cursor-pointer disabled:opacity-50"
                >
                  {deleting ? 'Removing…' : 'Confirm'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="text-[#57534e] dark:text-[#b5afa5] hover:underline cursor-pointer"
                >
                  Cancel
                </button>
              </span>
            )}
          </div>
        </div>

        {/* Article Header */}
        <header className="max-w-3xl mx-auto text-center pt-10 sm:pt-14 pb-9">
          <p className="text-xs uppercase tracking-[0.14em] text-[#14532d] dark:text-[#86efac] font-medium mb-4">
            {post.category}
          </p>
          <h1 className="font-serif text-[clamp(2rem,4vw,3.35rem)] font-medium leading-[1.12] tracking-[-0.02em] text-[#1c1917] dark:text-[#f5f2ec] mb-5">
            {post.title}
          </h1>
          {post.subtitle && (
            <p className="text-[17px] sm:text-[18px] leading-[1.6] text-[#57534e] dark:text-[#b5afa5] mb-6 max-w-2xl mx-auto">
              {post.subtitle}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[13px] text-[#78716c] dark:text-[#9c958b] tabular-nums">
            <span className="font-medium text-[#1c1917] dark:text-[#e7e2da]">
              {post.author}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatDisplayDate(post.createdAt)}</span>
            <span aria-hidden="true">·</span>
            <span>{post.readTime} min read</span>
            <span aria-hidden="true">·</span>
            <span>{post.views} reads</span>
          </div>
        </header>

        {/* Feature Image */}
        {post.coverImage && (
          <figure className="max-w-4xl mx-auto mb-12">
            <EditorialImage
              src={post.coverImage}
              alt={post.title}
              fallbackTitle={post.title}
              className="w-full aspect-[16/9]"
            />
            <figcaption className="mt-3 text-center text-xs font-serif italic text-[#78716c] dark:text-[#9c958b]">
              {post.title} — Published in {post.category}
            </figcaption>
          </figure>
        )}

        {/* Optimal Reading Column */}
        <div className="max-w-[68ch] mx-auto">
          {renderedBody}

          {/* Action Bar */}
          <div className="mt-12 pt-6 pb-6 border-t border-b border-[#e5dfd5] dark:border-[#2c2925] flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={handleLikeClick}
              disabled={liked || liking}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border transition-colors cursor-pointer disabled:cursor-default tabular-nums ${
                liked
                  ? 'border-[#14532d] bg-[#ecf3ee] text-[#14532d] dark:border-[#86efac] dark:bg-[#14532d]/30 dark:text-[#bbf7d0]'
                  : 'border-[#d6cebe] dark:border-[#3b3630] text-[#1c1917] dark:text-[#f5f2ec] hover:border-[#14532d] hover:text-[#14532d]'
              }`}
            >
              <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
              <span>{liked ? 'Appreciated' : 'Appreciate'}</span>
              <span aria-hidden="true">·</span>
              <span>{post.likes}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border border-[#d6cebe] dark:border-[#3b3630] text-[#1c1917] dark:text-[#f5f2ec] hover:border-[#14532d] transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#14532d] dark:text-[#86efac]" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="w-4 h-4" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>

          {/* Reader Responses / Comments */}
          <section id="comments" className="mt-14">
            <div className="flex items-center gap-2.5 mb-6">
              <MessageSquare className="w-4 h-4 text-[#14532d] dark:text-[#86efac]" />
              <h2 className="font-serif text-[22px] font-medium text-[#1c1917] dark:text-[#f5f2ec] tabular-nums">
                Reader Notes ({comments.length})
              </h2>
            </div>

            <form
              onSubmit={handleCommentSubmit}
              className="bg-white dark:bg-[#1c1a17] border border-[#e5dfd5] dark:border-[#2c2925] p-5 sm:p-6 mb-10 space-y-4"
            >
              <div>
                <label
                  htmlFor="comment-author"
                  className="block text-xs uppercase tracking-[0.1em] text-[#78716c] dark:text-[#9c958b] mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="comment-author"
                  type="text"
                  maxLength={FIELD_LIMITS.commentAuthorMax}
                  value={commentAuthor}
                  onChange={(e) => setCommentAuthor(e.target.value)}
                  placeholder="Optional — defaults to Reader"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#fbf9f5] dark:bg-[#141311] border border-[#e5dfd5] dark:border-[#3b3630] text-[#1c1917] dark:text-[#f5f2ec] placeholder:text-[#a8a29e] focus:outline-none focus:border-[#14532d]"
                />
              </div>

              <div>
                <label
                  htmlFor="comment-text"
                  className="block text-xs uppercase tracking-[0.1em] text-[#78716c] dark:text-[#9c958b] mb-1.5"
                >
                  Share a Thought
                </label>
                <textarea
                  id="comment-text"
                  rows={3}
                  required
                  maxLength={FIELD_LIMITS.commentTextMax}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a reflection or reply to this piece…"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#fbf9f5] dark:bg-[#141311] border border-[#e5dfd5] dark:border-[#3b3630] text-[#1c1917] dark:text-[#f5f2ec] placeholder:text-[#a8a29e] focus:outline-none focus:border-[#14532d] resize-y"
                />
              </div>

              {commentError && (
                <p className="text-sm text-[#991b1b] dark:text-[#fca5a5]">
                  {commentError}
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submittingComment}
                  className="px-5 py-2 text-sm font-medium bg-[#14532d] text-white hover:bg-[#0f3f22] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submittingComment ? 'Posting…' : 'Post Note'}
                </button>
              </div>
            </form>

            {loadingComments ? (
              <p className="text-sm text-[#78716c] dark:text-[#9c958b]">
                Loading reader notes…
              </p>
            ) : comments.length === 0 ? (
              <p className="text-sm text-[#78716c] dark:text-[#9c958b] py-4">
                No notes yet. Be the first reader to share a reflection.
              </p>
            ) : (
              <div className="divide-y divide-[#e5dfd5] dark:divide-[#2c2925]">
                {comments.map((comment) => (
                  <div key={comment.id} className="py-5">
                    <div className="flex items-center gap-2 text-[13px] mb-2">
                      <span className="font-semibold text-[#1c1917] dark:text-[#f5f2ec]">
                        {comment.author}
                      </span>
                      <span aria-hidden="true" className="text-[#a8a29e]">
                        ·
                      </span>
                      <span className="text-[#78716c] dark:text-[#9c958b] tabular-nums">
                        {formatShortDate(comment.createdAt)}
                      </span>
                    </div>
                    <p className="text-[15px] leading-[1.65] text-[#292524] dark:text-[#d6d0c6] whitespace-pre-line">
                      {comment.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Related Stories */}
        {relatedPosts.length > 0 && (
          <section className="mt-20 pt-12 border-t border-[#e5dfd5] dark:border-[#2c2925]">
            <h2 className="font-serif text-[26px] font-medium text-[#1c1917] dark:text-[#f5f2ec] mb-8">
              Continue Reading
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
              {relatedPosts.slice(0, 3).map((item) => (
                <PostCard key={item.id} post={item} onRead={onSelectPost} />
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
