export function Loading({ text }: { readonly text: string }) {
  return (
    <p className="loading" role="status">
      {text}
    </p>
  );
}
