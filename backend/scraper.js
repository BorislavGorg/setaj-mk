const axios = require('axios');
const cheerio = require('cheerio');

const BASE_URL = 'https://kajak.mk';
const LISTINGS_URL = `${BASE_URL}/smestuvanja/site`;

// Скрепира една страна
async function scrapePage(page) {
    const url = page === 1
        ? `${BASE_URL}/smestuvanja/site`
        : `${BASE_URL}/smestuvanja/site?Page=${page}`;

    const { data } = await axios.get(url, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 15000
    });

    const $ = cheerio.load(data);
    const pageListings = [];

    $('.card.shadow-sm').each((i, el) => {
        const card = $(el);
        const link = card.find('a[href*="/smestuvanje/"]').first();
        const img = card.find('img.card-img-top');
        const body = card.find('.card-body');

        const href = link.attr('href') || '';
        if (!href) return;

        const id = href.split('/').pop();
        const title = body.find('a.font-weight-bold').first().text().trim()
            || id.replace(/-/g, ' ');
        const image = img.attr('src') || '';
        const location = body.find('a[href*="/smestuvanja/"]').first().text().trim();
        const price = body.find('.d-flex').text().trim()
            .replace(/Разгледај/gi, '')
            .replace(/\s+/g, ' ')
            .trim();
        const badge = body.find('.badge').first().text().trim();
        const isFeatured = card.hasClass('border-warning');

        pageListings.push({
            id,
            title,
            description: title,
            location,
            price,
            badge,
            image: image.startsWith('http') ? image : `${BASE_URL}${image}`,
            url: href.startsWith('http') ? href : `${BASE_URL}${href}`,
            isFeatured,
        });
    });

    return pageListings;
}

// Скрепира сите страни ПАРАЛЕЛНО (многу побрзо)
async function scrapeListings(maxPages = 5) {
    console.log(`🚀 Паралелно скрепирање на ${maxPages} страни...`);
    const startTime = Date.now();

    // Сите страни се извршуваат истовремено
    const promises = [];
    for (let page = 1; page <= maxPages; page++) {
        promises.push(
            scrapePage(page).catch(err => {
                console.error(`❌ Страна ${page}: ${err.message}`);
                return [];
            })
        );
    }

    const allPages = await Promise.all(promises);

    // Спој ги сите со дедупликација (по ID + по title+image)
    const listings = [];
    const seenIds = new Set();
    const seenKeys = new Set();

    for (let p = 0; p < allPages.length; p++) {
        let added = 0;
        let dupes = 0;
        for (const item of allPages[p]) {
            if (seenIds.has(item.id)) {
                dupes++;
                continue;
            }
            const key = `${(item.title || '').trim().toLowerCase()}|${item.image || ''}`;
            if (seenKeys.has(key)) {
                dupes++;
                continue;
            }
            seenIds.add(item.id);
            seenKeys.add(key);
            listings.push(item);
            added++;
        }
        console.log(`  Страна ${p + 1}: +${added} (${dupes} дупликати)`);
    }

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`✅ ${listings.length} уникатни огласи за ${elapsed}s`);
    return listings;
}

