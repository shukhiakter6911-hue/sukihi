import { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { firebaseConfig } from '../lib/firebase';
import { RECOMMENDED_FIRESTORE_RULES } from '../types/blog';

interface FirestoreGuideModalProps {
  open: boolean;
  onClose: () => void;
  onRetry: () => void;
}

export function FirestoreGuideModal({
  open,
  onClose,
  onRetry,
}: FirestoreGuideModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(RECOMMENDED_FIRESTORE_RULES);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-guide-title"
    >
      <div className="w-full max-w-2xl bg-[#fbf9f5] dark:bg-[#181614] border border-[#d6cebe] dark:border-[#3b3630] p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-xs uppercase tracking-[0.12em] text-[#14532d] dark:text-[#86efac] font-medium mb-1">
              Firebase Console Setup
            </p>
            <h2
              id="rules-guide-title"
              className="font-serif text-2xl font-medium text-[#1c1917] dark:text-[#f5f2ec]"
            >
              Firestore Security Rules for {firebaseConfig.projectId}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rules guide"
            className="w-9 h-9 inline-flex items-center justify-center text-[#57534e] dark:text-[#b5afa5] hover:text-[#1c1917] dark:hover:text-[#f5f2ec] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-[#57534e] dark:text-[#b5afa5] mb-5">
          If Firestore returns a permission error, open your Firebase Console →{' '}
          <strong className="text-[#1c1917] dark:text-[#f5f2ec]">
            Firestore Database → Rules
          </strong>
          , paste the starter rules below, and click Publish. Before sharing
          publicly, restrict write/delete permissions to authenticated admin
          users.
        </p>

        <div className="relative bg-[#1c1917] text-[#f5f2ec] p-4 sm:p-5 text-xs font-mono overflow-x-auto mb-6">
          <button
            type="button"
            onClick={handleCopy}
            className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-sans font-medium bg-[#2e2a26] hover:bg-[#3f3a34] text-[#f5f2ec] cursor-pointer transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#86efac]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
          <pre className="leading-relaxed pr-16">{RECOMMENDED_FIRESTORE_RULES}</pre>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-[#57534e] dark:text-[#b5afa5] hover:text-[#1c1917] dark:hover:text-[#f5f2ec] cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onRetry();
            }}
            className="px-5 py-2 text-sm font-medium bg-[#14532d] text-white hover:bg-[#0f3f22] transition-colors cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      </div>
    </div>
  );
}
