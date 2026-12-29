import { useEffect, useMemo, useState, useCallback } from 'react';
import { RefreshCw, Search, AlertCircle } from 'lucide-react';
import {
  BLOG_CATEGORIES,
  BlogCategory,
  BlogPost,
  BlogPostInput,
} from './types/blog';
import {
  createPost,
  deletePost,
  fetchPosts,
  incrementPostLikes,
  incrementPostViews,
  seedStarterPosts,
  subscribeNewsletter,
  updatePost,
} from './services/blogService';
import { firebaseConfig, isPermissionError } from './lib/firebase';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PostCard } from './components/PostCard';
import { ArticleReader } from './components/ArticleReader';
import { PostComposerModal } from './components/PostComposerModal';
import { FirestoreGuideModal } from './components/FirestoreGuideModal';
import { ErrorBoundary } from './components/ErrorBoundary';

const LIKED_STORAGE_KEY = 'sukhi_journal_liked_posts_v1';
const THEME_STORAGE_KEY = 'sukhi_journal_theme_v1';

export default function App() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [permissionBlocked, setPermissionBlocked] = useState(false);

  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [activeCategory, setActiveCategory] = useState<'All' | BlogCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'latest' | 'likes'>('latest');

  const [composerOpen, setComposerOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [rulesGuideOpen, setRulesGuideOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<
    'idle' | 'submitting' | 'success' | 'error'
  >('idle');
  const [newsletterMessage, setNewsletterMessage] = useState('');

  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [likedIds, setLikedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LIKED_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [toast, setToast] = useState('');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? '' : prev));
    }, 3200);
  }, []);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    setPermissionBlocked(false);
    try {
      const list = await fetchPosts();
      setPosts(list);
    } catch (error) {
      if (isPermissionError(error)) {
        setPermissionBlocked(true);
        setErrorMsg(
          'Firestore denied read access. Update your security rules in the Firebase Console to allow reading posts.'
        );
      } else {
        setErrorMsg(
          error instanceof Error
            ? error.message
            : 'Unable to load posts from Firestore right now.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  // Featured & secondary layout hierarchy
  const featuredPost = useMemo(() => {
    if (posts.length === 0) return null;
    return posts.find((p) => p.featured) ?? posts[0];
  }, [posts]);

  const secondaryPosts = useMemo(() => {
    if (!featuredPost) return [];
    return posts.filter((p) => p.id !== featuredPost.id).slice(0, 3);
  }, [posts, featuredPost]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const result = posts.filter((post) => {
      const matchesCat =
        activeCategory === 'All' || post.category === activeCategory;
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.subtitle.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
    if (sortBy === 'likes') {
      return [...result].sort((a, b) => b.likes - a.likes);
    }
    return [...result].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }, [posts, activeCategory, searchQuery, sortBy]);

  const totalLikes = useMemo(
    () => posts.reduce((acc, p) => acc + p.likes, 0),
    [posts]
  );

  const handleNavigate = (target: string) => {
    setSelectedPost(null);
    if (target === 'essays') {
      setActiveCategory('Essays');
      window.setTimeout(() => {
        document.getElementById('archive')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    if (target === 'top') {
      setActiveCategory('All');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.setTimeout(() => {
      document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleReadPost = (post: BlogPost) => {
    setSelectedPost(post);
    incrementPostViews(post.id);
    setPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, views: p.views + 1 } : p))
    );
  };

  const handleOpenNewComposer = () => {
    setEditingPost(null);
    setComposerOpen(true);
  };

  const handleOpenEditComposer = (post: BlogPost) => {
    setEditingPost(post);
    setComposerOpen(true);
  };

  const handleSavePost = async (input: BlogPostInput, existingId?: string) => {
    if (existingId) {
      await updatePost(existingId, input);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === existingId ? { ...p, ...input, updatedAt: new Date() } : p
        )
      );
      if (selectedPost?.id === existingId) {
        setSelectedPost((prev) =>
          prev ? { ...prev, ...input, updatedAt: new Date() } : null
        );
      }
      showToast('Entry updated in Firestore.');
      return;
    }

    const created = await createPost(input);
    setPosts((prev) => [created, ...prev]);
    setSelectedPost(created);
    setPermissionBlocked(false);
    setErrorMsg('');
    showToast('New story published to Firestore.');
  };

  const handleDeletePost = async (post: BlogPost) => {
    try {
      await deletePost(post.id);
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
      setSelectedPost(null);
      showToast('Story deleted from Firestore.');
    } catch {
      showToast('Could not delete post. Please check Firestore rules.');
    }
  };

  const handleLikePost = async (post: BlogPost) => {
    if (likedIds.includes(post.id)) return;
    try {
      await incrementPostLikes(post.id);
      const nextLiked = [...likedIds, post.id];
      setLikedIds(nextLiked);
      try {
        localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify(nextLiked));
      } catch {
        // Ignore storage errors
      }
      setPosts((prev) =>
        prev.map((p) => (p.id === post.id ? { ...p, likes: p.likes + 1 } : p))
      );
      setSelectedPost((prev) =>
        prev && prev.id === post.id ? { ...prev, likes: prev.likes + 1 } : prev
      );
    } catch {
      showToast('Could not record appreciation. Check Firestore rules.');
    }
  };

  const handleSeedStarterPosts = async () => {
    setSeeding(true);
    setErrorMsg('');
    try {
      const created = await seedStarterPosts();
      setPosts(created);
      setPermissionBlocked(false);
      showToast('Starter stories added to Firestore.');
    } catch (error) {
      if (isPermissionError(error)) {
        setPermissionBlocked(true);
        setRulesGuideOpen(true);
      }
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Could not write starter stories to Firestore.'
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterStatus('error');
      setNewsletterMessage('Please enter a valid email address.');
      return;
    }
    setNewsletterStatus('submitting');
    setNewsletterMessage('');
    try {
      await subscribeNewsletter(trimmed);
      setNewsletterStatus('success');
      setNewsletterEmail('');
      setNewsletterMessage('Thank you for subscribing to Sukhi Journal.');
    } catch {
      setNewsletterStatus('error');
      setNewsletterMessage(
        'Could not save your subscription right now. Please check Firestore rules.'
      );
    }
  };

  const relatedPosts = useMemo(() => {
    if (!selectedPost) return [];
    const sameCat = posts.filter(
      (p) => p.id !== selectedPost.id && p.category === selectedPost.category
    );
    const others = posts.filter(
      (p) => p.id !== selectedPost.id && p.category !== selectedPost.category
    );
    return [...sameCat, ...others].slice(0, 3);
  }, [posts, selectedPost]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#fbf9f5] dark:bg-[#141311] text-[#1c1917] dark:text-[#f5f2ec] transition-colors duration-200">
        <Header
          onNavigate={handleNavigate}
          onWriteClick={handleOpenNewComposer}
        />

        <main className="flex-1">
          {selectedPost ? (
            <ArticleReader
              post={selectedPost}
              relatedPosts={relatedPosts}
              liked={likedIds.includes(selectedPost.id)}
              onBack={() => setSelectedPost(null)}
              onLike={handleLikePost}
              onEdit={handleOpenEditComposer}
              onDelete={handleDeletePost}
              onSelectPost={handleReadPost}
            />
          ) : (
            <>
              {/* Permission / Connection Notice (only shown on error) */}
              {errorMsg && (
                <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-6">
                  <div className="border border-[#d6cebe] dark:border-[#3b3630] bg-white dark:bg-[#1c1a17] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-[#9a3412] dark:text-[#fdba74] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-[#1c1917] dark:text-[#f5f2ec]">
                          {permissionBlocked
                            ? 'Firestore Rules Need Publishing'
                            : 'Firestore Connection Notice'}
                        </p>
                        <p className="text-sm text-[#57534e] dark:text-[#b5afa5] mt-0.5">
                          {errorMsg}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => setRulesGuideOpen(true)}
                        className="px-4 py-2 text-xs font-medium bg-[#14532d] text-white hover:bg-[#0f3f22] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        View Rules
                      </button>
                      <button
                        type="button"
                        onClick={loadPosts}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#d6cebe] dark:border-[#3b3630] text-[#1c1917] dark:text-[#f5f2ec] hover:border-[#14532d] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Retry</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Loading Skeleton */}
              {loading ? (
                <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
                    <div className="lg:col-span-5 space-y-4">
                      <div className="h-3 w-24 bg-[#e5dfd5] dark:bg-[#2c2925]" />
                      <div className="h-12 w-full bg-[#e5dfd5] dark:bg-[#2c2925]" />
                      <div className="h-12 w-4/5 bg-[#e5dfd5] dark:bg-[#2c2925]" />
                      <div className="h-20 w-full bg-[#ede7dc] dark:bg-[#23211e]" />
                      <div className="h-10 w-36 bg-[#e5dfd5] dark:bg-[#2c2925] mt-6" />
                    </div>
                    <div className="lg:col-span-7 h-[360px] bg-[#ede7dc] dark:bg-[#23211e]" />
                  </div>
                </section>
              ) : posts.length === 0 ? (
                /* Warm Editorial Empty State */
                <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
                  <div className="max-w-2xl mx-auto text-center">
                    <p className="text-xs uppercase tracking-[0.14em] text-[#14532d] dark:text-[#86efac] font-medium mb-4">
                      Sukhi Journal
                    </p>
                    <h1 className="font-serif text-[clamp(2.2rem,4vw,3.25rem)] font-medium leading-[1.14] text-[#1c1917] dark:text-[#f5f2ec] mb-5">
                      Your reading room is ready for its first story.
                    </h1>
                    <p className="text-[16px] leading-[1.68] text-[#57534e] dark:text-[#b5afa5] mb-9 max-w-xl mx-auto">
                      Connected to Firebase project{' '}
                      <span className="font-medium text-[#1c1917] dark:text-[#f5f2ec]">
                        {firebaseConfig.projectId}
                      </span>
                      . Publish an original entry or add five starter essays in
                      English and বাংলা directly to Firestore.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-4">
                      <button
                        type="button"
                        onClick={handleOpenNewComposer}
                        className="px-6 py-3 text-sm font-medium bg-[#14532d] text-white hover:bg-[#0f3f22] transition-colors cursor-pointer"
                      >
                        Write First Post
                      </button>
                      <button
                        type="button"
                        disabled={seeding}
                        onClick={handleSeedStarterPosts}
                        className="px-6 py-3 text-sm font-medium border border-[#d6cebe] dark:border-[#3b3630] text-[#1c1917] dark:text-[#f5f2ec] hover:border-[#14532d] transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {seeding ? 'Adding Stories…' : 'Load 5 Starter Stories'}
                      </button>
                    </div>
                  </div>
                </section>
              ) : (
                <>
                  {/* Tier 1: Lead Featured Story */}
                  {featuredPost && (
                    <HeroSection
                      post={featuredPost}
                      totalPosts={posts.length}
                      totalLikes={totalLikes}
                      onRead={handleReadPost}
                      onToggleTheme={() => setDarkMode((d) => !d)}
                      darkMode={darkMode}
                    />
                  )}

                  {/* Tier 2: Selected Reading Grid */}
                  {secondaryPosts.length > 0 && (
                    <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 sm:py-16 border-t border-[#e5dfd5] dark:border-[#2c2925]">
                      <div className="flex items-baseline justify-between gap-4 mb-9">
                        <h2 className="font-serif text-[28px] sm:text-[32px] font-medium text-[#1c1917] dark:text-[#f5f2ec]">
                          Selected Reading
                        </h2>
                        <span className="text-[13px] text-[#78716c] dark:text-[#9c958b]">
                          Recent highlights
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-12 lg:gap-x-10">
                        {secondaryPosts.map((post) => (
                          <PostCard
                            key={post.id}
                            post={post}
                            onRead={handleReadPost}
                          />
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Tier 3: Full Filterable Journal Archive */}
                  <section
                    id="archive"
                    className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 sm:py-16 border-t border-[#e5dfd5] dark:border-[#2c2925]"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
                      <div>
                        <p className="text-xs uppercase tracking-[0.14em] text-[#78716c] dark:text-[#9c958b] mb-2">
                          Browse Entries
                        </p>
                        <h2 className="font-serif text-[28px] sm:text-[32px] font-medium text-[#1c1917] dark:text-[#f5f2ec]">
                          Journal Archive
                        </h2>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <div className="relative">
                          <Search className="w-4 h-4 text-[#78716c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search title, author…"
                            aria-label="Search blog posts"
                            className="w-full sm:w-56 pl-9 pr-3.5 py-2 text-sm bg-white dark:bg-[#1c1a17] border border-[#e5dfd5] dark:border-[#3b3630] text-[#1c1917] dark:text-[#f5f2ec] placeholder:text-[#a8a29e] focus:outline-none focus:border-[#14532d]"
                          />
                        </div>

                        <select
                          aria-label="Sort entries"
                          value={sortBy}
                          onChange={(e) =>
                            setSortBy(e.target.value as 'latest' | 'likes')
                          }
                          className="px-3.5 py-2 text-sm bg-white dark:bg-[#1c1a17] border border-[#e5dfd5] dark:border-[#3b3630] text-[#1c1917] dark:text-[#f5f2ec] focus:outline-none focus:border-[#14532d]"
                        >
                          <option value="latest">Newest First</option>
                          <option value="likes">Most Appreciated</option>
                        </select>
                      </div>
                    </div>

                    {/* Interactive Category Filter Bar */}
                    <div
                      role="tablist"
                      aria-label="Filter posts by section"
                      className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-6 border-b border-[#e5dfd5] dark:border-[#2c2925]"
                    >
                      {(['All', ...BLOG_CATEGORIES] as const).map((cat) => {
                        const active = activeCategory === cat;
                        return (
                          <button
                            key={cat}
                            role="tab"
                            aria-selected={active}
                            type="button"
                            onClick={() => setActiveCategory(cat)}
                            className={`px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 -mb-[9px] ${
                              active
                                ? 'border-[#14532d] dark:border-[#86efac] text-[#1c1917] dark:text-[#f5f2ec]'
                                : 'border-transparent text-[#78716c] dark:text-[#9c958b] hover:text-[#1c1917] dark:hover:text-[#f5f2ec]'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>

                    {filteredPosts.length === 0 ? (
                      <div className="py-14 text-center">
                        <p className="font-serif text-xl text-[#1c1917] dark:text-[#f5f2ec] mb-2">
                          No matching entries found
                        </p>
                        <p className="text-sm text-[#78716c] dark:text-[#9c958b] mb-5">
                          Try clearing your search or choosing another section.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveCategory('All');
                            setSearchQuery('');
                          }}
                          className="text-sm font-medium text-[#14532d] dark:text-[#86efac] underline underline-offset-4 cursor-pointer"
                        >
                          Show all entries
                        </button>
                      </div>
                    ) : (
                      <div>
                        {filteredPosts.map((post) => (
                          <PostCard
                            key={post.id}
                            post={post}
                            variant="archive"
                            onRead={handleReadPost}
                          />
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}

              {/* About & Newsletter Section */}
              <section
                id="about"
                className="bg-[#f3efe8] dark:bg-[#1a1816] border-t border-[#e5dfd5] dark:border-[#2c2925] py-16 sm:py-20"
              >
                <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
                  <div className="lg:col-span-6">
                    <p className="text-xs uppercase tracking-[0.14em] text-[#14532d] dark:text-[#86efac] font-medium mb-3">
                      About the Journal
                    </p>
                    <h2 className="font-serif text-[28px] sm:text-[34px] font-medium leading-[1.2] text-[#1c1917] dark:text-[#f5f2ec] mb-4">
                      A quiet space for thoughtful writing in English and বাংলা.
                    </h2>
                    <p className="text-[15.5px] leading-[1.7] text-[#57534e] dark:text-[#b5afa5] max-w-[58ch]">
                      Sukhi Journal gathers personal essays, travel notebooks,
                      reflections on everyday craft, and reader discussions in
                      one calm reading room. Every published entry and comment
                      is stored directly in your Firebase Firestore database.
                    </p>
                  </div>

                  <div className="lg:col-span-6 lg:pt-6">
                    <h3 className="font-serif text-[22px] font-medium text-[#1c1917] dark:text-[#f5f2ec] mb-2">
                      Receive occasional letters
                    </h3>
                    <p className="text-sm text-[#57534e] dark:text-[#b5afa5] mb-5 leading-relaxed">
                      Leave your email to get notified when a new essay or
                      monsoon travel diary is published.
                    </p>

                    <form
                      onSubmit={handleNewsletterSubmit}
                      className="flex flex-col sm:flex-row gap-3"
                    >
                      <input
                        type="email"
                        required
                        value={newsletterEmail}
                        onChange={(e) => setNewsletterEmail(e.target.value)}
                        placeholder="you@example.com"
                        aria-label="Email address"
                        className="flex-1 px-4 py-2.5 text-sm bg-white dark:bg-[#141311] border border-[#d6cebe] dark:border-[#3b3630] text-[#1c1917] dark:text-[#f5f2ec] placeholder:text-[#a8a29e] focus:outline-none focus:border-[#14532d]"
                      />
                      <button
                        type="submit"
                        disabled={newsletterStatus === 'submitting'}
                        className="px-6 py-2.5 text-sm font-medium bg-[#14532d] text-white hover:bg-[#0f3f22] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                      >
                        {newsletterStatus === 'submitting'
                          ? 'Subscribing…'
                          : 'Subscribe'}
                      </button>
                    </form>

                    {newsletterMessage && (
                      <p
                        className={`mt-3 text-sm ${
                          newsletterStatus === 'success'
                            ? 'text-[#14532d] dark:text-[#86efac]'
                            : 'text-[#991b1b] dark:text-[#fca5a5]'
                        }`}
                      >
                        {newsletterMessage}
                      </p>
                    )}
                  </div>
                </div>
              </section>
            </>
          )}
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="border-t border-[#e5dfd5] dark:border-[#2c2925] bg-[#fbf9f5] dark:bg-[#141311]">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#78716c] dark:text-[#9c958b]">
            <p className="font-serif text-[16px] text-[#1c1917] dark:text-[#f5f2ec]">
              Sukhi Journal
              <span className="font-sans text-[12px] text-[#78716c] dark:text-[#9c958b] ml-3">
                © {new Date().getFullYear()} All rights reserved.
              </span>
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={handleOpenNewComposer}
                className="hover:text-[#1c1917] dark:hover:text-[#f5f2ec] transition-colors cursor-pointer"
              >
                Write a Post
              </button>
              <button
                type="button"
                onClick={() => setRulesGuideOpen(true)}
                className="hover:text-[#1c1917] dark:hover:text-[#f5f2ec] transition-colors cursor-pointer"
              >
                Firestore Rules
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('top')}
                className="hover:text-[#1c1917] dark:hover:text-[#f5f2ec] transition-colors cursor-pointer"
              >
                Back to Top
              </button>
            </div>
          </div>
        </footer>

        {/* Modals */}
        <PostComposerModal
          open={composerOpen}
          editingPost={editingPost}
          onClose={() => {
            setComposerOpen(false);
            setEditingPost(null);
          }}
          onSave={handleSavePost}
        />

        <FirestoreGuideModal
          open={rulesGuideOpen}
          onClose={() => setRulesGuideOpen(false)}
          onRetry={loadPosts}
        />

        {/* Subtle Toast Notification */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 bg-[#1c1917] dark:bg-[#f5f2ec] text-[#fbf9f5] dark:text-[#1c1917] px-4 py-2.5 text-sm shadow-lg"
          >
            {toast}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
