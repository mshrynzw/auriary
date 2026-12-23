/**
 * proxy が未認証・認証済みを振り分ける先。データは見ない。
 */

const OWNER_PREFIXES = ['/settings'] as const;
const VIEWABLE_PREFIXES = ['/calendar', '/analytics', '/blood-pressure'] as const;

export function requiresSession(pathname: string): boolean {
  if (OWNER_PREFIXES.some((path) => pathname.startsWith(path))) {
    return true;
  }
  if (pathname === '/diary/new') {
    return true;
  }
  return /^\/diary\/\d+\/edit$/.test(pathname);
}

export function requiresViewerOrSession(pathname: string): boolean {
  return VIEWABLE_PREFIXES.some((path) => pathname.startsWith(path));
}

/**
 * リダイレクト先。不要なら null。
 */
export function authRedirectTarget(
  pathname: string,
  isAuthenticated: boolean,
  hasViewer: boolean = false,
): '/login' | '/diary' | null {
  if (!isAuthenticated && requiresSession(pathname)) {
    return '/login';
  }
  if (!isAuthenticated && !hasViewer && requiresViewerOrSession(pathname)) {
    return '/login';
  }
  if (isAuthenticated && (pathname === '/login' || pathname === '/register')) {
    return '/diary';
  }
  return null;
}
