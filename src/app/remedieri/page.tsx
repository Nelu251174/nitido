'use client';

import Link from 'next/link';
import {useEffect, useState} from 'react';
import {useLocale} from 'next-intl';
import {UiSpaceType, UiText} from '@/components/UiText';
import {VisitCare} from '@/components/VisitCare';
import {useCurrentUser} from '@/lib/useCurrentUser';

type CaseJob = {id: string; city: string; space_type: string; scheduled_at: string | null};

export default function Cases() {
  const {user, loading} = useCurrentUser();
  if (loading) return <p className="p-6"><UiText text="Se încarcă…"/></p>;
  if (!user) return <main className="p-6"><Link href="/login?next=%2Fremedieri"><UiText text="Intră în cont pentru dosarele tale"/></Link></main>;
  return <CaseJobs key={user.id} listHref={user.role === 'firma' ? '/firma/dosare' : '/dosare'}/>;
}

function CaseJobs({listHref}: {listHref: string}) {
  const locale = useLocale();
  const [jobs, setJobs] = useState<CaseJob[] | null>(null);
  const [selected, setSelected] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch('/api/workspace/cases', {signal: controller.signal});
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        const rows: CaseJob[] = data.jobs;
        if (controller.signal.aborted) return;
        const id = new URLSearchParams(window.location.search).get('jobId');
        setJobs(rows);
        if (id && rows.some(job => job.id === id)) setSelected(id);
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : String(cause));
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  return <main id="main-content">
    <Link href={listHref} className="v2-btn v2-btn-secondary my-4"><span aria-hidden="true">←</span> <UiText text="Vezi toate dosarele · NEW"/></Link>
    <header className="section-heading"><h1 className="workspace-title"><UiText text="Probleme și remedieri"/></h1></header>
    {error && <p role="alert"><UiText text={error}/></p>}
    {!error && !jobs && <p role="status"><UiText text="Se încarcă…"/></p>}
    {jobs?.length === 0 && <div className="v2-card p-5"><p><UiText text="Nu există dosare. Deschide lucrarea pentru a raporta o problemă."/></p></div>}
    {jobs && jobs.length > 0 && <div className="flex flex-wrap gap-3 my-5">
      {jobs.map(job => <button type="button" className="v2-btn v2-btn-secondary" aria-pressed={selected === job.id} key={job.id} onClick={() => setSelected(job.id)}>
        {job.city} · <UiSpaceType value={job.space_type}/> · {job.scheduled_at ? new Date(job.scheduled_at).toLocaleDateString(locale) : <UiText text="Fără dată"/>}
      </button>)}
    </div>}
    {selected && <VisitCare key={selected} jobId={selected}/>}
  </main>;
}
