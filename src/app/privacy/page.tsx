import type { Metadata } from 'next';
import { LegalBackLink } from '@/components/layout/LegalBackLink';
import { PRIVACY_SECTIONS, PRIVACY_VERSION } from '@/lib/legal';

export const metadata: Metadata = {
  title: 'Privacy policy | BaliWild',
  description:
    'How BaliWild collects, uses and protects your personal data when you book a Bali adventure.',
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white px-4 py-10">
      <article className="mx-auto max-w-2xl">
        <LegalBackLink />
        <h1 className="mt-4 font-heading text-3xl font-bold text-neutral-900">Privacy policy</h1>
        <p className="mt-2 text-sm text-neutral-500">Version {PRIVACY_VERSION}</p>

        <div className="mt-8 space-y-7">
          {PRIVACY_SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="font-heading text-lg font-bold text-neutral-900">{section.title}</h2>
              <div className="mt-2 space-y-2 text-sm leading-relaxed text-neutral-700">
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-10 space-y-1 text-xs text-neutral-600">
          <p>Last updated: {PRIVACY_VERSION}</p>
          <p>
            This policy is a plain-language summary and should be reviewed by Indonesian counsel
            before launch. It does not limit any rights you have under applicable data-protection
            law.
          </p>
        </div>
      </article>
    </main>
  );
}
