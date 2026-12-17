/**
 * remix-auth-oauth2 names its PKCE state cookie `oauth2:<uuid>`. A ":" is not
 * allowed in a cookie name (RFC 6265 `token`), and a proxy that parses cookies
 * strictly drops such a cookie before it reaches the portal: the callback then
 * fails with "Missing state on cookie." and the user lands back on /login.
 * Go's net/http does this, and so does the Ankra edge in front of *.ankra.cc.
 *
 * The library reads back every cookie whose name starts with its cookie name
 * ("oauth2"), so renaming the cookie to `oauth2_<uuid>` when it is set is
 * enough: the callback still finds it.
 */
export function withTokenSafeStateCookieNames(response: Response): Response {
  const setCookies = response.headers.getSetCookie();
  if (!setCookies.some((setCookie) => cookieName(setCookie).includes(':'))) {
    return response;
  }

  response.headers.delete('Set-Cookie');
  for (const setCookie of setCookies) {
    const name = cookieName(setCookie);
    response.headers.append('Set-Cookie', name.replaceAll(':', '_') + setCookie.slice(name.length));
  }
  return response;
}

function cookieName(setCookie: string): string {
  const separator = setCookie.indexOf('=');
  return separator === -1 ? setCookie : setCookie.slice(0, separator);
}
