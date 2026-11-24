export const PORTAL_KEY = 'training_app';
export const EMPLOYEE_HOME_URL = 'https://employee.countrylion.co.uk';
export const EMPLOYEE_LOGIN_URL = 'https://employee.countrylion.co.uk/login';

export function getRole(user) {
  return user?.portalsAccess?.[PORTAL_KEY] || '';
}

export function canTrain(role) {
  return ['manager', 'trainer', 'admin'].includes(role);
}

export function canAdmin(role) {
  return role === 'admin';
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatStatus(status) {
  if (status === 'expiring_soon') return 'Expiring soon';
  if (status === 'completed') return 'Valid';
  if (status === 'expired') return 'Expired';
  if (status === 'assigned') return 'Required';
  if (status === 'failed') return 'Failed';
  return status || '—';
}

export function statusTone(status) {
  if (status === 'completed' || status === 'valid') return 'is-valid';
  if (status === 'expiring_soon' || status === 'expiring' || status === 'medium') return 'is-soon';
  if (status === 'expired' || status === 'failed' || status === 'high') return 'is-expired';
  if (status === 'assigned' || status === 'required' || status === 'low') return 'is-required';
  return '';
}
