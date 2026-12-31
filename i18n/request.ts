import { cookies, headers } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';

import { formats } from './formats';
import { isLocale, localeCookie, localeFromHeader } from './locale';

export default getRequestConfig(async () => {
  const saved = (await cookies()).get(localeCookie)?.value;
  const locale = isLocale(saved) ? saved : localeFromHeader((await headers()).get('accept-language'));
  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
    formats,
    timeZone: 'Asia/Ho_Chi_Minh',
  };
});
