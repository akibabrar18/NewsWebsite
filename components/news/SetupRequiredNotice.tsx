import { Database, KeyRound, Terminal } from 'lucide-react';

export function SetupRequiredNotice() {
  return (
    <div className="mx-auto my-12 max-w-3xl rounded-lg border border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-[#141821]">
      <div className="flex items-center gap-3 text-[var(--tt-accent-text)]">
        <Database className="h-6 w-6" />
        <span className="text-xs font-bold uppercase tracking-widest">
          The Telecast — First-Time Setup
        </span>
      </div>

      <h2 className="bn-headline mt-3 text-2xl font-bold text-neutral-950 dark:text-white">
        Connect Supabase to Launch Your Bilingual Newsroom
      </h2>
      <p className="bn-body mt-2 text-sm text-neutral-600 dark:text-neutral-300">
        Your Next.js newspaper portal is running cleanly, but Supabase environment
        variables are not configured yet. Follow the 3 quick steps below to load
        categories, Bangla &amp; English seed articles, and the Admin CMS.
      </p>

      <div className="mt-6 space-y-4">
        <div className="rounded-md border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900/70">
          <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900 dark:text-white">
            <KeyRound className="h-4 w-4 text-red-600" />
            <span>1. Create .env.local in the project root</span>
          </div>
          <pre className="mt-2 overflow-x-auto rounded bg-neutral-950 p-3 text-xs text-neutral-100">
{`NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-or-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000`}
          </pre>
        </div>

        <div className="rounded-md border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900/70">
          <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900 dark:text-white">
            <Terminal className="h-4 w-4 text-red-600" />
            <span>2. Run SQL Schema &amp; Seed Files in Supabase SQL Editor</span>
          </div>
          <p className="mt-1.5 text-xs text-neutral-600 dark:text-neutral-400">
            Execute <code>supabase/schema.sql</code> first, then{' '}
            <code>supabase/seed.sql</code> to populate 10 bilingual categories and
            16 realistic Bangla &amp; English sample articles.
          </p>
        </div>

        <div className="rounded-md border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900/70">
          <p className="text-sm font-semibold text-neutral-900 dark:text-white">
            3. Restart the dev server and promote your Admin account
          </p>
          <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
            Create a user in Supabase Auth, run the promotion SQL comment in{' '}
            <code>supabase/schema.sql</code>, and sign in at{' '}
            <code>/admin/login</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
