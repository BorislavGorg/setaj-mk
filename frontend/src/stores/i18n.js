// Едноставен i18n систем за македонски / англиски
import { reactive } from 'vue'

const STORAGE_KEY = 'setaj_lang'

const translations = {
  mk: {
    nav: {
      home: 'Почетна',
      listings: 'Сместувања',
      adventures: 'Авантури',
      gastronomy: 'Гастрономија',
      about: 'За нас',
      add: '➕ Додај Сместување',
      login: '🔓 Најави се',
      logout: '🚪 Одјави се',
      profile: '👤 Мој профил',
      register: 'Регистрирај се',
      admin: '👑 Администратор',
      user: '👤 Корисник'
    },
    home: {
      tagline1: 'Откриј ја вистинската Македонија.',
      tagline2: 'Резервирај мир, доживеј авантура.',
      ctaBtn: 'Разгледај Сместувања',
      categoriesTitle: '🌟 Разгледајте ги сите категории',
      categoriesSub: 'Сè што ви е потребно за вашата следна авантура',
      catListings: 'СМЕСТУВАЊА',
      catAdventures: 'АВАНТУРИ',
      catGastro: 'ГАСТРОНОМИЈА',
      catBtn: 'Разгледај ги сите →',
      featuredListings: '⭐ Препорачани Сместувања',
      featuredListingsSub: 'Внимателно одбрани места за вашата следна авантура',
      featuredAdventures: '🎢 Препорачани Авантури',
      featuredAdventuresSub: 'Незаборавни доживувања низ Македонија',
      featuredGastro: '🍽️ Препорачани Ресторани',
      featuredGastroSub: 'Најубавите гастрономски доживувања низ Македонија'
    },
    listings: {
      title: 'Сите Сместувања',
      slogan: 'Истражи ги најубавите рурални катчиња на Македонија',
      results: 'сместувања',
      loadingMore: '⏳ Се вчитуваат уште...',
      searchPlaceholder: 'Наслов на сместување...',
      locationLabel: '📍 Локација',
      allLocations: 'Сите локации',
      hostTypeLabel: '🏅 Тип на домаќин',
      hostAll: 'Сите',
      priceLabel: '💰 Цена (ден/ноќ)',
      from: 'Од',
      to: 'До',
      capacityLabel: '👥 Макс. Капацитет',
      bedsLabel: '🛏️ Кревети',
      amenitiesLabel: '✨ Погодности',
      reset: '✕ Ресетирај',
      noResults: '😔 Нема резултати за овие филтри.'
    },
    adventures: {
      title: 'Доживеј авантура',
      slogan: 'Off-road тури, јавање, пешачења и многу повеќе',
      label: '🎢 АВАНТУРИ',
      searchPlaceholder: 'Пребарај авантура...',
      available: 'авантури достапни',
      noResults: '😔 Нема резултати'
    },
    gastronomy: {
      title: 'Македонски Вкусови',
      slogan: 'Откриј ресторани со автентична македонска кујна',
      label: '🍽️ ГАСТРОНОМИЈА',
      searchPlaceholder: 'Пребарај ресторан по име...',
      results: 'ресторани',
      citiesTitle: '📍 Градови',
      citiesSub: 'Изберете град за филтрирање',
      select: 'Избери',
      selected: '✓ Избран'
    },
    detail: {
      aboutListing: 'За сместувањето',
      aboutAdventure: 'За авантурата',
      aboutGastro: 'За рестораниот',
      included: '✅ Вклучено во цена:',
      notIncluded: '❌ Не е вклучено:',
      offer: '✅ Понуда:',
      noOffer: '❌ Не нудиме:',
      location: '📍 Локација',
      bookNow: 'Резервирај Сега',
      makeReservation: '📅 Направи резервација',
      contactBtn: '✉️ Контактирај за резервација',
      back: '← Назад',
      edit: '✏️ Уреди',
      delete: '🗑️ Избриши'
    },
    auth: {
      loginTitle: '👋 Добредојдовте',
      loginSub: 'Најавете се за да продолжите',
      registerTitle: '✨ Регистрирај се',
      registerSub: 'Создајте свој профил на Шетај.мк',
      username: 'Корисничко име',
      usernameOrEmail: 'Корисничко име или E-mail',
      password: 'Лозинка',
      email: 'E-mail',
      name: 'Име и презиме',
      loginBtn: '🔓 Најави се',
      registerBtn: '✅ Создај профил',
      noAccount: 'Немате профил?',
      haveAccount: 'Веќе имате профил?',
      authRequired: 'Потребна е најава',
      authRequiredMsg: 'За да продолжите, потребно е да се најавите.',
      loginToReserve: '🔒 Најавете се за резервација'
    },
    review: {
      leaveComment: 'Остави Коментар',
      leaveReview: 'Остави Рецензија',
      comments: 'Коментари',
      submit: '💬 Коментирај',
      sent: '✅ Вашиот коментар е успешно испратен!'
    },
    footer: {
      ctaTitle: 'Спремен за нова авантура?',
      ctaSub: 'Откриј скриени бисери на руралната Македонија само со еден клик',
      ctaBtn: 'Започни го патувањето →',
      stats: {
        listings: 'Сместувања',
        adventures: 'Авантури',
        restaurants: 'Ресторани',
        destinations: 'Дестинации'
      },
      tagline: 'Откриј ја вистинската Македонија.<br>Резервирај мир, доживеј авантура.',
      quote: '"Македонија е мала земја со огромна душа"',
      exploreTitle: 'Истражи',
      regionsTitle: 'Популарни региони',
      contactTitle: 'Контакт',
      address: 'Скопје, Македонија'
    },
    common: {
      loading: 'Се вчитува...',
      save: 'Зачувај',
      cancel: 'Откажи',
      confirm: 'Потврди',
      yes: 'Да',
      no: 'Не'
    }
  },
  en: {
    nav: {
      home: 'Home',
      listings: 'Stays',
      adventures: 'Adventures',
      gastronomy: 'Gastronomy',
      about: 'About',
      add: '➕ Add Stay',
      login: '🔓 Sign in',
      logout: '🚪 Sign out',
      profile: '👤 My profile',
      register: 'Sign up',
      admin: '👑 Administrator',
      user: '👤 User'
    },
    home: {
      tagline1: 'Discover the real Macedonia.',
      tagline2: 'Book peace, experience adventure.',
      ctaBtn: 'Browse Stays',
      categoriesTitle: '🌟 Explore all categories',
      categoriesSub: 'Everything you need for your next adventure',
      catListings: 'STAYS',
      catAdventures: 'ADVENTURES',
      catGastro: 'GASTRONOMY',
      catBtn: 'View all →',
      featuredListings: '⭐ Featured Stays',
      featuredListingsSub: 'Carefully selected places for your next adventure',
      featuredAdventures: '🎢 Featured Adventures',
      featuredAdventuresSub: 'Unforgettable experiences across Macedonia',
      featuredGastro: '🍽️ Featured Restaurants',
      featuredGastroSub: 'The best gastronomy across Macedonia'
    },
    listings: {
      title: 'All Stays',
      slogan: 'Explore the most beautiful rural spots of Macedonia',
      results: 'stays',
      loadingMore: '⏳ Loading more...',
      searchPlaceholder: 'Stay title...',
      locationLabel: '📍 Location',
      allLocations: 'All locations',
      hostTypeLabel: '🏅 Host type',
      hostAll: 'All',
      priceLabel: '💰 Price (den/night)',
      from: 'From',
      to: 'To',
      capacityLabel: '👥 Max. Capacity',
      bedsLabel: '🛏️ Beds',
      amenitiesLabel: '✨ Amenities',
      reset: '✕ Reset',
      noResults: '😔 No results for these filters.'
    },
    adventures: {
      title: 'Experience adventure',
      slogan: 'Off-road tours, horseback riding, hiking and much more',
      label: '🎢 ADVENTURES',
      searchPlaceholder: 'Search adventures...',
      available: 'adventures available',
      noResults: '😔 No results'
    },
    gastronomy: {
      title: 'Macedonian Flavors',
      slogan: 'Discover restaurants with authentic Macedonian cuisine',
      label: '🍽️ GASTRONOMY',
      searchPlaceholder: 'Search restaurant by name...',
      results: 'restaurants',
      citiesTitle: '📍 Cities',
      citiesSub: 'Select a city to filter',
      select: 'Select',
      selected: '✓ Selected'
    },
    detail: {
      aboutListing: 'About this stay',
      aboutAdventure: 'About this adventure',
      aboutGastro: 'About this restaurant',
      included: '✅ Included in price:',
      notIncluded: '❌ Not included:',
      offer: '✅ Offering:',
      noOffer: '❌ Not offering:',
      location: '📍 Location',
      bookNow: 'Book Now',
      makeReservation: '📅 Make a reservation',
      contactBtn: '✉️ Contact for reservation',
      back: '← Back',
      edit: '✏️ Edit',
      delete: '🗑️ Delete'
    },
    auth: {
      loginTitle: '👋 Welcome',
      loginSub: 'Sign in to continue',
      registerTitle: '✨ Sign up',
      registerSub: 'Create your Шетај.мк account',
      username: 'Username',
      usernameOrEmail: 'Username or E-mail',
      password: 'Password',
      email: 'E-mail',
      name: 'Full name',
      loginBtn: '🔓 Sign in',
      registerBtn: '✅ Create account',
      noAccount: "Don't have an account?",
      haveAccount: 'Already have an account?',
      authRequired: 'Sign in required',
      authRequiredMsg: 'To continue, you need to sign in.',
      loginToReserve: '🔒 Sign in to reserve'
    },
    review: {
      leaveComment: 'Leave a Comment',
      leaveReview: 'Leave a Review',
      comments: 'Comments',
      submit: '💬 Comment',
      sent: '✅ Your comment was sent successfully!'
    },
    footer: {
      ctaTitle: 'Ready for a new adventure?',
      ctaSub: 'Discover hidden gems of rural Macedonia in one click',
      ctaBtn: 'Start your journey →',
      stats: {
        listings: 'Stays',
        adventures: 'Adventures',
        restaurants: 'Restaurants',
        destinations: 'Destinations'
      },
      tagline: 'Discover the real Macedonia.<br>Book peace, experience adventure.',
      quote: '"Macedonia is a small country with a huge soul"',
      exploreTitle: 'Explore',
      regionsTitle: 'Popular regions',
      contactTitle: 'Contact',
      address: 'Skopje, Macedonia'
    },
    common: {
      loading: 'Loading...',
      save: 'Save',
      cancel: 'Cancel',
      confirm: 'Confirm',
      yes: 'Yes',
      no: 'No'
    }
  }
}

