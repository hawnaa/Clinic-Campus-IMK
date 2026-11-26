export default function Loading() {
  return (
    <div className="px-4 pt-6 space-y-4">
      <div className="h-8 w-44 bg-slate-200/70 rounded-xl" />
      <div className="h-28 w-full bg-slate-200/70 rounded-2xl" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-28 bg-slate-200/70 rounded-2xl" />
        <div className="h-28 bg-slate-200/70 rounded-2xl" />
      </div>
      <div className="h-32 w-full bg-slate-200/70 rounded-2xl" />
    </div>
  );
}
