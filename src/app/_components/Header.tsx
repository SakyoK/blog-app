"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPenNib,
  faFileLines,
  faTags,
  faCircleInfo,
} from "@fortawesome/free-solid-svg-icons";

const Header: React.FC = () => {
  const pathname = usePathname();

  const linkClass = (href: string, exact = false) => {
    const isActive = exact ? pathname === href : pathname.startsWith(href);
    return `inline-flex items-center rounded-md px-2.5 py-1 text-sm font-semibold transition-colors ${
      isActive
        ? "bg-indigo-600 text-white"
        : "text-slate-200 hover:bg-slate-700 hover:text-white"
    }`;
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-800 shadow-sm">
      <div className="mx-4 flex max-w-2xl flex-wrap items-center justify-between gap-2 py-2.5 md:mx-auto">
        <Link
          href="/"
          className="inline-flex items-center text-lg font-bold text-white hover:opacity-90"
        >
          <FontAwesomeIcon icon={faPenNib} className="mr-2 text-indigo-400" />
          My Blog App
        </Link>

        <nav className="flex flex-wrap items-center gap-1">
          <Link href="/admin/posts" className={linkClass("/admin/posts")}>
            <FontAwesomeIcon icon={faFileLines} className="mr-1.5" />
            記事管理
          </Link>
          <Link
            href="/admin/categories"
            className={linkClass("/admin/categories")}
          >
            <FontAwesomeIcon icon={faTags} className="mr-1.5" />
            カテゴリ
          </Link>
          <Link href="/about" className={linkClass("/about", true)}>
            <FontAwesomeIcon icon={faCircleInfo} className="mr-1.5" />
            About
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;