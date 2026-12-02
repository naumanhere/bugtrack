type ModulePlaceholderProps = {
  title: string;
  description?: string;
};

export function ModulePlaceholder({
  title,
  description = "This area is scaffolded for a future module.",
}: ModulePlaceholderProps) {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-3 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="text-muted-foreground">{description}</p>
    </main>
  );
}
