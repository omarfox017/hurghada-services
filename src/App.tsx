import { useEffect, useMemo, useState } from 'react'
import {
  Home,
  KeyRound,
  Stethoscope,
  PawPrint,
  Car,
  Ship,
  Truck,
  Wrench,
  Scale,
  Sparkles,
  Languages,
  ArrowLeft,
  Search,
  MapPin,
  CheckCircle2,
  Send,
} from 'lucide-react'

type Lang = 'en' | 'ru' | 'ar'
type Step = 'language' | 'profile' | 'home'

interface LocationItem {
  id: string
  slug: string
  name_en: string
  name_ru: string
  name_ar: string
  is_active?: boolean
}

interface CategoryItem {
  id: string
  slug: string
  name_en: string
  name_ru: string
  name_ar: string
  sort_order?: number
  is_active?: boolean
}

interface TelegramUser {
  id: number
  username?: string
  first_name?: string
  last_name?: string
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        ready?: () => void
        expand?: () => void
        initData?: string
        initDataUnsafe?: {
          user?: TelegramUser
        }
      }
    }
  }
}

const API_BASE = 'https://hurghada-services-nu.vercel.app/api'

const copy = {
  en: {
    title: 'Hurghada Services',
    subtitle: 'Your all-in-one guide to services in Hurghada, El Gouna and beyond.',
    chooseLang: 'Choose your language',
    continueBtn: 'Continue',
    profileTitle: 'Complete your profile',
    fullName: 'Full name',
    phone: 'Phone number (optional)',
    contactMethod: 'Preferred contact method',
    residenceLocation: 'Where do you live?',
    saveProfile: 'Save & continue',
    saving: 'Saving...',
    choose: 'Choose a service',
    search: 'Search services',
    back: 'Back',
    changeProfile: 'Area / Profile',
    submitRequest: 'Send request',
    notes: 'Additional notes (optional)',
    requestSent: 'Request saved locally for preview. Backend request endpoint is next.',
    profileSaved: 'Profile saved to database.',
    profileError: 'Could not save profile right now. Please check your connection.',
    loading: 'Loading...',
    noResults: 'No matching services.',
  },
  ru: {
    title: 'Hurghada Services',
    subtitle: 'Все необходимые услуги в Хургаде, Эль-Гуне и рядом.',
    chooseLang: 'Выберите язык',
    continueBtn: 'Продолжить',
    profileTitle: 'Заполните профиль',
    fullName: 'Имя и фамилия',
    phone: 'Телефон (необязательно)',
    contactMethod: 'Способ связи',
    residenceLocation: 'Где вы живёте?',
    saveProfile: 'Сохранить и продолжить',
    saving: 'Сохранение...',
    choose: 'Выберите услугу',
    search: 'Поиск услуг',
    back: 'Назад',
    changeProfile: 'Район / Профиль',
    submitRequest: 'Отправить заявку',
    notes: 'Дополнительные примечания (необязательно)',
    requestSent: 'Заявка сохранена в предпросмотре. Подключение заявок — следующий шаг.',
    profileSaved: 'Профиль сохранён в базе.',
    profileError: 'Не удалось сохранить профиль. Проверьте соединение.',
    loading: 'Загрузка...',
    noResults: 'Услуги не найдены.',
  },
  ar: {
    title: 'Hurghada Services',
    subtitle: 'دليلك المتكامل للخدمات في الغردقة والجونة والمناطق المحيطة.',
    chooseLang: 'اختر لغتك المفضلة',
    continueBtn: 'متابعة',
    profileTitle: 'سجّل بياناتك الأساسية',
    fullName: 'الاسم بالكامل',
    phone: 'رقم الهاتف (اختياري)',
    contactMethod: 'طريقة التواصل المفضلة',
    residenceLocation: 'المنطقة التي تقيم فيها',
    saveProfile: 'حفظ والمتابعة',
    saving: 'جاري الحفظ...',
    choose: 'اختر الخدمة',
    search: 'ابحث عن خدمة',
    back: 'رجوع',
    changeProfile: 'المنطقة / الملف',
    submitRequest: 'إرسال الطلب',
    notes: 'ملاحظات إضافية (اختياري)',
    requestSent: 'تم تسجيل الطلب مبدئياً للتجربة. ربط إرسال الطلبات بالـ API هو الخطوة القادمة.',
    profileSaved: 'تم حفظ بياناتك بنجاح.',
    profileError: 'تعذر حفظ البيانات حالياً، حاول مرة أخرى.',
    loading: 'جاري التحميل...',
    noResults: 'لا توجد خدمات مطابقة.',
  },
}

