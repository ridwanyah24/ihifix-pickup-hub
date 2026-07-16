import Link from "next/link";

export function PublicHeader() {
  return (
    <header className="border-b border-orange-100 bg-white">
      <div className="mx-auto flex max-w-2xl items-center px-4 py-4">
        <Link href="/" className="flex flex-col">
          <span className="text-lg font-bold text-orange-600">IHIFIX</span>
          <span className="text-sm text-gray-600">Summer Bootcamp Pickup</span>
        </Link>
      </div>
    </header>
  );
}
