import { useEffect, useState } from 'react';
import api from '../../services/api';
export default function useProfile() {
  const [profile, setProfile] = useState(undefined);
  const reload = () => api.get('/providers/me').then((r) => setProfile(r.data.profile || null));
  useEffect(() => { reload(); }, []);
  return { profile, reload };
}
