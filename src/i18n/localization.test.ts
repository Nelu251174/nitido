import {describe,it,expect} from 'vitest';
import {createElement as h,type ComponentProps} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {NextIntlClientProvider} from 'next-intl';
import {LANGUAGES,asLocale,selectLocale,hasSupportedLanguage} from './locales';
import {textKey,translateText,translateTemplate} from './text';
import {UiText,UiTemplate,UiElement} from '@/components/UiText';
import {UiDate} from '@/components/UiDate';
import source from '../../messages/ro.json';

describe('language negotiation',()=>{
  it('offers only Romanian and English, including regional preferences',()=>{
    expect(LANGUAGES.map(([code])=>code)).toEqual(['ro','en']);
    expect(asLocale('en_US')).toBe('en');
    expect(asLocale('ro-MD')).toBe('ro');
    for (const tag of ['bg','hr','cs','da','nl','fr','de','../../en']) expect(asLocale(tag)).toBeUndefined();
  });
  it('honors supported saved preferences and renegotiates retired ones',()=>{
    expect(selectLocale('en','ro','RO')).toBe('en');
    expect(selectLocale('ro','en','GB')).toBe('ro');
    expect(selectLocale('fr','en','RO')).toBe('ro');
    expect(selectLocale('de','en-US','DE')).toBe('en');
    expect(selectLocale('cs','fr-FR',null)).toBe('ro');
  });
  it('respects browser quality weights, including unsupported preferences',()=>{
    expect(selectLocale(null,'fr,ro;q=0.5,en;q=0.9')).toBe('en');
    expect(selectLocale(null,'de,ro;q=0,en;q=0.3')).toBe('en');
    expect(hasSupportedLanguage('fr,de,en;q=0,ro;q=oops')).toBe(false);
  });
  it('keeps country defaults and falls back when a country language is unavailable',()=>{
    expect(selectLocale(null,'en','RO')).toBe('ro');
    expect(selectLocale(null,'en','MD')).toBe('ro');
    expect(selectLocale(null,'ro','GB')).toBe('en');
    expect(selectLocale(null,'ro','FR')).toBe('ro');
    expect(selectLocale(null,'de','DE')).toBe('en');
    expect(selectLocale(null,null,null)).toBe('ro');
  });
});

const en={
  [textKey('Autentificare')]:'Sign in',
  [textKey('Parolă')]:'Password',
  [textKey('Confirmă {p0} pentru {p1}')]: 'For {p1}, confirm {p0}',
};
const fr={...en,[textKey('Autentificare')]:'Connexion'};
const render=(locale:string,ui:Record<string,string>,child:ReturnType<typeof h>)=>renderToStaticMarkup(h(NextIntlClientProvider,{locale,messages:{ui},timeZone:'Europe/Bucharest',children:child}));
describe('source-owned UI and user data isolation',()=>{
  it('renders separate request catalogs without cross-user language leakage',()=>{
    const child=h(UiText,{text:'Autentificare'});
    expect(render('en',en,child)).toBe('Sign in');
    expect(render('fr',fr,child)).toBe('Connexion');
    expect(render('ro',source,child)).toBe('Autentificare');
    expect(render('en',en,child)).toBe('Sign in');
  });
  it('localizes accessibility/placeholder copy while preserving form value, name and user text',()=>{
    const child=h('div',{},h(UiElement,{as:'input',name:'password',type:'password',value:'Parolă',placeholder:'Parolă','aria-label':'Parolă',readOnly:true}),h('p',{},'Autentificare'));
    const html=render('en',en,child);
    expect(html).toContain('placeholder="Password"');
    expect(html).toContain('aria-label="Password"');
    expect(html).toContain('name="password"');
    expect(html).toContain('value="Parolă"');
    expect(html).toContain('<p>Autentificare</p>');
  });
  it('reorders interpolation slots without translating names, amounts or HTML values',()=>{
    const html=render('en',en,h(UiTemplate,{text:'Confirmă {p0} pentru {p1}',values:['500 RON','<Ion & Ana>']}));
    expect(html).toBe('For &lt;Ion &amp; Ana&gt;, confirm 500 RON');
  });
  it('translates custom component display attributes while preserving their destinations and image data',()=>{
    const LinkLike=(props:ComponentProps<'a'>)=>h('a',props);
    const ImageLike=(props:ComponentProps<'img'>)=>h('img',props);
    const child=h('div',{},
      h(UiElement,{as:LinkLike,href:'/client#sec-cont','aria-label':'Autentificare',children:'Ana Popescu'}),
      h(UiElement,{as:ImageLike,src:'/illustration.webp',alt:'Parolă',width:200,height:100}),
    );
    const html=render('en',en,child);
    expect(html).toContain('href="/client#sec-cont"');
    expect(html).toContain('aria-label="Sign in"');
    expect(html).toContain('>Ana Popescu</a>');
    expect(html).toContain('src="/illustration.webp"');
    expect(html).toContain('alt="Password"');
    expect(html).toContain('width="200"');
  });
  it('retains adjacent fragment spaces and returns unknown copy unchanged',()=>{
    expect(translateText(en,' Autentificare ')).toBe(' Sign in ');
    expect(translateText(en,'Ana Popescu')).toBe('Ana Popescu');
  });
  it('substitutes server template values only once, including literal placeholder-like user values',()=>{
    expect(translateTemplate(en,'Confirmă {p0} pentru {p1}',['500 RON','{p0}'])).toBe('For {p0}, confirm 500 RON');
  });
  it('formats dates in released languages without changing the operational time zone',()=>{
    const value=new Date('2026-10-14T22:30:00Z'),options={year:'numeric',month:'long',day:'numeric'} as const;
    for(const [locale] of LANGUAGES){
      const html=render(locale,{},h(UiDate,{value,kind:'date',options}));
      expect(html).toBe(renderToStaticMarkup(h('span',{},value.toLocaleDateString(locale,{timeZone:'Europe/Bucharest',...options}))).slice(6,-7));
    }
  });
  it('keeps source catalog keys stable and free of collisions',()=>{
    for(const [key,text] of Object.entries(source))expect(textKey(text)).toBe(key);
  });
});