// ═══════════════════════════════════════════
// Динамички превод за scraped content (mk → en)
// ═══════════════════════════════════════════
const dynamicDict = {
  // Локации
  'Берово': 'Berovo', 'Битола': 'Bitola', 'Скопје': 'Skopje', 'Охрид': 'Ohrid',
  'Струга': 'Struga', 'Дојран': 'Dojran', 'Гевгелија': 'Gevgelija', 'Гостивар': 'Gostivar',
  'Кочани': 'Kochani', 'Кратово': 'Kratovo', 'Крива Паланка': 'Kriva Palanka',
  'Крушево': 'Krushevo', 'Куманово': 'Kumanovo', 'Маврово': 'Mavrovo', 'Пробиштип': 'Probistip',
  'Радовиш': 'Radovish', 'Ресен': 'Resen', 'Тетово': 'Tetovo', 'Штип': 'Stip',
  'Дебар': 'Debar', 'Делчево': 'Delchevo', 'Демир Капија': 'Demir Kapija', 'Демир Хисар': 'Demir Hisar',
  'Кавадарци': 'Kavadarci', 'Кичево': 'Kichevo', 'Македонски Брод': 'Makedonski Brod',
  'Македонска Каменица': 'Makedonska Kamenica', 'Неготино': 'Negotino', 'Пехчево': 'Pehchevo',
  'Прилеп': 'Prilep', 'Свети Николе': 'Sveti Nikole', 'Валандово': 'Valandovo', 'Велес': 'Veles',
  'Виница': 'Vinica', 'Вевчани': 'Vevcani', 'Злетово': 'Zletovo', 'Старо Нагоричане': 'Staro Nagoricane',
  'Македонија': 'Macedonia', 'Шар Планина': 'Shar Mountain', 'Попова Шапка': 'Popova Shapka',
  'Лозово': 'Lozovo', 'Лесново': 'Lesnovo',

  // Чести фрази (повеќе зборови — се применуваат прво)
  'Супер брз домаќин': 'Super Fast Host',
  'Супер домаќин': 'Super Host',
  'СУПЕР БРЗ ДОМАЌИН': 'SUPER FAST HOST',
  'СУПЕР ДОМАЌИН': 'SUPER HOST',
  'Се изнајмува цело сместување': 'Whole accommodation rental',
  'Цена за': 'Price for',
  'денари за': 'denars for',
  'ден/ноќевање': 'den/night',
  'ден/ноќ': 'den/night',
  'по ноќевање': 'per night',
  'Цена од': 'Price from',
  'Цена на барање': 'Price on request',
  'Контактирај го домаќинот': 'Contact the host',
  'Не е вклучено': 'Not included',
  'Вклучено во цена': 'Included in price',
  'Транспорт до сместувањето': 'Transport to accommodation',
  'Транспорт до локацијата': 'Transport to location',
  'Греење/Ладење': 'Heating/Cooling',
  'без појадок': 'without breakfast',
  'без ноќевање': 'without overnight',
  'со базен': 'with pool',
  'со базен со солена вода': 'with saltwater pool',
  'со базен, џакузи и сауна': 'with pool, jacuzzi and sauna',
  'со џакузи': 'with jacuzzi',
  'со сауна': 'with sauna',
  'во природата': 'in nature',
  'во природа': 'in nature',
  'во селото': 'in the village',
  'во селo': 'in the village',
  'во градот': 'in the city',
  'Блиску до': 'Close to',
  'на брегот на': 'on the shore of',
  'на брегот': 'on the shore',
  'Уникатна вила': 'Unique villa',
  'Уникатно сместување': 'Unique accommodation',
  'Уникатно искуство': 'Unique experience',
  'Дрвени куќички': 'Wooden cottages',
  'Дрвена куќичка': 'Wooden cottage',
  'Планински куќи': 'Mountain houses',
  'Планинска куќа': 'Mountain house',
  'Отцепена': 'Secluded', 'отцепена': 'secluded',
  'Изнајмување на': 'Rental of',
  'Изнајмување': 'Rental',
  'Апартмани во': 'Apartments in',
  'Апартмани': 'Apartments',
  'Апартман во': 'Apartment in',
  'Апартман': 'Apartment',
  'Поглед на': 'View of',
  'со поглед на': 'with view of',
  'со поглед': 'with view',
  'за семејство': 'for family',
  'за двајца': 'for two',
  'за деца': 'for children',
  'нова вила': 'new villa',
  'модерни апартмани': 'modern apartments',
  'Нови и модерни': 'New and modern',

  // Поединечни зборови
  'Вила': 'Villa', 'вила': 'villa',
  'Хотел': 'Hotel', 'хотел': 'hotel',
  'Куќа': 'House', 'куќа': 'house', 'Куќичка': 'Cottage', 'куќичка': 'cottage',
  'Соба': 'Room', 'соба': 'room',
  'Базен': 'Pool', 'базен': 'pool',
  'Сауна': 'Sauna', 'сауна': 'sauna',
  'Џакузи': 'Jacuzzi', 'џакузи': 'jacuzzi',
  'Тераса': 'Terrace', 'тераса': 'terrace',
  'Балкон': 'Balcony', 'балкон': 'balcony',
  'Кујна': 'Kitchen', 'кујна': 'kitchen',
  'Камин': 'Fireplace', 'камин': 'fireplace',
  'Паркинг': 'Parking', 'паркинг': 'parking',
  'Природа': 'Nature', 'природа': 'nature',
  'Планина': 'Mountain', 'планина': 'mountain', 'планини': 'mountains',
  'Езеро': 'Lake', 'езеро': 'lake',
  'Река': 'River', 'река': 'river',
  'Шума': 'Forest', 'шума': 'forest',
  'Село': 'Village', 'село': 'village',
  'Град': 'City', 'град': 'city',
  'Простор': 'Space', 'простор': 'space',
  'Простори': 'Rooms', 'простори': 'rooms',
  'Опрема': 'Equipment', 'опрема': 'equipment',
  'Купатило': 'Bathroom', 'купатило': 'bathroom',
  'Спална': 'Bedroom', 'спална': 'bedroom',
  'Дневна': 'Living', 'дневна': 'living',
  'Кревет': 'Bed', 'кревет': 'bed', 'Кревети': 'Beds', 'кревети': 'beds',
  'Цена': 'Price', 'цена': 'price',
  'ден': 'MKD', 'денари': 'MKD',
  'Локација': 'Location', 'локација': 'location',
  'Контакт': 'Contact', 'контакт': 'contact',
  'Адреса': 'Address', 'адреса': 'address',
  'Координати': 'Coordinates', 'координати': 'coordinates',
  'Капацитет': 'Capacity', 'капацитет': 'capacity',
  'Гости': 'Guests', 'гости': 'guests',
  'Возрасни': 'Adults', 'возрасни': 'adults',
  'Деца': 'Children', 'деца': 'children',
  'Лица': 'People', 'лица': 'people',
  'Услуги': 'Services', 'услуги': 'services',
  'Содржини': 'Content', 'содржини': 'content',
  'Околина': 'Surroundings', 'околина': 'surroundings',
  'Атракции': 'Attractions', 'атракции': 'attractions',
  'Авантура': 'Adventure', 'авантура': 'adventure',
  'Авантури': 'Adventures', 'авантури': 'adventures',
  'Тура': 'Tour', 'тура': 'tour',
  'Тури': 'Tours', 'тури': 'tours',
  'Ресторан': 'Restaurant', 'ресторан': 'restaurant',
  'Ресторани': 'Restaurants', 'ресторани': 'restaurants',
  'Кафеана': 'Tavern', 'кафеана': 'tavern',
  'Сместување': 'Accommodation', 'сместување': 'accommodation',
  'Сместувања': 'Accommodations', 'сместувања': 'accommodations',
  'Изолирано': 'Isolated', 'изолирано': 'isolated',
  'Спокојно': 'Peaceful', 'спокојно': 'peaceful',
  'Приватност': 'Privacy', 'приватност': 'privacy',
  'спокој': 'peace',
  'мир': 'peace',
  'традиционална': 'traditional', 'Традиционална': 'Traditional',
  'модерен': 'modern', 'Модерен': 'Modern',
  'модерна': 'modern',
  'нов': 'new', 'нова': 'new', 'ново': 'new',
  'стар': 'old', 'стара': 'old', 'старо': 'old',
  'голем': 'large', 'голема': 'large',
  'мал': 'small', 'мала': 'small', 'мало': 'small',
  'убав': 'beautiful', 'убава': 'beautiful',
  'најубав': 'most beautiful',
  'идеален': 'ideal', 'идеална': 'ideal',
  'идеално': 'ideal',
  'најдобар': 'best', 'најдобра': 'best',
  'и': 'and', 'или': 'or',
  'со': 'with', 'без': 'without',
  'на': 'on', 'во': 'in', 'до': 'to', 'од': 'from',
  'за': 'for'
}

