import { useSelector } from 'react-redux';
export default function useAuth() {
  const { user, token, loading, error } = useSelector((s) => s.auth);
  return { user, token, loading, error, role: user?.role, isAuthed: Boolean(user && token) };
}
