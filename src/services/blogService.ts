import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  increment,
  serverTimestamp,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  BlogCategory,
  BlogComment,
  BlogPost,
  BlogPostInput,
  FIELD_LIMITS,
  STARTER_POSTS,
  estimateReadTime,
  isValidImageUrl,
} from '../types/blog';

const POSTS_COLLECTION = 'posts';
const NEWSLETTER_COLLECTION = 'newsletter';

function toDate(value: unknown): Date {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}

function mapDocToPost(id: string, data: Record<string, unknown>): BlogPost {
  const content = typeof data.content === 'string' ? data.content : '';
  return {
    id,
    title: typeof data.title === 'string' ? data.title : 'Untitled',
    subtitle: typeof data.subtitle === 'string' ? data.subtitle : '',
    category: (typeof data.category === 'string' ? data.category : 'Stories') as BlogCategory,
    author: typeof data.author === 'string' ? data.author : 'Guest Writer',
    content,
    coverImage: typeof data.coverImage === 'string' ? data.coverImage : '',
    readTime: typeof data.readTime === 'number' ? data.readTime : estimateReadTime(content),
    likes: typeof data.likes === 'number' ? data.likes : 0,
    views: typeof data.views === 'number' ? data.views : 0,
    featured: Boolean(data.featured),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt ?? data.createdAt),
  };
}

export async function fetchPosts(): Promise<BlogPost[]> {
  try {
    const q = query(
      collection(db, POSTS_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) =>
      mapDocToPost(d.id, d.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, POSTS_COLLECTION);
  }
}

export async function createPost(input: BlogPostInput): Promise<BlogPost> {
  const title = input.title.trim().slice(0, FIELD_LIMITS.titleMax);
  const subtitle = input.subtitle.trim().slice(0, FIELD_LIMITS.subtitleMax);
  const author = input.author.trim().slice(0, FIELD_LIMITS.authorMax) || 'Anonymous';
  const content = input.content.trim().slice(0, FIELD_LIMITS.contentMax);
  const coverImage = isValidImageUrl(input.coverImage)
    ? input.coverImage.trim().slice(0, FIELD_LIMITS.coverImageMax)
    : '';
  const readTime = estimateReadTime(content);

  try {
    const docRef = await addDoc(collection(db, POSTS_COLLECTION), {
      title,
      subtitle,
      category: input.category,
      author,
      content,
      coverImage,
      readTime,
      likes: 0,
      views: 0,
      featured: input.featured,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const now = new Date();
    return {
      id: docRef.id,
      title,
      subtitle,
      category: input.category,
      author,
      content,
      coverImage,
      readTime,
      likes: 0,
      views: 0,
      featured: input.featured,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, POSTS_COLLECTION);
  }
}

export async function updatePost(id: string, input: BlogPostInput): Promise<void> {
  const path = `${POSTS_COLLECTION}/${id}`;
  const title = input.title.trim().slice(0, FIELD_LIMITS.titleMax);
  const subtitle = input.subtitle.trim().slice(0, FIELD_LIMITS.subtitleMax);
  const author = input.author.trim().slice(0, FIELD_LIMITS.authorMax) || 'Anonymous';
  const content = input.content.trim().slice(0, FIELD_LIMITS.contentMax);
  const coverImage = isValidImageUrl(input.coverImage)
    ? input.coverImage.trim().slice(0, FIELD_LIMITS.coverImageMax)
    : '';

  try {
    await updateDoc(doc(db, POSTS_COLLECTION, id), {
      title,
      subtitle,
      category: input.category,
      author,
      content,
      coverImage,
      readTime: estimateReadTime(content),
      featured: input.featured,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePost(id: string): Promise<void> {
  const path = `${POSTS_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, POSTS_COLLECTION, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function incrementPostLikes(id: string): Promise<void> {
  const path = `${POSTS_COLLECTION}/${id}`;
  try {
    await updateDoc(doc(db, POSTS_COLLECTION, id), {
      likes: increment(1),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function incrementPostViews(id: string): Promise<void> {
  const path = `${POSTS_COLLECTION}/${id}`;
  try {
    await updateDoc(doc(db, POSTS_COLLECTION, id), {
      views: increment(1),
    });
  } catch {
    // Non-critical telemetry update; ignore silently if blocked
  }
}

export async function fetchComments(postId: string): Promise<BlogComment[]> {
  const path = `${POSTS_COLLECTION}/${postId}/comments`;
  try {
    const q = query(
      collection(db, POSTS_COLLECTION, postId, 'comments'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        author: typeof data.author === 'string' ? data.author : 'Reader',
        text: typeof data.text === 'string' ? data.text : '',
        createdAt: toDate(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addComment(
  postId: string,
  author: string,
  text: string
): Promise<BlogComment> {
  const path = `${POSTS_COLLECTION}/${postId}/comments`;
  const cleanAuthor = author.trim().slice(0, FIELD_LIMITS.commentAuthorMax) || 'Reader';
  const cleanText = text.trim().slice(0, FIELD_LIMITS.commentTextMax);
  try {
    const ref = await addDoc(collection(db, POSTS_COLLECTION, postId, 'comments'), {
      author: cleanAuthor,
      text: cleanText,
      createdAt: serverTimestamp(),
    });
    return {
      id: ref.id,
      author: cleanAuthor,
      text: cleanText,
      createdAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function subscribeNewsletter(email: string): Promise<void> {
  const cleanEmail = email.trim().toLowerCase().slice(0, FIELD_LIMITS.emailMax);
  try {
    await addDoc(collection(db, NEWSLETTER_COLLECTION), {
      email: cleanEmail,
      subscribedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, NEWSLETTER_COLLECTION);
  }
}

export async function seedStarterPosts(): Promise<BlogPost[]> {
  try {
    const batch = writeBatch(db);
    const now = Date.now();
    const created: BlogPost[] = [];

    STARTER_POSTS.forEach((post, index) => {
      const ref = doc(collection(db, POSTS_COLLECTION));
      const ts = new Date(now - index * 86400000 * 2);
      const readTime = estimateReadTime(post.content);
      const likes = [24, 19, 14, 11, 8][index] ?? 5;
      const views = [184, 142, 98, 76, 61][index] ?? 30;

      batch.set(ref, {
        ...post,
        readTime,
        likes,
        views,
        createdAt: Timestamp.fromDate(ts),
        updatedAt: Timestamp.fromDate(ts),
      });

      created.push({
        id: ref.id,
        ...post,
        readTime,
        likes,
        views,
        createdAt: ts,
        updatedAt: ts,
      });
    });

    await batch.commit();
    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, POSTS_COLLECTION);
  }
}
