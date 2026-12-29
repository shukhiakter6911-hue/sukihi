import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import {
  BLOG_CATEGORIES,
  BlogCategory,
  BlogPost,
  BlogPostInput,
  COVER_PRESETS,
  FIELD_LIMITS,
  estimateReadTime,
  isValidImageUrl,
} from '../types/blog';
import { renderArticleBlocks } from './ArticleReader';
import { EditorialImage } from './EditorialImage';

interface PostComposerModalProps {
  open: boolean;
  editingPost: BlogPost | null;
  onClose: () => void;
  onSave: (input: BlogPostInput, existingId?: string) => Promise<void>;
}

export function PostComposerModal({
  open,
  editingPost,
  onClose,
  onSave,
}: PostComposerModalProps) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [author, setAuthor] = useState('Sukhi Akter');
  const [category, setCategory] = useState<BlogCategory>('Stories');
  const [coverImage, setCoverImage] = useState(COVER_PRESETS[0].url);
  const [featured, setFeatured] = useState(false);
  const [content, setContent] = useState('');
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingPost) {
      setTitle(editingPost.title);
      setSubtitle(editingPost.subtitle);
      setAuthor(editingPost.author);
      setCategory(editingPost.category);
      setCoverImage(editingPost.coverImage || COVER_PRESETS[0].url);
      setFeatured(editingPost.featured);
      setContent(editingPost.content);
    } else {
      setTitle('');
      setSubtitle('');
      setAuthor('Sukhi Akter');
      setCategory('Stories');
      setCoverImage(COVER_PRESETS[0].url);
      setFeatured(false);
      setContent('');
    }
    setMode('write');
    setError('');
  }, [open, editingPost]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const estimatedMinutes = estimateReadTime(content);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Please enter a headline for your story.');
      return;
    }
    if (!content.trim() || content.trim().length < 20) {
      setError('Please write at least a couple of sentences in the body.');
      return;
    }
    if (coverImage.trim() && !isValidImageUrl(coverImage)) {
      setError('Cover image URL must start with https:// or use a preset cover.');
      return;
    }

    setSaving(true);
    try {
      await onSave(
        {
          title: title.trim(),
          subtitle: subtitle.trim(),
          author: author.trim() || 'Sukhi Akter',
          category,
          coverImage: coverImage.trim(),
          featured,
          content: content.trim(),
        },
        editingPost?.id
      );
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not publish this post. Check your Firestore rules and try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="composer-title"
    >
      <div className="w-full max-w-4xl max-h-[92vh] bg-[#fbf9f5] dark:bg-[#181614] border border-[#d6cebe] dark:border-[#3b3630] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-[#e5dfd5] dark:border-[#2c2925] bg-white dark:bg-[#1c1a17]">
          <div className="flex items-center gap-6 min-w-0">
            <h2
              id="composer-title"
              className="font-serif text-xl font-medium text-[#1c1917] dark:text-[#f5f2ec] whitespace-nowrap"
            >
              {editingPost ? 'Edit Entry' : 'New Journal Entry'}
            </h2>
            <div className="hidden sm:flex items-center gap-1 p-1 bg-[#f3efe8] dark:bg-[#262320] text-xs font-medium">
              <button
                type="button"
                onClick={() => setMode('write')}
                className={`px-3 py-1 transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'write'
                    ? 'bg-white dark:bg-[#141311] text-[#1c1917] dark:text-[#f5f2ec]'
                    : 'text-[#57534e] dark:text-[#b5afa5]'
                }`}
              >
                Write
              </button>
              <button
                type="button"
                onClick={() => setMode('preview')}
                className={`px-3 py-1 transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'preview'
                    ? 'bg-white dark:bg-[#141311] text-[#1c1917] dark:text-[#f5f2ec]'
                    : 'text-[#57534e] dark:text-[#b5afa5]'
                }`}
              >
                Preview
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close composer"
            className="w-9 h-9 inline-flex items-center justify-center text-[#57534e] dark:text-[#b5afa5] hover:text-[#1c1917] dark:hover:text-[#f5f2ec] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-6">
            {mode === 'write' ? (
              <>
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="post-title"
                      className="block text-xs uppercase tracking-[0.1em] text-[#78716c] dark:text-[#9c958b] mb-1.5"
                    >
                      Headline
                    </label>
                    <input
                      id="post-title"
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.titleMax}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Give your story a clear, memorable title…"
                      className="w-full px-3.5 py-2.5 font-serif text-xl bg-white dark:bg-[#141311] border border-[#e5dfd5] dark:border-[#3b3630] text-[#1c1917] dark:text-[#f5f2ec] placeholder:text-[#a8a29e] focus:outline-none focus:border-[#14532d]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="post-subtitle"
                      className="block text-xs uppercase tracking-[0.1em] text-[#78716c] dark:text-[#9c958b] mb-1.5"
                    >
                      Short Summary
                    </label>
                    <input
                      id="post-subtitle"
                      type="text"
                      maxLength={FIELD_LIMITS.subtitleMax}
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      placeholder="One or two calm lines introducing this piece…"
                      className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#141311] border border-[#e5dfd5] dark:border-[#3b3630] text-[#1c1917] dark:text-[#f5f2ec] placeholder:text-[#a8a29e] focus:outline-none focus:border-[#14532d]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="post-author"
                        className="block text-xs uppercase tracking-[0.1em] text-[#78716c] dark:text-[#9c958b] mb-1.5"
                      >
                        Author
                      </label>
                      <input
                        id="post-author"
                        type="text"
                        maxLength={FIELD_LIMITS.authorMax}
                        value={author}
                        onChange={(e) => setAuthor(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#141311] border border-[#e5dfd5] dark:border-[#3b3630] text-[#1c1917] dark:text-[#f5f2ec] focus:outline-none focus:border-[#14532d]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="post-category"
                        className="block text-xs uppercase tracking-[0.1em] text-[#78716c] dark:text-[#9c958b] mb-1.5"
                      >
                        Section
                      </label>
                      <select
                        id="post-category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value as BlogCategory)}
                        className="w-full px-3.5 py-2 text-sm bg-white dark:bg-[#141311] border border-[#e5dfd5] dark:border-[#3b3630] text-[#1c1917] dark:text-[#f5f2ec] focus:outline-none focus:border-[#14532d]"
                      >
                        {BLOG_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-end pb-2">
                      <label className="inline-flex items-center gap-2.5 text-sm text-[#1c1917] dark:text-[#e7e2da] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={featured}
                          onChange={(e) => setFeatured(e.target.checked)}
                          className="w-4 h-4 accent-[#14532d]"
                        />
                        <span>Feature on front page</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Cover Image Selector */}
                <div className="space-y-3 pt-2 border-t border-[#e5dfd5] dark:border-[#2c2925]">
                  <p className="text-xs uppercase tracking-[0.1em] text-[#78716c] dark:text-[#9c958b]">
                    Cover Photograph
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                    {COVER_PRESETS.map((preset) => {
                      const selected = coverImage === preset.url;
                      return (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() => setCoverImage(preset.url)}
                          className={`group text-left cursor-pointer border transition-colors p-1 ${
                            selected
                              ? 'border-[#14532d] bg-[#ecf3ee] dark:bg-[#14532d]/25'
                              : 'border-[#e5dfd5] dark:border-[#2c2925] hover:border-[#78716c]'
                          }`}
                        >
                          <EditorialImage
                            src={preset.url}
                            alt={preset.label}
                            className="w-full aspect-[4/3] mb-1"
                          />
                          <span className="block text-[11px] truncate text-[#57534e] dark:text-[#b5afa5]">
                            {preset.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    placeholder="Or paste an image URL (https://...)"
                    maxLength={FIELD_LIMITS.coverImageMax}
                    className="w-full px-3.5 py-2 text-xs bg-white dark:bg-[#141311] border border-[#e5dfd5] dark:border-[#3b3630] text-[#57534e] dark:text-[#b5afa5] placeholder:text-[#a8a29e] focus:outline-none focus:border-[#14532d]"
                  />
                </div>

                {/* Story Body */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="post-content"
                      className="text-xs uppercase tracking-[0.1em] text-[#78716c] dark:text-[#9c958b]"
                    >
                      Body Prose (English or বাংলা)
                    </label>
                    <span className="text-xs text-[#78716c] dark:text-[#9c958b] tabular-nums">
                      Use ## for heading · &gt; for quote · {estimatedMinutes} min read
                    </span>
                  </div>
                  <textarea
                    id="post-content"
                    rows={10}
                    required
                    maxLength={FIELD_LIMITS.contentMax}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder={`Write your paragraphs separated by a blank line.\n\n## Section Heading\nAdd a quiet reflection here…\n\n> Highlight a favorite sentence as a pull quote.`}
                    className="w-full px-4 py-3 text-[15px] leading-[1.75] bg-white dark:bg-[#141311] border border-[#e5dfd5] dark:border-[#3b3630] text-[#1c1917] dark:text-[#f5f2ec] placeholder:text-[#a8a29e] focus:outline-none focus:border-[#14532d] resize-y"
                  />
                </div>
              </>
            ) : (
              <div className="max-w-2xl mx-auto py-4">
                <p className="text-xs uppercase tracking-[0.14em] text-[#14532d] dark:text-[#86efac] font-medium mb-3">
                  {category}
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1c1917] dark:text-[#f5f2ec] mb-3 leading-tight">
                  {title || 'Untitled Entry'}
                </h1>
                {subtitle && (
                  <p className="text-base text-[#57534e] dark:text-[#b5afa5] mb-6 leading-relaxed">
                    {subtitle}
                  </p>
                )}
                {coverImage && (
                  <EditorialImage
                    src={coverImage}
                    alt={title || 'Preview cover'}
                    className="w-full aspect-[16/9] mb-8"
                  />
                )}
                <div>
                  {content.trim() ? (
                    renderArticleBlocks(content)
                  ) : (
                    <p className="text-sm text-[#78716c] italic">
                      Start writing in the Write tab to preview your article layout.
                    </p>
                  )}
                </div>
              </div>
            )}

            {error && (
              <p className="text-sm text-[#991b1b] dark:text-[#fca5a5] bg-[#fef2f2] dark:bg-[#7f1d1d]/25 border border-[#fecaca] dark:border-[#991b1b] px-4 py-2.5">
                {error}
              </p>
            )}
          </div>

          {/* Footer Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-4 border-t border-[#e5dfd5] dark:border-[#2c2925] bg-white dark:bg-[#1c1a17]">
            <div className="sm:hidden flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setMode(mode === 'write' ? 'preview' : 'write')}
                className="underline text-[#57534e] dark:text-[#b5afa5]"
              >
                {mode === 'write' ? 'Preview' : 'Back to Write'}
              </button>
            </div>
            <span className="hidden sm:inline text-xs text-[#78716c] dark:text-[#9c958b]">
              Saved directly to Firestore ({estimatedMinutes} min read)
            </span>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-[#57534e] dark:text-[#b5afa5] hover:text-[#1c1917] dark:hover:text-[#f5f2ec] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 text-sm font-medium bg-[#14532d] text-white hover:bg-[#0f3f22] transition-colors cursor-pointer disabled:opacity-60"
              >
                {saving
                  ? editingPost
                    ? 'Saving…'
                    : 'Publishing…'
                  : editingPost
                  ? 'Save Changes'
                  : 'Publish Story'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
