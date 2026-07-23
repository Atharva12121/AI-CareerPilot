export default function ProtectedRoute({ isAuthenticated, page, protectedPages, children, fallback }) {
  if (!isAuthenticated && protectedPages.has(page)) {
    return fallback;
  }

  return children;
}
