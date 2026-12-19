type PageProps = {
  title: string;
  meta?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
};

export function Page({ title, meta, action, children }: PageProps) {
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-6 pt-6 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <h1 className="text-2xl font-medium tracking-tight">{title}</h1>
          {meta && <span className="text-sm text-default-400">{meta}</span>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}