async function scrapeListingDetail(url) {
    const { data } = await axios.get(url, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });

    const $ = cheerio.load(data);

    // Слики од js-slide линковите
    const images = [];
    $('.js-slick-carousel a.js-slide').each((i, el) => {
        const href = $(el).attr('href') || '';
        if (href && href.includes('cdn.kajak.mk') && !images.includes(href)) {
            images.push(href);
        }
    });
    // Fallback на og:image ако нема слики
    if (images.length === 0) {
        const ogImage = $('meta[property="og:image"]').attr('content') || '';
        if (ogImage) images.push(ogImage);
    }

    const title = $('meta[property="og:title"]').attr('content')?.replace(' - Kajak.mk', '').trim() || '';
    const description = $('meta[property="og:description"]').attr('content')?.trim() || '';
    const location = $('main a[href*="/smestuvanja/"]').first().text().trim();

    let price = '';
    $('main h3, main .lead, main .display-4').each((i, el) => {
        const text = $(el).text().trim();
        if (text.includes('ден') || text.includes('€')) {
            price = text;
            return false;
        }
    });

    const badge = $('main .badge').first().text().trim();

    // Само главната колона — col-md-9 (без sidebar со градови)
    const main9 = $('div.col-md-9').first();

    // Вклучено / Не е вклучено
    const included = [];
    const notIncluded = [];
    main9.find('div.row.my-4 div.col-md-6').each((i, col) => {
        const heading = $(col).find('h4, h3, h2').first().text().trim().toLowerCase();
        const isNot = heading.includes('не е') || heading.includes('не се');
        $(col).find('ul li').each((j, li) => {
            const text = $(li).text().trim().replace(/\s+/g, ' ');
            if (!text || text.length < 2 || text.length > 300) return;
            if (isNot) notIncluded.push(text);
            else included.push(text);
        });
    });

    // Amenities — од div.row.mb-3 > div.col-md-6.mb-2 во col-md-9
    const amenities = [];
    main9.find('div.row.mb-3 div.col-md-6.mb-2').each((i, el) => {
        const text = $(el).text().trim().replace(/\s+/g, ' ');
        if (text && text.length > 1 && text.length < 100) amenities.push(text);
    });

    // Дополнителни секции: Локација, Капацитет, Опременост, Кујна, Услуги...
    // Ги земаме сите p и ul елементи од col-md-9, надвор од row.my-4 и row.mb-3
    const sections = [];
    const seenHeadings = new Set();

    main9.find('p').each((i, el) => {
        // Прескокни ако е во included/not included или amenities
        if ($(el).closest('.row.my-4').length > 0) return;
        if ($(el).closest('.row.mb-3').length > 0) return;
        if ($(el).closest('.col-md-3').length > 0) return;

        const cls = $(el).attr('class') || '';
        if (!cls.includes('font-weight-bold') && !cls.includes('fw-bold')) return;

        const heading = $(el).text().trim().replace(/\s+/g, ' ');
        if (!heading || heading.length > 100) return;
        if (heading.toLowerCase().includes('вклучено')) return;
        if (seenHeadings.has(heading)) return;
        seenHeadings.add(heading);

        // Следна ul по овој p
        const nextUl = $(el).nextAll('ul').first();
        // Провери дека ul е директно по p (без друг bold p помеѓу)
        const nextBold = $(el).nextAll('p.font-weight-bold, p.fw-bold').first();
        if (nextBold.length && nextBold.prevAll('ul').first().is(nextUl)) return;

        const items = [];
        nextUl.find('> li').each((j, li) => {
            const liClone = $(li).clone();
            liClone.find('ul').each((k, nestedUl) => {
                const nested = $(nestedUl).find('li').map((m, x) => $(x).text().trim()).get().join(', ');
                $(nestedUl).replaceWith(' (' + nested + ')');
            });
            const text = liClone.text().trim().replace(/\s+/g, ' ');
            if (text && text.length > 1 && text.length < 500) items.push(text);
        });

        if (items.length > 0) sections.push({ heading, items });
    });

    // 📍 GPS координати од kajak.mk
    const { lat, lng } = extractKajakCoords($);

    // Check in / Check out
    let checkIn = '', checkOut = '';
    $('main *').each((i, el) => {
        const text = $(el).text().replace(/\s+/g, ' ').trim();
        if (!checkIn && /check.?in\s*[:]\s*\d/i.test(text)) {
            checkIn = text.match(/\d{1,2}:\d{2}/)?.[0] || '';
        }
        if (!checkOut && /check.?out\s*[:]\s*\d/i.test(text)) {
            checkOut = text.match(/\d{1,2}:\d{2}/)?.[0] || '';
        }
    });

    // Капацитет и кревети
    let capacity = '', beds = '';
    $('main *').each((i, el) => {
        const text = $(el).text().replace(/\s+/g, ' ').trim();
        if (!capacity && /капацитет\s*[:]\s*\d/i.test(text)) {
            capacity = text.match(/\d+/)?.[0] || '';
        }
        if (!beds && /кревет\s*[:]\s*\d/i.test(text)) {
            beds = text.match(/\d+/)?.[0] || '';
        }
    });

    return {
        title, location, description, price, badge,
        images: images.slice(0, 10),
        included, notIncluded, sections,
        checkIn, checkOut, capacity, beds, amenities,
        lat, lng
    };
}

// ═══════════════════════════════════════════════════
// АВАНТУРИ / АТРАКЦИИ
// ═══════════════════════════════════════════════════