// Сортирај клучеви по должина (најдолги прво) — за подобри match-ови за фрази
const sortedKeys = Object.keys(dynamicDict).sort((a, b) => b.length - a.length)

export function translateMk(text) {
  if (!text || i18nState.lang !== 'en') return text
  if (typeof text !== 'string') return text

  let result = text
  for (const mk of sortedKeys) {
    if (result.indexOf(mk) === -1) continue
    // Замени сите појавувања (литерален replace, не regex)
    const en = dynamicDict[mk]
    result = result.split(mk).join(en)
  }
  return result
}

function loadLang() {
  // ФОРСИРАНО на 'mk' (двојазичност моментално искоментирана)
  return 'mk'
  /* Оригинално:
  try {
    return localStorage.getItem(STORAGE_KEY) || 'mk'
  } catch { return 'mk' }
  */
}

export const i18nState = reactive({
  lang: loadLang()
})

export function t(key) {
  const keys = key.split('.')
  let val = translations[i18nState.lang]
  for (const k of keys) {
    if (val == null) return key
    val = val[k]
  }
  return val != null ? val : key
}

export function setLang(lang) {
  if (!translations[lang]) return
  i18nState.lang = lang
  try { localStorage.setItem(STORAGE_KEY, lang) } catch {}
}

// Vue plugin за глобален $t достап
export const i18nPlugin = {
  install(app) {
    app.config.globalProperties.$t = t
    app.config.globalProperties.$lang = i18nState
    app.config.globalProperties.$setLang = setLang
    app.config.globalProperties.$tdyn = translateMk  // за scraped content
  }
}
