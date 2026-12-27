"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faPlus,
  faPenToSquare,
  faTrash,
  faMagnifyingGlass,
  faFileLines,
} from "@fortawesome/free-solid-svg-icons";
import ConfirmModal from "@/app/_components/ConfirmModal";

type CategoryRef = {
  category: { id: string; name: string };
};

type PostItem = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  categories: CategoryRef[];
};

type CategoryOption = {
  id: string;
  name: string;
};

const Page: React.FC = () => {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [target, setTarget] = useState<PostItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [postsRes, catsRes] = await Promise.all([
        fetch("/api/posts", { cache: "no-store" }),
        fetch("/api/categories", { cache: "no-store" }),
      ]);
      if (!postsRes.ok || !catsRes.ok) {
        throw new Error("データの取得に失敗しました。");
      }
      setPosts(await postsRes.json());
      setCategories(await catsRes.json());
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "予期せぬエラーが発生しました。",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesTitle = post.title
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase());
      const matchesCategory =
        selectedCategoryId === "all" ||
        (selectedCategoryId === "none"
          ? post.categories.length === 0
          : post.categories.some(
              (c) => c.category.id === selectedCategoryId,
            ));
      return matchesTitle && matchesCategory;
    });
  }, [posts, searchQuery, selectedCategoryId]);

  const handleDelete = async () => {
    if (!target) return;
    try {
      setIsDeleting(true);
      const res = await fetch(`/api/admin/posts/${target.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("記事の削除に失敗しました。");
      setTarget(null);
      await fetchData();
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : "削除中にエラーが発生しました。",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
  };

  return (
    <main className="pb-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="flex items-center text-2xl font-bold text-slate-800">
          <FontAwesomeIcon
            icon={faFileLines}
            className="mr-2 text-indigo-600"
          />
          投稿記事の管理
          <span className="ml-2 rounded-full bg-slate-200 px-2.5 py-0.5 text-sm font-semibold text-slate-700">
            {filteredPosts.length} / {posts.length}件
          </span>
        </h1>
        <Link
          href="/admin/posts/new"
          className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-bold text-white hover:bg-indigo-700"
        >
          <FontAwesomeIcon icon={faPlus} className="mr-1.5" />
          新規投稿
        </Link>
      </div>

      {/* 検索・カテゴリ絞り込みエリア */}
      <div className="mb-4 flex flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:flex-row">
        <div className="relative flex-1">
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="absolute top-1/2 left-3 -translate-y-1/2 text-sm text-slate-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="タイトルで検索..."
            className="w-full rounded-md border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <select
          value={selectedCategoryId}
          onChange={(e) => setSelectedCategoryId(e.target.value)}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none sm:w-48"
        >
          <option value="all">すべてのカテゴリ</option>
          <option value="none">カテゴリ未設定</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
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
      ) : filteredPosts.length === 0 ? (
        <div className="rounded-md border border-dashed border-slate-300 p-8 text-center text-slate-500">
          条件に一致する記事がありません。
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPosts.map((post) => (
            <div
              key={post.id}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">
                  投稿日: {formatDate(post.createdAt)}
                </span>
                <div className="flex flex-wrap gap-1">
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

              <div className="mb-3 text-lg font-bold text-slate-800">
                {post.title}
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/posts/${post.id}`}
                  className="inline-flex flex-1 items-center justify-center rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:flex-none"
                >
                  <FontAwesomeIcon icon={faPenToSquare} className="mr-1.5" />
                  編集
                </Link>
                <button
                  type="button"
                  onClick={() => setTarget(post)}
                  className="inline-flex flex-1 items-center justify-center rounded-md bg-rose-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-rose-700 sm:flex-none"
                >
                  <FontAwesomeIcon icon={faTrash} className="mr-1.5" />
                  削除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={target !== null}
        title="投稿記事の削除"
        message={
          target
            ? `「${target.title}」を完全に削除しますか？この操作は取り消せません。`
            : ""
        }
        isProcessing={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setTarget(null)}
      />
    </main>
  );
};

export default Page;