import React from 'react';
import { useSelector } from 'react-redux';

/** Renders admin or citizen child based on auth role. */
export default function RoleHome({ admin, citizen }) {
  const role = useSelector((s) => s.auth?.user?.role);
  if (role === 'admin') return admin;
  return citizen;
}
