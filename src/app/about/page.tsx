"use client";

import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faArrowLeft } from "@fortawesome/free-solid-svg-icons";

const Page: React.FC = () => {
  return (
    <main className="pb-12">
      <h1 className="mb-6 text-2xl font-bold text-slate-800">About</h1>

      <div className="rounded-lg border border-slate-200 bg-white p-6 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-28 w-28 items-center justify-center rounded-full border-4 border-indigo-100 bg-indigo-50 text-indigo-600">
          <FontAwesomeIcon icon={faUser} className="text-5xl" />
        </div>

        <h2 className="mb-2 text-xl font-bold text-slate-800">My Blog App</h2>
        <p className="mx-auto mb-6 max-w-md text-sm leading-relaxed text-slate-600">
          Next.js（App Router）・TypeScript・Prisma・SQLite
          を使って作成したブログ管理アプリです。記事やカテゴリの作成・編集・削除・検索ができます。
        </p>

        <Link
          href="/admin/posts"
          className="inline-flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="mr-1.5" />
          記事管理へ戻る
        </Link>
      </div>
    </main>
  );
};

export default Page;