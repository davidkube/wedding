"use client";

import { useEffect, useState } from "react";
import { faq } from "@/content/faq";

const gift = faq.gift;

function CopyIcon({ copied }: { copied: boolean }) {
  return (
    <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
      {copied ? (
        <path d="M3 8l3 3 7-7" />
      ) : (
        <>
          <rect x="5.5" y="5.5" width="8" height="8" />
          <path d="M10.5 5.5v-3h-8v8h3" />
        </>
      )}
    </svg>
  );
}

export function HoneymoonFund() {
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(null), 1600);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  async function copy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Preserve copying on browsers that block the Clipboard API.
      const field = document.createElement("textarea");
      field.value = value;
      field.readOnly = true;
      field.style.cssText = "position: fixed; opacity: 0";
      const previousFocus = document.activeElement;
      document.body.appendChild(field);
      field.select();
      try {
        if (!document.execCommand("copy")) return;
      } catch {
        return;
      } finally {
        field.remove();
        if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
      }
    }
    setCopied(label);
  }

  return (
    <section
      id="honeymoon-fund"
      aria-labelledby="honeymoon-fund-title"
      className="mt-[clamp(20px,3vw,36px)] grid scroll-mt-20 gap-[clamp(20px,4vw,56px)] border border-rose bg-blush p-[clamp(16px,4vw,48px)] text-ink md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
    >
      <div>
        <h3 id="honeymoon-fund-title" className="display text-[clamp(36px,5vw,64px)] text-wine">
          {gift.title}
        </h3>
        <p className="mt-4 max-w-[38ch] font-serif text-[clamp(17px,2vw,23px)] leading-snug">{gift.intro}</p>
      </div>

      <div className="min-w-0 border border-wine/20 bg-oat px-2 py-[clamp(14px,2vw,24px)] sm:px-[clamp(12px,2vw,24px)]">
        <h4 className="mono-caps px-1 text-wine sm:px-0">{gift.bankingTitle}</h4>
        <dl className="mt-2">
          {gift.details.map(({ label, value }) => (
            <div key={label} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-1 border-t border-dotted border-wine/30 sm:gap-x-2">
              <dt className="pl-1 text-[13px] text-ink-soft sm:pl-0">{label}</dt>
              <dd className="flex min-w-0 items-center justify-end text-right sm:gap-1">
                <span className="min-w-0 font-mono text-[13px] font-medium [overflow-wrap:anywhere]">{value}</span>
                <button
                  type="button"
                  onClick={() => copy(label, value)}
                  aria-label={`${gift.copy} ${label}`}
                  className="grid h-11 w-9 shrink-0 cursor-pointer place-items-center text-wine hover:bg-blush focus-visible:outline-2 focus-visible:outline-wine sm:size-11"
                >
                  <CopyIcon copied={copied === label} />
                </button>
              </dd>
            </div>
          ))}
        </dl>
        <span role="status" className="sr-only">{copied ? `${copied}. ${gift.copied}` : ""}</span>
        <p className="mt-2 border-t border-dotted border-wine/30 px-1 pt-3 font-serif text-[14px] italic text-ink-soft sm:px-0">{gift.referenceNote}</p>
      </div>
    </section>
  );
}
