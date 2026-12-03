import type {ReactNode} from 'react';
import {getCurrentUser} from '@/lib/auth';
import ClientLayout from '../client/layout';
import PartnerLayout from '../firma/layout';

// Bookmarks and case notifications use the same URL for both account roles.
export default async function RemediesLayout({children}: {children: ReactNode}) {
  const user = await getCurrentUser(undefined, {readOnly: true});
  if (user?.role === 'firma') return <PartnerLayout>{children}</PartnerLayout>;
  if (user?.role === 'client') return <ClientLayout>{children}</ClientLayout>;
  return children;
}
