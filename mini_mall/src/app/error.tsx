"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center py-32 text-center">
      <h2 className="text-xl font-bold">出错了</h2>
      <p className="mt-2 text-gray-500">{error.message || "页面加载失败"}</p>
      <button
        onClick={reset}
        className="mt-4 rounded bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
      >
        重试
      </button>
    </div>
  );
}
