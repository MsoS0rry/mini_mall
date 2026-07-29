export default function Loading() {
  return (
    <div className="flex items-center justify-center py-32">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
      <span className="ml-3 text-gray-400">加载中...</span>
    </div>
  );
}