const fallbackCategories: CategoryItem[] = [
  { id: 'buy-property', slug: 'buy-property', name_en: 'Buy a Property', name_ru: 'Купить недвижимость', name_ar: 'شراء عقار', sort_order: 1 },
  { id: 'rent-property', slug: 'rent-property', name_en: 'Rent a Property', name_ru: 'Аренда недвижимости', name_ar: 'إيجار عقار', sort_order: 2 },
  { id: 'medical', slug: 'medical', name_en: 'Medical Services', name_ru: 'Медицинские услуги', name_ar: 'خدمات طبية', sort_order: 3 },
  { id: 'pets', slug: 'pets', name_en: 'Pet Services', name_ru: 'Услуги для животных', name_ar: 'خدمات الحيوانات الأليفة', sort_order: 4 },
  { id: 'cars', slug: 'cars', name_en: 'Car Rentals', name_ru: 'Аренда автомобилей', name_ar: 'تأجير سيارات', sort_order: 5 },
  { id: 'trips', slug: 'trips', name_en: 'Yacht Trips & Safari', name_ru: 'Яхты и сафари', name_ar: 'رحلات اليخت والسفاري', sort_order: 6 },
  { id: 'transport', slug: 'transport', name_en: 'Transportation', name_ru: 'Транспорт', name_ar: 'التوصيل والمواصلات', sort_order: 7 },
  { id: 'other', slug: 'other', name_en: 'Other Services', name_ru: 'Другие услуги', name_ar: 'الخدمات الأخرى والحرفية', sort_order: 8 },
  { id: 'legal', slug: 'legal', name_en: 'Legal Services', name_ru: 'Юридические услуги', name_ar: 'استشارات قانونية ومحامي', sort_order: 9 },
  { id: 'maintenance', slug: 'maintenance', name_en: 'Home Maintenance', name_ru: 'Ремонт и обслуживание дома', name_ar: 'صيانة المنازل', sort_order: 10 },
]

const iconBySlug: Record<string, typeof Home> = {
  'buy-property': Home,
  'rent-property': KeyRound,
  medical: Stethoscope,
  pets: PawPrint,
  cars: Car,
  trips: Ship,
  transport: Truck,
  maintenance: Wrench,
  legal: Scale,
  other: Sparkles,
}

function labelFor(item: { name_ar: string; name_en: string; name_ru: string }, lang: Lang) {
  if (lang === 'ar') return item.name_ar
  if (lang === 'ru') return item.name_ru
  return item.name_en
}

