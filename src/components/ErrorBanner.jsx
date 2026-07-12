/** Consistent error display; message comes normalized from the interceptor. */
export default function ErrorBanner({ message }) {
  if (!message) return null;
  return <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{message}</p>;
}
