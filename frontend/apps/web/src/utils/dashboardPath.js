/**
 * Role-aware default destination after login / forbidden redirect.
 * Admin → city dashboard; citizen → their reports.
 */
export function dashboardPath(user) {
  if (!user) return '/login';
  if (user.role === 'admin') return '/home';
  return '/my-issues';
}

export function isAdminRole(userOrRole) {
  const role = typeof userOrRole === 'string' ? userOrRole : userOrRole?.role;
  return role === 'admin';
}