// Скрепира една страна со авантури
async function scrapeAdventurePage(page) {
    const url = page === 1
        ? `${BASE_URL}/atrakcii/site`
        : `${BASE_URL}/atrakcii/site?Page=${page}`;

    const { data } = await axios.get(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
        timeout: 15000
    });

    const $ = cheerio.load(data);
    const pageAdventures = [];

    $('.card.shadow-sm').each((i, el) => {
        const card = $(el);
        const link = card.find('a[href*="/atrakcija/"]').first();
        const img = card.find('img.card-img-top');
        const body = card.find('.card-body');

        const href = link.attr('href') || '';
        if (!href) return;

        const id = href.split('/').pop();
        const title = body.find('a.font-weight-bold').first().text().trim()
            || id.replace(/-/g, ' ');
        const image = img.attr('src') || '';
        const location = body.find('a[href*="/atrakcii/"]').first().text().trim();
        const price = body.find('.d-flex').text().trim()
            .replace(/Разгледај/gi, '')
            .replace(/\s+/g, ' ')
            .trim();
        const badge = body.find('.badge').first().text().trim();
        const isFeatured = card.hasClass('border-warning');

        pageAdventures.push({
            id,
            title,
            description: title,
            location,
            price,
            badge,
            image: image.startsWith('http') ? image : `${BASE_URL}${image}`,
            url: href.startsWith('http') ? href : `${BASE_URL}${href}`,
            isFeatured,
        });
    });

    return pageAdventures;
}

// Скрепира сите авантури паралелно
async function scrapeAdventures(maxPages = 5) {
    console.log(`🎢 Паралелно скрепирање на ${maxPages} страни авантури...`);
    const startTime = Date.now();

    const promises = [];
    for (let page = 1; page <= maxPages; page++) {
        promises.push(
            scrapeAdventurePage(page).catch(err => {
                console.error(`❌ Авантури страна ${page}: ${err.message}`);
                return [];
            })
        );
    }
    const allPages = await Promise.all(promises);

    const adventures = [];
    const seenIds = new Set();
    const seenKeys = new Set();   // title + image како fallback dedup
    let duplicates = 0;
    for (const pageList of allPages) {
        for (const item of pageList) {
            if (seenIds.has(item.id)) {
                duplicates++;
                continue;
            }
            // Дополнителна dedup по title + image (исто содржина различен ID)
            const key = `${(item.title || '').trim().toLowerCase()}|${item.image || ''}`;
            if (seenKeys.has(key)) {
                duplicates++;
                continue;
            }
            seenIds.add(item.id);
            seenKeys.add(key);
            adventures.push(item);
        }
    }

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`✅ ${adventures.length} уникатни авантури (${duplicates} дупликати) за ${elapsed}s`);
    return adventures;
}

