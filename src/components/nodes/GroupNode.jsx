export default function GroupNode({ data }) {
  return (
    <div className="w-full h-full flex items-start justify-start p-3">
      <div className="text-sm font-semibold px-2 py-1 rounded bg-white/80 dark:bg-slate-800/80 shadow-sm">
        {data.label}
      </div>
    </div>
  );
}
