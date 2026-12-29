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
        initDataUnsafe?: {
          user?: TelegramUser
        }
      }
    }
  }
}

const API_BASE = '/api'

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
    requestSent: 'Request sent successfully! We will contact you soon.',
    profileSaved: 'Profile saved to database.',
    profileError: 'Could not save profile right now.',
    requestError: 'Could not send request right now.',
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
    requestSent: 'Заявка успешно отправлена! Мы скоро свяжемся с вами.',
    profileSaved: 'Профиль сохранён в базе.',
    profileError: 'Не удалось сохранить профиль.',
    requestError: 'Не удалось отправить заявку.',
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
    requestSent: 'تم إرسال طلبك بنجاح! سنتواصل معك قريباً.',
    profileSaved: 'تم حفظ بياناتك بنجاح.',
    profileError: 'تعذر حفظ البيانات حالياً.',
    requestError: 'تعذر إرسال الطلب حالياً.',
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
  const [sendingRequest, setSendingRequest] = useState(false)
  const [requestSentMsg, setRequestSentMsg] = useState<string | null>(null)
  const [requestError, setRequestError] = useState<string | null>(null)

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

    async function loadMeta() {
      try {
        const [locRes, catRes] = await Promise.all([
          fetch(`${API_BASE}/locations`),
          fetch(`${API_BASE}/categories`),
        ])
        if (locRes.ok) {
          const locData: LocationItem[] = await locRes.json()
          setLocations(locData)
          if (locData.length > 0) setResidenceLocationId((prev) => prev || locData[0].id)
        }
        if (catRes.ok) {
          const catData: CategoryItem[] = await catRes.json()
          if (catData.length > 0) setCategories(catData)
        }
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

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault()
    setErrorMsg(null)
    setStatusMsg(null)
    const cleanName = fullName.trim()
    if (!cleanName) return

    setSavingProfile(true)
    try {
      const res = await fetch(`${API_BASE}/customers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: cleanName,
          phone: phone.trim() || null,
          telegram_user_id: tgUser?.id ?? null,
          telegram_username: tgUser?.username ?? null,
          contact_method: contactMethod,
          preferred_language: lang,
          residence_location_id: residenceLocationId || null,
        }),
      })
      if (!res.ok) throw new Error(await res.text())
      const data = await res.json()
      const createdId = data?.customer?.[0]?.id ?? null
      if (createdId) setCustomerId(createdId)
      setStatusMsg(t.profileSaved)
      setStep('home')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.profileError)
    } finally {
      setSavingProfile(false)
    }
  }

  async function handleSendRequest(e: React.FormEvent) {
    e.preventDefault()
    if (!currentCategory) return

    setSendingRequest(true)
    setRequestError(null)
    setRequestSentMsg(null)

    try {
      const res = await fetch(`${API_BASE}/requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id: customerId,
          category_id: currentCategory.id,
          location_id: residenceLocationId || null,
          details: detailsText.trim(),
          notes: notesText.trim() || null,
          language: lang,
        }),
      })
      if (!res.ok) throw new Error(await res.text())
      setRequestSentMsg(t.requestSent)
      setDetailsText('')
      setNotesText('')
    } catch (err) {
      setRequestError(err instanceof Error ? err.message : t.requestError)
    } finally {
      setSendingRequest(false)
    }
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
              setLang(e.target.value as Lang)
              setSelectedSlug(null)
            }}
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
            <button type="button" onClick={() => setLang('ar')}>العربية (EG)</button>
            <button type="button" onClick={() => setLang('en')}>English (GB)</button>
            <button type="button" onClick={() => setLang('ru')}>Русский (RU)</button>
          </div>
          <button type="button" className="primary" onClick={() => setStep('profile')}>
            {t.continueBtn}
          </button>
        </section>
      )}

      {step === 'profile' && (
        <section className="panel">
          <button type="button" onClick={() => setStep('language')}>
            <ArrowLeft size={17} /> {t.back}
          </button>
          <h2>{t.profileTitle}</h2>
          <form onSubmit={handleSaveProfile}>
            <label>
              {t.fullName}
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </label>
            <label>
              {t.phone}
              <input value={phone} onChange={(e) => setPhone(e.target.value)} />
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
              <MapPin size={16} /> {t.residenceLocation}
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
            {errorMsg && <p className="banner-err">{errorMsg}</p>}
            <button type="submit" disabled={savingProfile}>
              {savingProfile ? t.saving : t.saveProfile}
            </button>
          </form>
        </section>
      )}

      {step === 'home' && currentCategory && (
        <section className="panel">
          <button
            type="button"
            onClick={() => {
              setSelectedSlug(null)
              setRequestError(null)
              setRequestSentMsg(null)
            }}
          >
            <ArrowLeft size={17} /> {t.back}
          </button>
          <h2>{labelFor(currentCategory, lang)}</h2>
          {currentLocation && (
            <p>
              {labelFor(currentLocation, lang)}
              {customerId ? ` · ID: ${customerId.slice(0, 8)}` : ''}
            </p>
          )}
          <form onSubmit={handleSendRequest}>
            <textarea
              required
              rows={4}
              value={detailsText}
              onChange={(e) => setDetailsText(e.target.value)}
            />
            <textarea
              rows={2}
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              placeholder={t.notes}
            />
            {requestError && <p className="banner-err">{requestError}</p>}
            <button type="submit" disabled={sendingRequest}>
              <Send size={16} /> {sendingRequest ? t.saving : t.submitRequest}
            </button>
          </form>
          {requestSentMsg && (
            <p className="banner-ok">
              <CheckCircle2 size={16} /> {requestSentMsg}
            </p>
          )}
        </section>
      )}

      {step === 'home' && !currentCategory && (
        <>
          <div>
            <h2>{t.choose}</h2>
            <button type="button" onClick={() => setStep('profile')}>
              {currentLocation ? labelFor(currentLocation, lang) : t.changeProfile}
            </button>
          </div>
          {statusMsg && <p className="banner-ok">{statusMsg}</p>}
          <div>
            <Search size={18} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} />
          </div>
          {loadingMeta ? (
            <p>{t.loading}</p>
          ) : filteredCategories.length === 0 ? (
            <p>{t.noResults}</p>
          ) : (
            <section className="grid">
              {filteredCategories.map((cat) => {
                const Icon = iconBySlug[cat.slug] || Sparkles
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedSlug(cat.slug)
                      setRequestError(null)
                      setRequestSentMsg(null)
                    }}
                  >
                    <Icon size={25} />
                    <span>{labelFor(cat, lang)}</span>
                  </button>
                )
              })}
            </section>
          )}
        </>
      )}
    </main>
  )
}