// Скрепира детали за една авантура
async function scrapeAdventureDetail(url) {
    const { data } = await axios.get(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });

    const $ = cheerio.load(data);

    // Слики од js-slide линковите
    const images = [];
    $('.js-slick-carousel a.js-slide').each((i, el) => {
        const href = $(el).attr('href') || '';
        if (href && href.includes('cdn.kajak.mk') && !images.includes(href)) {
            images.push(href);
        }
    });
    if (images.length === 0) {
        const ogImage = $('meta[property="og:image"]').attr('content') || '';
        if (ogImage) images.push(ogImage);
    }

    const title = $('meta[property="og:title"]').attr('content')?.replace(' - Kajak.mk', '').trim() || '';
    const description = $('meta[property="og:description"]').attr('content')?.trim() || '';
    const location = $('main a[href*="/atrakcii/"]').first().text().trim();

    let price = '';
    $('main h3, main .lead, main .display-4').each((i, el) => {
        const text = $(el).text().trim();
        if (text.includes('ден') || text.includes('€')) {
            price = text;
            return false;
        }
    });

    const badge = $('main .badge').first().text().trim();

    // Main col-md-9 (без sidebar)
    const main9 = $('div.col-md-9').first();

    // Вклучено / Не е вклучено
    const included = [];
    const notIncluded = [];
    main9.find('div.row.my-4 div.col-md-6').each((i, col) => {
        const heading = $(col).find('h4, h3, h2').first().text().trim().toLowerCase();
        const isNot = heading.includes('не е') || heading.includes('не се');
        $(col).find('ul li').each((j, li) => {
            const text = $(li).text().trim().replace(/\s+/g, ' ');
            if (!text || text.length < 2 || text.length > 300) return;
            if (isNot) notIncluded.push(text);
            else included.push(text);
        });
    });

    // Amenities картички
    const amenities = [];
    main9.find('div.row.mb-3 div.col-md-6.mb-2').each((i, el) => {
        const text = $(el).text().trim().replace(/\s+/g, ' ');
        if (text && text.length > 1 && text.length < 100) amenities.push(text);
    });

    // Дополнителни секции (Локација, Опис, итн.)
    const sections = [];
    const seenHeadings = new Set();
    main9.find('p').each((i, el) => {
        if ($(el).closest('.row.my-4').length > 0) return;
        if ($(el).closest('.row.mb-3').length > 0) return;
        if ($(el).closest('.col-md-3').length > 0) return;

        const cls = $(el).attr('class') || '';
        if (!cls.includes('font-weight-bold') && !cls.includes('fw-bold')) return;

        const heading = $(el).text().trim().replace(/\s+/g, ' ');
        if (!heading || heading.length > 100) return;
        if (heading.toLowerCase().includes('вклучено')) return;
        if (seenHeadings.has(heading)) return;
        seenHeadings.add(heading);

        const nextUl = $(el).nextAll('ul').first();
        const items = [];
        nextUl.find('> li').each((j, li) => {
            const liClone = $(li).clone();
            liClone.find('ul').each((k, nestedUl) => {
                const nested = $(nestedUl).find('li').map((m, x) => $(x).text().trim()).get().join(', ');
                $(nestedUl).replaceWith(' (' + nested + ')');
            });
            const text = liClone.text().trim().replace(/\s+/g, ' ');
            if (text && text.length > 1 && text.length < 500) items.push(text);
        });
        if (items.length > 0) sections.push({ heading, items });
    });

    // 📍 GPS координати од kajak.mk
    const { lat, lng } = extractKajakCoords($);

    return {
        title, location, description, price, badge,
        images: images.slice(0, 10),
        included, notIncluded, sections,
        amenities,
        lat, lng,
        isAdventure: true
    };
}

// ═══════════════════════════════════════════════════
// ГАСТРОНОМИЈА
// ═══════════════════════════════════════════════════

async function scrapeGastronomyPage(page) {
    const url = page === 1
        ? `${BASE_URL}/gastronomii/site`
        : `${BASE_URL}/gastronomii/site?Page=${page}`;

    const { data } = await axios.get(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
        timeout: 15000
    });

    const $ = cheerio.load(data);
    const items = [];

    $('.card.shadow-sm').each((i, el) => {
        const card = $(el);
        const link = card.find('a[href*="/gastronomija/"]').first();
        const img = card.find('img.card-img-top');
        const body = card.find('.card-body');

        const href = link.attr('href') || '';
        if (!href) return;

        const id = href.split('/').pop();
        // Naslov: пробај повеќе селектори (font-weight-bold, h5, или линк до /gastronomija/)
        let title = body.find('a.font-weight-bold').first().text().trim();
        if (!title) title = body.find('h5, h4, h3').first().text().trim();
        if (!title) title = body.find('a[href*="/gastronomija/"]').first().text().trim();
        if (!title) title = id.replace(/-/g, ' ');
        title = title.replace(/\s+/g, ' ').trim();

        const image = img.attr('src') || '';
        // Локација е "Каде во Гевгелија?" — извади го името
        let locationRaw = body.find('a[href*="/gastronomii/"]').first().text().trim();
        const locationMatch = locationRaw.match(/Каде во\s+(.+?)\??$/i);
        const location = locationMatch ? locationMatch[1].trim() : locationRaw;
        const badge = body.find('.badge').first().text().trim();
        const isFeatured = card.hasClass('border-warning');

        items.push({
            id,
            title,
            description: title,
            location,
            badge,
            image: image.startsWith('http') ? image : `${BASE_URL}${image}`,
            url: href.startsWith('http') ? href : `${BASE_URL}${href}`,
            isFeatured,
        });
    });

    return items;
}

