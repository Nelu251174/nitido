import Link from 'next/link';
import {redirect} from 'next/navigation';
import {CaseOverview} from '@/components/SeasonCareViews';
import {UiText} from '@/components/UiText';
import {getCurrentUser} from '@/lib/auth';

export default async function FirmCasesPage() {
  const user = await getCurrentUser(undefined, {readOnly: true});
  if (!user) redirect('/login?next=/firma/dosare');
  if (user.role !== 'firma') redirect('/dosare');

  return (
    <main id="main-content">
      <Link href="/firma" className="v2-btn v2-btn-secondary my-4">
        <span aria-hidden="true">←</span> <UiText text="Înapoi în contul meu"/>
      </Link>
      <header className="section-heading">
        <h1 className="workspace-title"><UiText text="Dosarele mele"/></h1>
      </header>
      <CaseOverview reportHref="/firma#lucrari-active"/>
    </main>
  );
}
