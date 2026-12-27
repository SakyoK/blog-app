"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faArrowLeft,
  faFloppyDisk,
  faTrash,
  faCircleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import ConfirmModal from "@/app/_components/ConfirmModal";

type CategoryOption = {
  id: string;
  name: string;
};

type PostDetail = {
  id: string;
  title: string;
  content: string;
  coverImageURL: string;
  categories: { category: { id: string; name: string } }[];
};

const Page: React.FC = () => {
  const { id } = useParams() as { id: string };
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [coverImageURL, setCoverImageURL] = useState("");
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [allCategories, setAllCategories] = useState<CategoryOption[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [notFoundError, setNotFoundError] = useState(false);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setIsLoading(true);
        const [postRes, catsRes] = await Promise.all([
          fetch(`/api/posts/${id}`, { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
        ]);
        if (postRes.status === 404) {
          setNotFoundError(true);
          return;
        }
        if (!postRes.ok || !catsRes.ok) {
          throw new Error("データの取得に失敗しました。");
        }
        const post: PostDetail = await postRes.json();
        const cats: CategoryOption[] = await catsRes.json();

        setTitle(post.title);
        setContent(post.content);
        setCoverImageURL(post.coverImageURL);
        setSelectedCategoryIds(post.categories.map((c) => c.category.id));
        setAllCategories(cats);
      } catch (err) {
        console.error(err);
        setNotFoundError(true);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitialData();
  }, [id]);

  // 簡易バリデーション
  const titleError =
    title.trim().length === 0
      ? "タイトルを入力してください。"
      : title.trim().length > 64
        ? "タイトルは64文字以内で入力してください。"
        : "";
  const contentError =
    content.trim().length === 0 ? "本文を入力してください。" : "";
  const urlError =
    coverImageURL.trim().length === 0
      ? "カバー画像URLを入力してください。"
      : !/^https?:\/\/.+/.test(coverImageURL.trim())
        ? "http:// または https:// で始まるURLを入力してください。"
        : "";
  const hasError = Boolean(titleError || contentError || urlError);

  const toggleCategory = (catId: string) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(catId) ? prev.filter((v) => v !== catId) : [...prev, catId],
    );
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hasError) return;
    try {
      setIsSubmitting(true);
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          coverImageURL: coverImageURL.trim(),
          categoryIds: selectedCategoryIds,
        }),
      });
      if (!res.ok) throw new Error("更新に失敗しました。");
      router.push("/admin/posts");
      router.refresh();
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : "更新中にエラーが発生しました。",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      setIsSubmitting(true);
      const res = await fetch(`/api/admin/posts/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("削除に失敗しました。");
      router.push("/admin/posts");
      router.refresh();
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : "削除中にエラーが発生しました。",
      );
      setIsSubmitting(false);
      setIsDeleteModalOpen(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-10 text-center text-slate-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
        読み込み中...
      </div>
    );
  }

  if (notFoundError) {
    return (
      <main className="py-10 text-center">
        <p className="mb-4 text-slate-600">
          指定されたIDの投稿記事が見つかりませんでした。
        </p>
        <Link
          href="/admin/posts"
          className="text-sm font-semibold text-indigo-600 underline"
        >
          投稿一覧へ戻る
        </Link>
      </main>
    );
  }

  return (
    <main className="pb-10">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">投稿記事の編集</h1>
        <Link
          href="/admin/posts"
          className="inline-flex items-center text-sm font-semibold text-slate-600 hover:text-indigo-600"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="mr-1.5" />
          一覧へ戻る
        </Link>
      </div>

      <form
        onSubmit={handleUpdate}
        className="space-y-5 rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
      >
        {/* タイトル */}
        <div>
          <label
            htmlFor="title"
            className="mb-1 block text-sm font-bold text-slate-700"
          >
            タイトル
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {titleError && (
            <p className="mt-1 flex items-center text-xs font-bold text-rose-500">
              <FontAwesomeIcon icon={faCircleExclamation} className="mr-1" />
              {titleError}
            </p>
          )}
        </div>

        {/* 本文 */}
        <div>
          <label
            htmlFor="content"
            className="mb-1 block text-sm font-bold text-slate-700"
          >
            本文
          </label>
          <textarea
            id="content"
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {contentError && (
            <p className="mt-1 flex items-center text-xs font-bold text-rose-500">
              <FontAwesomeIcon icon={faCircleExclamation} className="mr-1" />
              {contentError}
            </p>
          )}
        </div>

        {/* カバー画像URL + リアルタイムプレビュー */}
        <div>
          <label
            htmlFor="coverImageURL"
            className="mb-1 block text-sm font-bold text-slate-700"
          >
            カバー画像 URL
          </label>
          <input
            id="coverImageURL"
            type="url"
            value={coverImageURL}
            onChange={(e) => setCoverImageURL(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {urlError && (
            <p className="mt-1 flex items-center text-xs font-bold text-rose-500">
              <FontAwesomeIcon icon={faCircleExclamation} className="mr-1" />
              {urlError}
            </p>
          )}
          {!urlError && coverImageURL && (
            <div className="mt-2">
              <p className="mb-1 text-xs font-semibold text-slate-500">
                プレビュー
              </p>
              <img
                src={coverImageURL}
                alt="カバー画像プレビュー"
                className="h-44 w-full rounded-md border border-slate-200 object-cover"
              />
            </div>
          )}
        </div>

        {/* カテゴリ複数選択 */}
        <div>
          <span className="mb-2 block text-sm font-bold text-slate-700">
            カテゴリ（複数選択可）
          </span>
          <div className="flex flex-wrap gap-2">
            {allCategories.map((cat) => {
              const checked = selectedCategoryIds.includes(cat.id);
              return (
                <label
                  key={cat.id}
                  className={`inline-flex cursor-pointer items-center rounded-md border px-3 py-1.5 text-sm font-medium ${
                    checked
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCategory(cat.id)}
                    className="mr-2"
                  />
                  {cat.name}
                </label>
              );
            })}
          </div>
        </div>

        {/* 操作ボタン */}
        <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-between">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => setIsDeleteModalOpen(true)}
            className="inline-flex items-center justify-center rounded-md bg-rose-600 px-4 py-2 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-50"
          >
            <FontAwesomeIcon icon={faTrash} className="mr-1.5" />
            この記事を削除
          </button>
          <button
            type="submit"
            disabled={isSubmitting || hasError}
            className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FontAwesomeIcon icon={faFloppyDisk} className="mr-1.5" />
            {isSubmitting ? "更新中..." : "変更を保存"}
          </button>
        </div>
      </form>

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="投稿記事の削除"
        message={`「${title}」を完全に削除しますか？この操作は取り消せません。`}
        isProcessing={isSubmitting}
        onConfirm={handleDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </main>
  );
};

export default Page;