async function scrapeGastronomies(maxPages = 5) {
    console.log(`🍽️  Паралелно скрепирање на ${maxPages} страни ресторани...`);
    const startTime = Date.now();

    const promises = [];
    for (let page = 1; page <= maxPages; page++) {
        promises.push(scrapeGastronomyPage(page).catch(err => {
            console.error(`❌ Гастро страна ${page}: ${err.message}`);
            return [];
        }));
    }
    const allPages = await Promise.all(promises);

    const items = [];
    const seenIds = new Set();
    const seenKeys = new Set();
    let dupes = 0;
    for (const pageList of allPages) {
        for (const item of pageList) {
            if (seenIds.has(item.id)) { dupes++; continue; }
            const key = `${(item.title || '').trim().toLowerCase()}|${item.image || ''}`;
            if (seenKeys.has(key)) { dupes++; continue; }
            seenIds.add(item.id);
            seenKeys.add(key);
            items.push(item);
        }
    }

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`✅ ${items.length} ресторани (${dupes} дупликати) за ${elapsed}s`);
    return items;
}

async function scrapeGastronomyDetail(url) {
    const { data } = await axios.get(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    const $ = cheerio.load(data);

    // Слики
    const images = [];
    $('.js-slick-carousel a.js-slide').each((i, el) => {
        const href = $(el).attr('href') || '';
        if (href && href.includes('cdn.kajak.mk') && !images.includes(href)) {
            images.push(href);
        }
    });
    if (images.length === 0) {
        const ogImage = $('meta[property="og:image"]').attr('content') || '';
        if (ogImage) images.push(ogImage);
    }

    const title = $('meta[property="og:title"]').attr('content')?.replace(' - Kajak.mk', '').trim() || '';
    const description = $('meta[property="og:description"]').attr('content')?.trim() || '';
    let locationRaw = $('main a[href*="/gastronomii/"]').first().text().trim();
    const locationMatch = locationRaw.match(/Каде во\s+(.+?)\??$/i);
    const location = locationMatch ? locationMatch[1].trim() : locationRaw;
    const badge = $('main .badge').first().text().trim();

    const main9 = $('div.col-md-9').first();

    // Вклучено / Не е вклучено (ако има)
    const included = [];
    const notIncluded = [];
    main9.find('div.row.my-4 div.col-md-6').each((i, col) => {
        const heading = $(col).find('h4, h3, h2').first().text().trim().toLowerCase();
        const isNot = heading.includes('не е') || heading.includes('не се');
        $(col).find('ul li').each((j, li) => {
            const text = $(li).text().trim().replace(/\s+/g, ' ');
            if (!text || text.length < 2 || text.length > 300) return;
            if (isNot) notIncluded.push(text);
            else included.push(text);
        });
    });

    // Amenities картички
    const amenities = [];
    main9.find('div.row.mb-3 div.col-md-6.mb-2').each((i, el) => {
        const text = $(el).text().trim().replace(/\s+/g, ' ');
        if (text && text.length > 1 && text.length < 100) amenities.push(text);
    });

    // Дополнителни секции
    const sections = [];
    const seen = new Set();
    main9.find('p').each((i, el) => {
        if ($(el).closest('.row.my-4').length > 0) return;
        if ($(el).closest('.row.mb-3').length > 0) return;
        if ($(el).closest('.col-md-3').length > 0) return;
        const cls = $(el).attr('class') || '';
        if (!cls.includes('font-weight-bold') && !cls.includes('fw-bold')) return;
        const heading = $(el).text().trim().replace(/\s+/g, ' ');
        if (!heading || heading.length > 100 || seen.has(heading)) return;
        if (heading.toLowerCase().includes('вклучено')) return;
        seen.add(heading);
        const nextUl = $(el).nextAll('ul').first();
        const items = [];
        nextUl.find('> li').each((j, li) => {
            const text = $(li).text().trim().replace(/\s+/g, ' ');
            if (text && text.length > 1 && text.length < 500) items.push(text);
        });
        if (items.length > 0) sections.push({ heading, items });
    });

    // Полн опис — сите параграфи (не само og:description)
    const fullDescription = [];
    main9.find('p').each((i, el) => {
        if ($(el).closest('.row.my-4').length > 0) return;
        if ($(el).closest('.row.mb-3').length > 0) return;
        if ($(el).closest('.col-md-3').length > 0) return;
        const cls = $(el).attr('class') || '';
        if (cls.includes('font-weight-bold') || cls.includes('fw-bold')) return;
        const text = $(el).text().trim().replace(/\s+/g, ' ');
        if (text && text.length > 30 && text.length < 2000) {
            if (!fullDescription.includes(text)) fullDescription.push(text);
        }
    });

    // Контакт телефони (од описот)
    const phones = [];
    const phonePattern = /\b(0\d{2}\s?\d{3}\s?\d{3}|\+389\s?\d{2}\s?\d{3}\s?\d{3})\b/g;
    fullDescription.forEach(p => {
        const matches = p.match(phonePattern);
        if (matches) matches.forEach(m => { if (!phones.includes(m)) phones.push(m); });
    });

    // 📍 Координати — kajak.mk ги става како DMS (42°01'04.3"N 22°35'34.3"E)
    // во #map[data-coordinates]. Cheerio најчесто ги декодира HTML entities,
    // ама за сигурно ги декодираме мануелно за двата случаи.
    const lat_lng = extractKajakCoords($);

    return {
        title, location, description, badge,
        images: images.slice(0, 10),
        included, notIncluded, sections,
        amenities,
        fullDescription,
        phones,
        lat: lat_lng.lat,
        lng: lat_lng.lng,
        isGastronomy: true
    };
}

// 📍 Helper: екстрахира GPS координати од kajak.mk HTML
// Формат на сајтот: DMS (degrees-minutes-seconds)
//   data-coordinates="42°01'04.3&quot;N 22°35'34.3&quot;E"
function extractKajakCoords($) {
    let raw = '';
    // 1) Прв обид — главниот #map div
    const mapDiv = $('#map[data-coordinates]');
    if (mapDiv.length) {
        raw = mapDiv.attr('data-coordinates') || '';
    }
    // 2) Fallback — било кој [data-coordinates]
    if (!raw) {
        raw = $('[data-coordinates]').first().attr('data-coordinates') || '';
    }
    if (!raw) return { lat: null, lng: null };

    // Декодирај HTML entities кои cheerio понекогаш не ги fully декодира
    const decoded = raw
        .replace(/&#039;/g, "'")
        .replace(/&apos;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&#x27;/g, "'")
        .trim();

    let lat = null, lng = null;

    // ── ФОРМАТ 1: Decimal — "42.20323957770308, 22.33554060488519" ──
    // (мора прв — поедноставен и почест на новите страни)
    const decMatch = decoded.match(/^\s*(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)\s*$/);
    if (decMatch) {
        lat = parseFloat(decMatch[1]);
        lng = parseFloat(decMatch[2]);
    } else {
        // ── ФОРМАТ 2: DMS — "42°01'04.3\"N 22°35'34.3\"E" ──
        const re = /(\d+)\s*°\s*(\d+)\s*['′]?\s*([\d.]*)\s*["″]?\s*([NS])[,\s]+(\d+)\s*°\s*(\d+)\s*['′]?\s*([\d.]*)\s*["″]?\s*([EW])/i;
        const m = decoded.match(re);
        if (m) {
            const latDeg = parseFloat(m[1]) || 0;
            const latMin = parseFloat(m[2]) || 0;
            const latSec = parseFloat(m[3]) || 0;
            const latDir = m[4].toUpperCase();
            const lngDeg = parseFloat(m[5]) || 0;
            const lngMin = parseFloat(m[6]) || 0;
            const lngSec = parseFloat(m[7]) || 0;
            const lngDir = m[8].toUpperCase();

            lat = latDeg + latMin / 60 + latSec / 3600;
            lng = lngDeg + lngMin / 60 + lngSec / 3600;
            if (latDir === 'S') lat = -lat;
            if (lngDir === 'W') lng = -lng;
        }
    }

    if (lat === null || lng === null) return { lat: null, lng: null };

    // Sanity check — Македонија е приближно 40.85-42.4°N, 20.45-23.05°E
    if (lat < 40 || lat > 43 || lng < 20 || lng > 24) {
        return { lat: null, lng: null };
    }

    return {
        lat: Math.round(lat * 1e6) / 1e6,
        lng: Math.round(lng * 1e6) / 1e6
    };
}

module.exports = {
    scrapeListings,
    scrapePage,             // ⬅ за прогресивно вчитување
    scrapeListingDetail,
    scrapeAdventures,
    scrapeAdventurePage,
    scrapeAdventureDetail,
    scrapeGastronomies,
    scrapeGastronomyPage,
    scrapeGastronomyDetail
};