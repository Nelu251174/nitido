import Link from 'next/link';
import ClientLayout from '../client/layout';
import {redirect} from 'next/navigation';
import {CaseOverview} from '@/components/SeasonCareViews';
import {UiText} from '@/components/UiText';
import {getCurrentUser} from '@/lib/auth';

export default async function CasesPage() {
  const user = await getCurrentUser(undefined, {readOnly: true});
  if (user?.role === 'firma') redirect('/firma/dosare');

  const list = (
    <main id="main-content" className="design-container max-w-4xl py-10">
      {user && <Link href="/client" className="v2-btn v2-btn-secondary mr-3"><UiText text="Înapoi în contul meu"/></Link>}
      <Link href="/remedieri"><UiText text="Probleme și remedieri"/></Link>
      <h1 className="text-2xl font-bold my-6"><UiText text="Dosarele mele"/></h1>
      <CaseOverview/>
    </main>
  );
  return user?.role === 'client' ? <ClientLayout>{list}</ClientLayout> : list;
}
