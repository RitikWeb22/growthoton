import { getAdminSession } from '@/lib/auth-server';

export async function requireAuth() {
	return getAdminSession();
}

export default requireAuth;
