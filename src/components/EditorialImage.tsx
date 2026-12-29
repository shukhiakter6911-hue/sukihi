import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackTitle?: string;
}

export function EditorialImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  fallbackTitle,
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#f3efe8] via-[#eae3d7] to-[#dfd6c6] dark:from-[#23211e] dark:via-[#1c1a17] dark:to-[#171513] text-[#57534e] dark:text-[#a8a29e] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="w-7 h-7 stroke-[1.25] mb-3 opacity-60" />
        {fallbackTitle && (
          <p className="font-serif text-base leading-snug max-w-xs line-clamp-2 opacity-80">
            {fallbackTitle}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#ede7dc] dark:bg-[#23211e] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover transition-transform duration-500 ease-out ${imgClassName}`}
      />
    </div>
  );
}
