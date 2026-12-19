type SectionProps = {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
};

export function Section({ title, action, children }: SectionProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-sm text-default-500">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
