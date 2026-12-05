import {UiText} from '@/components/UiText';
import Link from 'next/link';
import {WeekAvailability} from '@/components/WeekAvailability';
export const dynamic='force-dynamic';
export default function Page(){return <main className="design-container max-w-4xl py-10"><Link href="/" className="v2-btn v2-btn-primary"><UiText text={"NÍTIDO · Acasă"}/></Link><h1 className="text-3xl font-bold my-6"><UiText text={"Am liber săptămâna aceasta "}/></h1><WeekAvailability/></main>}
