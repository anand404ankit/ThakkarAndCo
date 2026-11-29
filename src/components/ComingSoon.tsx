export function ComingSoon({ items }: { items: string[] }) {
  return (
    <div className="rounded-lg border border-dashed border-line bg-white p-6">
      <p className="text-sm font-medium text-ink">Coming soon</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}
