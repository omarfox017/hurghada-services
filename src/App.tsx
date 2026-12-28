import { useMemo, useState } from 'react'
import { Home, KeyRound, Stethoscope, PawPrint, Car, Ship, Truck, Wrench, Scale, Sparkles, Languages, ArrowLeft, Search } from 'lucide-react'

type Lang = 'en' | 'ru' | 'ar'
const copy = {
  en: { title: 'Hurghada Services', subtitle: 'Your all-in-one guide to services in Hurghada, El Gouna and beyond.', choose: 'Choose a service', search: 'Search services', back: 'Back', other: 'Other services', note: 'This is an early preview. Requests are not sent yet.' },
  ru: { title: 'Hurghada Services', subtitle: 'Все необходимые услуги в Хургаде, Эль-Гуне и рядом.', choose: 'Выберите услугу', search: 'Поиск услуг', back: 'Назад', other: 'Другие услуги', note: 'Это предварительная версия. Заявки пока не отправляются.' },
  ar: { title: 'Hurghada Services', subtitle: 'دليلك المتكامل للخدمات في الغردقة والجونة والمناطق المحيطة.', choose: 'اختر الخدمة', search: 'ابحث عن خدمة', back: 'رجوع', other: 'خدمات أخرى', note: 'هذه نسخة أولية للتجربة. الطلبات لا يتم إرسالها حاليًا.' }
}
const services = [
  { id:'buy', icon:Home, en:'Buy a Property', ru:'Купить недвижимость', ar:'شراء عقار' },
  { id:'rent', icon:KeyRound, en:'Rent a Property', ru:'Аренда недвижимости', ar:'إيجار عقار' },
  { id:'medical', icon:Stethoscope, en:'Medical Services', ru:'Медицинские услуги', ar:'خدمات طبية' },
  { id:'pets', icon:PawPrint, en:'Pet Services', ru:'Услуги для животных', ar:'خدمات الحيوانات الأليفة' },
  { id:'cars', icon:Car, en:'Car Rentals', ru:'Аренда автомобилей', ar:'تأجير سيارات' },
  { id:'trips', icon:Ship, en:'Yacht Trips & Safari', ru:'Яхты и сафари', ar:'رحلات اليخت والسفاري' },
  { id:'transport', icon:Truck, en:'Transportation', ru:'Трансфер и транспорт', ar:'التوصيل والمواصلات' },
  { id:'maintenance', icon:Wrench, en:'Home Maintenance', ru:'Ремонт и обслуживание дома', ar:'صيانة المنازل' },
  { id:'legal', icon:Scale, en:'Legal Services', ru:'Юридические услуги', ar:'استشارات قانونية ومحامي' },
  { id:'other', icon:Sparkles, en:'Other Services', ru:'Другие услуги', ar:'الخدمات الأخرى والحرفية' },
]
export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [selected, setSelected] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const t = copy[lang]
  const rtl = lang === 'ar'
  const filtered = useMemo(() => services.filter(s => s[lang].toLowerCase().includes(query.toLowerCase())), [lang, query])
  const current = services.find(s => s.id === selected)
  return <main dir={rtl ? 'rtl' : 'ltr'}>
    <header className="top">
      <div className="brandmark">HS</div>
      <div className="brand"><h1>{t.title}</h1><p>{t.subtitle}</p></div>
      <div className="lang"><Languages size={17}/><select value={lang} onChange={e => {setLang(e.target.value as Lang); setSelected(null)}} aria-label="Language"><option value="en">EN</option><option value="ru">RU</option><option value="ar">عربي</option></select></div>
    </header>
    {current ? <section className="panel">
      <button className="back" onClick={() => setSelected(null)}><ArrowLeft size={17}/>{t.back}</button>
      <div className="large-icon"><current.icon size={34}/></div>
      <h2>{current[lang]}</h2>
      <p className="muted">{t.note}</p>
      <div className="preview-box">{lang === 'ar' ? 'سيتم تجهيز مسار هذه الخدمة ونموذج الطلب في المرحلة التالية.' : lang === 'ru' ? 'Форма этой услуги будет добавлена на следующем этапе.' : 'The service flow and request form will be added in the next stage.'}</div>
    </section> : <>
      <h2 className="section-title">{t.choose}</h2>
      <div className="search"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.search}/></div>
      <section className="grid">
        {filtered.map(s => <button className="service" key={s.id} onClick={() => setSelected(s.id)}>
          <span className="service-icon"><s.icon size={25}/></span><span>{s[lang]}</span><span className="chevron">›</span>
        </button>)}
      </section>
    </>}
    <footer>Hurghada Services · Preview v0.1</footer>
  </main>
}
