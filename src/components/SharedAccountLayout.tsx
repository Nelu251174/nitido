import type {ReactNode} from 'react';
import {getCurrentUser} from '@/lib/auth';
import ClientLayout from '@/app/client/layout';
import PartnerLayout from '@/app/firma/layout';

// Shared links open in the workspace of the authenticated account.
export default async function SharedAccountLayout({children}: {children: ReactNode}) {
  const user = await getCurrentUser(undefined, {readOnly: true});
  if (user?.role === 'firma') return <PartnerLayout>{children}</PartnerLayout>;
  if (user?.role === 'client') return <ClientLayout>{children}</ClientLayout>;
  return children;
}
