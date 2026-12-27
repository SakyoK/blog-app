"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faPlus,
  faPenToSquare,
  faTrash,
  faTags,
} from "@fortawesome/free-solid-svg-icons";
import ConfirmModal from "@/app/_components/ConfirmModal";

type CategoryWithCount = {
  id: string;
  name: string;
  createdAt: string;
  _count?: { posts: number };
};

const Page: React.FC = () => {
  const [categories, setCategories] = useState<CategoryWithCount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [target, setTarget] = useState<CategoryWithCount | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/categories", { cache: "no-store" });
      if (!res.ok) throw new Error("カテゴリの取得に失敗しました。");
      const data: CategoryWithCount[] = await res.json();
      setCategories(data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "予期せぬエラーが発生しました。",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDelete = async () => {
    if (!target) return;
    try {
      setIsDeleting(true);
      const res = await fetch(`/api/admin/categories/${target.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("削除に失敗しました。");
      setTarget(null);
      await fetchCategories();
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : "削除中にエラーが発生しました。",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <main className="pb-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="flex items-center text-2xl font-bold text-slate-800">
          <FontAwesomeIcon icon={faTags} className="mr-2 text-indigo-600" />
          カテゴリの管理
          <span className="ml-2 rounded-full bg-slate-200 px-2.5 py-0.5 text-sm font-semibold text-slate-700">
            {categories.length}件
          </span>
        </h1>
        <Link
          href="/admin/categories/new"
          className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-bold text-white hover:bg-indigo-700"
        >
          <FontAwesomeIcon icon={faPlus} className="mr-1.5" />
          新規作成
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
      ) : categories.length === 0 ? (
        <div className="rounded-md border border-dashed border-slate-300 p-8 text-center text-slate-500">
          カテゴリがまだ登録されていません。
        </div>
      ) : (
        <div className="space-y-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <span className="text-base font-bold text-slate-800">
                  {cat.name}
                </span>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  記事 {cat._count?.posts ?? 0}件
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/categories/${cat.id}`}
                  className="inline-flex flex-1 items-center justify-center rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:flex-none"
                >
                  <FontAwesomeIcon icon={faPenToSquare} className="mr-1.5" />
                  編集
                </Link>
                <button
                  type="button"
                  onClick={() => setTarget(cat)}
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
        title="カテゴリの削除"
        message={
          target
            ? `「${target.name}」を削除しますか？（紐づく記事 ${target._count?.posts ?? 0}件からこのカテゴリが解除されます）`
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