import {localizeMetadata} from '@/i18n/server';
import {UiText} from '@/components/UiText';
import Link from 'next/link';
import {redirect} from 'next/navigation';
import {getCurrentUser} from '@/lib/auth';
import {ClientAssessments} from '@/components/ClientAssessments';
export const dynamic='force-dynamic';
const sourceMetadata={title:'Evaluare asistată NITIDO',robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const q=await searchParams,city=typeof q.city==='string'?q.city.slice(0,100):'',area=Number(q.sqm),sqm=Number.isSafeInteger(area)&&area>0&&area<=1000000?area:100;
 const category=typeof q.category==='string'&&['maintenance','general','renovation'].includes(q.category)?q.category:'general';
 const user=await getCurrentUser();if(!user){const next=`/client/evaluari?${new URLSearchParams({category,city,sqm:String(sqm)})}`;redirect(`/login?role=client&next=${encodeURIComponent(next)}`)}if(user.role!=='client')redirect('/firma');
 return <main id="main-content">
   <Link className="v2-btn v2-btn-secondary mb-6" href="/client"><UiText text={"Înapoi în contul meu"}/></Link>
   <ClientAssessments initialCategory={category} initialCity={city} initialSqm={sqm} sandboxDemo={process.env.NEXT_PUBLIC_SITE_URL==='https://sandbox.nitido.ro'}/>
 </main>;
}

export async function generateMetadata() { return localizeMetadata(sourceMetadata); }
