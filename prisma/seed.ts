import { prisma } from "../src/lib/prisma";

const main = async () => {
  await prisma.postCategory?.deleteMany();
  await prisma.post?.deleteMany();
  await prisma.category?.deleteMany();

  const c1 = await prisma.category.create({ data: { name: "プログラミング" } });
  const c2 = await prisma.category.create({ data: { name: "TypeScript" } });
  const c3 = await prisma.category.create({ data: { name: "Next.js" } });
  const c4 = await prisma.category.create({ data: { name: "UI/UX" } });

  await prisma.post.create({
    data: {
      title: "Next.js App Router 入門",
      content: "App Router の基本構造とルーティングについてまとめました。<br/>動的セグメント [id] がとても便利です。",
      coverImageURL: "https://w1980.blob.core.windows.net/pg3/cover-img-red.jpg",
      categories: { create: [{ categoryId: c1.id }, { categoryId: c3.id }] },
    },
  });

  await prisma.post.create({
    data: {
      title: "TypeScript の型推論を活用する",
      content: "Prisma の select と型推論を組み合わせることで、安全にデータを扱えます。",
      coverImageURL: "https://w1980.blob.core.windows.net/pg3/cover-img-green.jpg",
      categories: { create: [{ categoryId: c1.id }, { categoryId: c2.id }] },
    },
  });

  await prisma.post.create({
    data: {
      title: "Tailwind CSS でレスポンシブ管理画面",
      content: "PC とスマホ（430x932）の両方で使いやすい管理画面のレイアウト設計です。",
      coverImageURL: "https://w1980.blob.core.windows.net/pg3/cover-img-blue.jpg",
      categories: { create: [{ categoryId: c3.id }, { categoryId: c4.id }] },
    },
  });

  await prisma.post.create({
    data: {
      title: "カテゴリ未設定のメモ記事",
      content: "検索やカテゴリ絞り込みの動作確認用の記事です。",
      coverImageURL: "https://w1980.blob.core.windows.net/pg3/cover-img-yellow.jpg",
    },
  });

  console.log("シードデータの投入が完了しました。");
};

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });