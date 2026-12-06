export const formatCurrency = (n) => `Rs ${Number(n || 0).toLocaleString('en-PK')}`;
export const formatDate = (d) => (d ? new Date(d).toLocaleString('en-PK', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');
export const homeFor = (role) => ({ customer: '/', provider: '/provider', admin: '/admin' }[role] || '/login');
export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Something went wrong';
export const STATUS_FLOW = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed'];
export const NEXT_STATUS = { Accepted: 'On the way', 'On the way': 'In Progress', 'In Progress': 'Completed' };
