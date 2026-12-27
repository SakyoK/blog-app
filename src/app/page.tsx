"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faArrowRight,
  faPenNib,
} from "@fortawesome/free-solid-svg-icons";

type PostItem = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  categories: {
    category: { id: string; name: string };
  }[];
};

const Page: React.FC = () => {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setIsLoading(true);
        const res = await fetch("/api/posts", { cache: "no-store" });
        if (!res.ok) throw new Error("記事の取得に失敗しました。");
        const data: PostItem[] = await res.json();
        setPosts(data);
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "予期せぬエラーが発生しました。",
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
  };

  // <br/> タグなどを取り除いて本文プレビューをすっきり表示
  const stripHtml = (html: string) => html.replace(/<[^>]*>/g, " ");

  return (
    <main className="pb-12">
      {/* ヒーローエリア（簡易） */}
      <section className="mb-6 rounded-xl bg-gradient-to-r from-slate-800 to-indigo-700 p-6 text-white shadow-sm">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-200">
          
          
        </div>
        <h1 className="mb-2 text-2xl font-bold sm:text-3xl">My Blog App</h1>
        <p className="text-sm text-slate-200">
          
        </p>
      </section>

      {/* 記事一覧 */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">
          最新の投稿
          <span className="ml-2 text-sm font-normal text-slate-500">
            （{posts.length}件）
          </span>
        </h2>
        <Link
          href="/admin/posts"
          className="text-sm font-semibold text-indigo-600 hover:underline"
        >
          記事管理へ →
        </Link>
      </div>

      {isLoading ? (
        <div className="py-10 text-center text-slate-500">
          <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
          読み込み中...
        </div>
      ) : errorMsg ? (
        <div className="rounded-md bg-rose-50 p-4 text-sm text-rose-600">
          {errorMsg}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-md border border-dashed border-slate-300 p-8 text-center text-slate-500">
          まだ記事が投稿されていません。
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <article
              key={post.id}
              className="group rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <time className="text-xs font-medium text-slate-500">
                  {formatDate(post.createdAt)}
                </time>
                <div className="flex flex-wrap gap-1.5">
                  {post.categories.length === 0 ? (
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                      未分類
                    </span>
                  ) : (
                    post.categories.map((c) => (
                      <span
                        key={c.category.id}
                        className="rounded bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700"
                      >
                        {c.category.name}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <h3 className="mb-2 text-lg font-bold text-slate-800 transition-colors group-hover:text-indigo-700">
                {post.title}
              </h3>

              <p className="mb-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
                {stripHtml(post.content)}
              </p>

              <Link
                href={`/admin/posts/${post.id}`}
                className="inline-flex items-center text-sm font-semibold text-indigo-600 hover:text-indigo-800"
              >
                この記事を編集する
                <FontAwesomeIcon
                  icon={faArrowRight}
                  className="ml-1.5 transition-transform group-hover:translate-x-1"
                />
              </Link>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};

export default Page;