export default function App() {
  const [lang, setLang] = useState<Lang>('ar')
  const [step, setStep] = useState<Step>('language')
  const [locations, setLocations] = useState<LocationItem[]>([])
  const [categories, setCategories] = useState<CategoryItem[]>(fallbackCategories)
  const [loadingMeta, setLoadingMeta] = useState(true)

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [contactMethod, setContactMethod] = useState<'WhatsApp' | 'Telegram' | 'Phone'>('WhatsApp')
  const [residenceLocationId, setResidenceLocationId] = useState('')
  const [customerId, setCustomerId] = useState<string | null>(null)
  const [savingProfile, setSavingProfile] = useState(false)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [detailsText, setDetailsText] = useState('')
  const [notesText, setNotesText] = useState('')
  const [requestSentMsg, setRequestSentMsg] = useState<string | null>(null)

  const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user
  const t = copy[lang]
  const rtl = lang === 'ar'

  useEffect(() => {
    window.Telegram?.WebApp?.ready?.()
    window.Telegram?.WebApp?.expand?.()

    if (tgUser) {
      const combinedName = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ').trim()
      if (combinedName) setFullName((prev) => prev || combinedName)
    }

    const savedLang = localStorage.getItem('hs_lang') as Lang | null
    const savedName = localStorage.getItem('hs_name')
    const savedPhone = localStorage.getItem('hs_phone')
    const savedContact = localStorage.getItem('hs_contact') as 'WhatsApp' | 'Telegram' | 'Phone' | null
    const savedLoc = localStorage.getItem('hs_location_id')
    const savedCustomerId = localStorage.getItem('hs_customer_id')

    if (savedLang && ['ar', 'en', 'ru'].includes(savedLang)) setLang(savedLang)
    if (savedName) setFullName(savedName)
    if (savedPhone) setPhone(savedPhone)
    if (savedContact) setContactMethod(savedContact)
    if (savedLoc) setResidenceLocationId(savedLoc)
    if (savedCustomerId) setCustomerId(savedCustomerId)

    async function loadMeta() {
      try {
        const [locRes, catRes] = await Promise.all([
          fetch(`${API_BASE}/locations`),
          fetch(`${API_BASE}/categories`),
        ])

        if (locRes.ok) {
          const locData: LocationItem[] = await locRes.json()
          const activeLocs = locData.filter((l) => l.is_active !== false)
          setLocations(activeLocs)
          if (activeLocs.length > 0) {
            setResidenceLocationId((prev) => prev || activeLocs[0].id)
          }
        }

        if (catRes.ok) {
          const catData: CategoryItem[] = await catRes.json()
          const activeCats = catData
            .filter((c) => c.is_active !== false)
            .sort((a, b) => (a.sort_order ?? 99) - (b.sort_order ?? 99))
          if (activeCats.length > 0) setCategories(activeCats)
        }
      } catch {
        // Keep fallback categories if network fails
      } finally {
        setLoadingMeta(false)
      }
    }

    loadMeta()
  }, [])

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return categories
    return categories.filter((c) =>
      [c.name_ar, c.name_en, c.name_ru, c.slug].some((v) => v.toLowerCase().includes(q)),
    )
  }, [categories, query])

  const currentCategory = categories.find((c) => c.slug === selectedSlug) || null
  const currentLocation = locations.find((l) => l.id === residenceLocationId) || null

  function selectLanguage(nextLang: Lang) {
    setLang(nextLang)
    localStorage.setItem('hs_lang', nextLang)
    setStatusMsg(null)
    setErrorMsg(null)
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault()
    setErrorMsg(null)
    setStatusMsg(null)

    const cleanName = fullName.trim()
    if (!cleanName) return

    setSavingProfile(true)
    localStorage.setItem('hs_lang', lang)
    localStorage.setItem('hs_name', cleanName)
    localStorage.setItem('hs_phone', phone.trim())
    localStorage.setItem('hs_contact', contactMethod)
    if (residenceLocationId) localStorage.setItem('hs_location_id', residenceLocationId)

    try {
      const payload = {
        full_name: cleanName,
        phone: phone.trim() || null,
        telegram_user_id: tgUser?.id ?? null,
        telegram_username: tgUser?.username ?? null,
        contact_method: contactMethod,
        preferred_language: lang,
        resedince_location_id: residenceLocationId || null,
      }

      const res = await fetch(`${API_BASE}/customers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`)
      }

      const data = await res.json()
      const createdId = data?.customer?.[0]?.id ?? null
      if (createdId) {
        setCustomerId(createdId)
        localStorage.setItem('hs_customer_id', createdId)
      }

      setStatusMsg(t.profileSaved)
      setStep('home')
    } catch {
      setErrorMsg(t.profileError)
    } finally {
      setSavingProfile(false)
    }
  }

  function handleSendRequest(e: React.FormEvent) {
    e.preventDefault()
    setRequestSentMsg(t.requestSent)
    setDetailsText('')
    setNotesText('')
  }

  return (
    <main dir={rtl ? 'rtl' : 'ltr'}>
      <header className="top">
        <div className="brandmark">HS</div>
        <div className="brand">
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
        </div>
        <div className="lang">
          <Languages size={17} />
          <select
            value={lang}
            onChange={(e) => {
              selectLanguage(e.target.value as Lang)
              setSelectedSlug(null)
            }}
            aria-label="Language"
          >
            <option value="ar">عربي</option>
            <option value="en">EN</option>
            <option value="ru">RU</option>
          </select>
        </div>
      </header>

      {step === 'language' && (
        <section className="panel">
          <h2>{t.chooseLang}</h2>
          <div className="grid">
            <button className="service" onClick={() => selectLanguage('ar')}>
              <span>العربية (EG)</span>
            </button>
            <button className="service" onClick={() => selectLanguage('en')}>
              <span>English (GB)</span>
            </button>
            <button className="service" onClick={() => selectLanguage('ru')}>
              <span>Русский (RU)</span>
            </button>
          </div>
          <button className="back" onClick={() => setStep('profile')}>
            {t.continueBtn}
          </button>
        </section>
      )}

      {step === 'profile' && (
        <section className="panel">
          <button className="back" onClick={() => setStep('language')}>
            <ArrowLeft size={17} />
            {t.back}
          </button>
          <h2>{t.profileTitle}</h2>

          <form onSubmit={handleSaveProfile} className="form">
            <label>
              {t.fullName}
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t.fullName}
              />
            </label>

            <label>
              {t.phone}
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+20..."
              />
            </label>

            <label>
              {t.contactMethod}
              <select
                value={contactMethod}
                onChange={(e) => setContactMethod(e.target.value as 'WhatsApp' | 'Telegram' | 'Phone')}
              >
                <option value="WhatsApp">WhatsApp</option>
                <option value="Telegram">Telegram</option>
                <option value="Phone">Phone</option>
              </select>
            </label>

            <label>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={16} />
                {t.residenceLocation}
              </span>
              <select
                value={residenceLocationId}
                onChange={(e) => setResidenceLocationId(e.target.value)}
                disabled={loadingMeta}
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {labelFor(loc, lang)}
                  </option>
                ))}
              </select>
            </label>

            {errorMsg && <p className="muted">{errorMsg}</p>}

            <button className="back" type="submit" disabled={savingProfile}>
              {savingProfile ? t.saving : t.saveProfile}
            </button>
          </form>
        </section>
      )}

      {step === 'home' && currentCategory && (
        <section className="panel">
          <button
            className="back"
            onClick={() => {
              setSelectedSlug(null)
              setRequestSentMsg(null)
            }}
          >
            <ArrowLeft size={17} />
            {t.back}
          </button>

          {(() => {
            const Icon = iconBySlug[currentCategory.slug] || Sparkles
            return (
              <div className="large-icon">
                <Icon size={34} />
              </div>
            )
          })()}

          <h2>{labelFor(currentCategory, lang)}</h2>
          {currentLocation && (
            <p className="muted">
              {labelFor(currentLocation, lang)}
              {customerId ? ` · ID: ${customerId.slice(0, 8)}` : ''}
            </p>
          )}

          <form onSubmit={handleSendRequest} className="form">
            <textarea
              required
              rows={4}
              value={detailsText}
              onChange={(e) => setDetailsText(e.target.value)}
              placeholder={labelFor(currentCategory, lang)}
            />
            <textarea
              rows={2}
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              placeholder={t.notes}
            />
            <button className="back" type="submit">
              <Send size={16} />
              {t.submitRequest}
            </button>
          </form>

          {requestSentMsg && (
            <p className="muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle2 size={16} />
              {requestSentMsg}
            </p>
          )}
        </section>
      )}

      {step === 'home' && !currentCategory && (
        <>
          <div className="top" style={{ justifyContent: 'space-between', marginTop: 8 }}>
            <h2 className="section-title">{t.choose}</h2>
            <button className="back" onClick={() => setStep('profile')}>
              {currentLocation ? labelFor(currentLocation, lang) : t.changeProfile}
            </button>
          </div>

          {statusMsg && <p className="muted">{statusMsg}</p>}

          <div className="search">
            <Search size={18} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.search}
            />
          </div>

          {loadingMeta ? (
            <p className="muted">{t.loading}</p>
          ) : filteredCategories.length === 0 ? (
            <p className="muted">{t.noResults}</p>
          ) : (
            <section className="grid">
              {filteredCategories.map((cat) => {
                const Icon = iconBySlug[cat.slug] || Sparkles
                return (
                  <button
                    className="service"
                    key={cat.id || cat.slug}
                    onClick={() => {
                      setSelectedSlug(cat.slug)
                      setRequestSentMsg(null)
                    }}
                  >
                    <span className="service-icon">
                      <Icon size={25} />
                    </span>
                    <span>{labelFor(cat, lang)}</span>
                    <span className="chevron">›</span>
                  </button>
                )
              })}
            </section>
          )}
        </>
      )}

      <footer>Hurghada Services · Connected Preview</footer>
    </main>
  )
}
