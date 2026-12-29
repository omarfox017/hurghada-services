const payload = {
  full_name: cleanName,
  phone: phone.trim() || null,
  telegram_user_id: tgUser?.id ?? null,
  telegram_username: tgUser?.username ?? null,
  contact_method: contactMethod,
  preferred_language: lang,
  resedince_location_id: residenceLocationId || null,
}
