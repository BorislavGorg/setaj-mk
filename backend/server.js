const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const {
    scrapeListings, scrapeListingDetail,
    scrapeAdventures, scrapeAdventureDetail,
    scrapeGastronomies, scrapeGastronomyDetail
} = require('./scraper');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Поголем limit за base64 слики

// ═══════════════════════════════════════════════════
// PERSISTENCE — чувај податоци во data.json
// ═══════════════════════════════════════════════════
const DATA_FILE = path.join(__dirname, 'data.json');

function loadData() {
    try {
        if (fs.existsSync(DATA_FILE)) {
            const raw = fs.readFileSync(DATA_FILE, 'utf8');
            return JSON.parse(raw);
        }
    } catch (e) {
        console.error('⚠️  Грешка при читање data.json:', e.message);
    }
    return null;
}

let saveTimer = null;
function saveData() {
    // Debounce — спречи многу-чести зачувувања
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
        try {
            const data = {
                users,
                userListings,
                userDetailCache,
                userAdventures,
                userAdventureCache,
                userGastronomies,
                userGastronomyCache,
                adminEdits,
                adminDeletes: Array.from(adminDeletes),
                reviewsStore,
                favoritesStore,
                coordsCache,
                amenitiesCache
            };
            fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
        } catch (e) {
            console.error('⚠️  Грешка при зачувување data.json:', e.message);
        }
    }, 500);
}

// Cache за сместувања — со loading flag за прогресивно вчитување (исто како adventures/gastro)
let cache = { data: [], timestamp: 0, loading: false, totalPages: 0 };
const CACHE_TTL = 30 * 60 * 1000;
let detailCache = {};

// User-додадени постови (со userId за ownership)
let userListings = [];
let userDetailCache = {};
let userAdventures = [];
let userAdventureCache = {};
let userGastronomies = [];
let userGastronomyCache = {};

// Admin overrides — admin може да менува/брише било кој оглас
let adminEdits = {};       // id → {title, description, price, location, ...}
let adminDeletes = new Set(); // id-овите што админ ги избришал

// Reviews / коментари
let reviewsStore = {};

// Favorites — userId → Array<{type, id, addedAt}>
let favoritesStore = {};

// 📍 Координати cache — id → {lat, lng} (или null ако нема). Перзистира во data.json
// За реални GPS позиции на главната мапа (background preload од detail страни)
let coordsCache = {};

// 🏷️ Amenities cache — id → {hasWifi, hasParking, ...} флагови за филтрите.
// Перзистира во data.json → по рестарт филтрите работат ВЕДНАШ без re-scraping.
let amenitiesCache = {};

// Users — почнуваат со hardcoded admin
let users = [
    { id: 'admin-1', username: 'admin', password: 'admin123', email: 'admin@setaj.mk', name: 'Администратор', role: 'admin' }
];
let tokens = {}; // token → userId (не се перзистира — секој рестарт треба нова најава)

// Вчитај од фајл ако постои
const persisted = loadData();
if (persisted) {
    if (persisted.users && persisted.users.length) users = persisted.users;
    if (persisted.userListings) userListings = persisted.userListings;
    if (persisted.userDetailCache) userDetailCache = persisted.userDetailCache;
    if (persisted.userAdventures) userAdventures = persisted.userAdventures;
    if (persisted.userAdventureCache) userAdventureCache = persisted.userAdventureCache;
    if (persisted.userGastronomies) userGastronomies = persisted.userGastronomies;
    if (persisted.userGastronomyCache) userGastronomyCache = persisted.userGastronomyCache;
    if (persisted.adminEdits) adminEdits = persisted.adminEdits;
    if (persisted.adminDeletes) adminDeletes = new Set(persisted.adminDeletes);
    if (persisted.reviewsStore) reviewsStore = persisted.reviewsStore;
    if (persisted.favoritesStore) favoritesStore = persisted.favoritesStore;
    if (persisted.coordsCache) coordsCache = persisted.coordsCache;
    if (persisted.amenitiesCache) amenitiesCache = persisted.amenitiesCache;
    console.log(`💾 Вчитани ${users.length} корисници, ${userListings.length + userAdventures.length + userGastronomies.length} постови, ${Object.keys(coordsCache).length} координати, ${Object.keys(amenitiesCache).length} amenities од data.json`);
}

// Осигурај дека admin секогаш постои (дури и ако data.json е стар)
if (!users.find(u => u.id === 'admin-1')) {
    users.unshift({ id: 'admin-1', username: 'admin', password: 'admin123', email: 'admin@setaj.mk', name: 'Администратор', role: 'admin' });
}

// Хелпер: провери дали user е owner на оглас
function isOwner(user, item) {
    if (!user || !item) return false;
    if (user.role === 'admin') return true;
    return item.userId === user.id;
}

// Авантури кеш
let adventuresCache = { data: [], timestamp: 0, loading: false, totalPages: 0 };
let adventureDetailCache = {};

// Гастрономија кеш
let gastronomiesCache = { data: [], timestamp: 0, loading: false, totalPages: 0 };
let gastronomyDetailCache = {}; // се исфрла на restart за нов scraper

// ═══════════════════════════════════════════════════
// АВТЕНТИКАЦИЈА
// ═══════════════════════════════════════════════════
function generateToken() {
    return 'tok_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function getUserFromToken(req) {
    const auth = req.headers.authorization || '';
    const token = auth.replace('Bearer ', '');
    const userId = tokens[token];
    if (!userId) return null;
    return users.find(u => u.id === userId);
}

function requireAdmin(req, res, next) {
    const user = getUserFromToken(req);
    if (!user || user.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'Потребни се admin привилегии' });
    }
    req.user = user;
    next();
}

// REGISTER
app.post('/api/auth/register', (req, res) => {
    const { username, password, email, name, role } = req.body;
    if (!username || !password || !email) {
        return res.status(400).json({ success: false, error: 'Недостасуваат полиња' });
    }
    if (users.find(u => u.username === username)) {
        return res.status(400).json({ success: false, error: 'Корисничкото име е зафатено' });
    }
    if (users.find(u => u.email === email)) {
        return res.status(400).json({ success: false, error: 'Е-маилот е веќе регистриран' });
    }
    // Дозволени роли при регистрација: 'user' (обичен) или 'host' (домаќин)
    const validRole = ['user', 'host'].includes(role) ? role : 'user';
    const newUser = {
        id: 'user-' + Date.now(),
        username, password, email,
        name: name || username,
        role: validRole
    };
    users.push(newUser);
    const token = generateToken();
    tokens[token] = newUser.id;
    saveData();
    console.log(`✅ Нов корисник: ${username} (${email}) [role: ${validRole}]`);
    res.json({
        success: true,
        token,
        // 🐞 BUG FIX: враќа ја вистинската role (host или user), а не хардкодирано 'user'
        user: { id: newUser.id, username, email, name: newUser.name, role: newUser.role }
    });
});

// LOGIN
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => (u.username === username || u.email === username) && u.password === password);
    if (!user) {
        return res.status(401).json({ success: false, error: 'Погрешно корисничко име или лозинка' });
    }
    const token = generateToken();
    tokens[token] = user.id;
    console.log(`🔓 Најава: ${user.username} (${user.role})`);
    res.json({
        success: true,
        token,
        user: { id: user.id, username: user.username, email: user.email, name: user.name, role: user.role }
    });
});

// ME — провери дали token е валиден
app.get('/api/auth/me', (req, res) => {
    const user = getUserFromToken(req);
    if (!user) return res.status(401).json({ success: false });
    res.json({
        success: true,
        user: { id: user.id, username: user.username, email: user.email, name: user.name, role: user.role }
    });
});

// LOGOUT
app.post('/api/auth/logout', (req, res) => {
    const auth = req.headers.authorization || '';
    const token = auth.replace('Bearer ', '');
    delete tokens[token];
    res.json({ success: true });
});

// EDIT — owner може за свои + admin за сите
app.put('/api/listing/:id', (req, res) => {
    const user = getUserFromToken(req);
    if (!user) return res.status(401).json({ success: false, error: 'Потребна е најава' });

    const id = req.params.id;
    const updates = req.body;

    // Ако е user-додаден — провери owner
    const idx = userListings.findIndex(l => l.id === id);
    if (idx !== -1) {
        if (!isOwner(user, userListings[idx])) {
            return res.status(403).json({ success: false, error: 'Немате права да го уредите овој оглас' });
        }
        Object.assign(userListings[idx], updates);
        if (userDetailCache[id]) Object.assign(userDetailCache[id], updates);
        saveData();
        console.log(`✏️  User оглас ажуриран: ${id}`);
        return res.json({ success: true, listing: userListings[idx] });
    }

    // Scraped оглас — само admin
    if (user.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'Само админ може да уредува скрепирани огласи' });
    }
    adminEdits[id] = { ...(adminEdits[id] || {}), ...updates };
    if (detailCache[id]) Object.assign(detailCache[id], updates);
    saveData();
    console.log(`✏️  Admin override: ${id}`);
    res.json({ success: true, edits: adminEdits[id] });
});

// DELETE — owner за свои + admin за сите
app.delete('/api/listing/:id', (req, res) => {
    const user = getUserFromToken(req);
    if (!user) return res.status(401).json({ success: false, error: 'Потребна е најава' });

    const id = req.params.id;

    // Провери user listings
    const userL = userListings.find(l => l.id === id);
    if (userL) {
        if (!isOwner(user, userL)) {
            return res.status(403).json({ success: false, error: 'Немате права да го избришете овој оглас' });
        }
        userListings = userListings.filter(l => l.id !== id);
        delete userDetailCache[id];
        saveData();
        console.log(`🗑️  Избришан user оглас: ${id}`);
        return res.json({ success: true, removed: 1 });
    }

    // Scraped — само admin
    if (user.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'Само админ може да брише скрепирани огласи' });
    }
    adminDeletes.add(id);
    delete adminEdits[id];
    saveData();
    console.log(`🗑️  Admin избришан: ${id}`);
    res.json({ success: true, removed: 1 });
});

// Прогресивен loader: прва страна моментално, остатокот во позадина
async function progressiveLoad(cacheObj, scrapePageFn, maxPages, label) {
    if (cacheObj.loading) return;
    cacheObj.loading = true;
    cacheObj.data = [];
    const startTime = Date.now();

    try {
        // Прва страна — синхроно, се вчитува моментално
        console.log(`⚡ ${label}: вчитувам прва страна...`);
        const firstPage = await scrapePageFn(1);
        cacheObj.data = [...firstPage];
        cacheObj.totalPages = 1;
        const firstElapsed = ((Date.now() - startTime) / 1000).toFixed(1);
        console.log(`✅ ${label}: прва страна (${firstPage.length} огласи) за ${firstElapsed}s`);

        // Остатокот — паралелно во позадина
        (async () => {
            const promises = [];
            for (let p = 2; p <= maxPages; p++) {
                promises.push(scrapePageFn(p).catch(() => []));
            }
            const restPages = await Promise.all(promises);

            // Дедупликација
            const seenIds = new Set(cacheObj.data.map(i => i.id));
            const seenKeys = new Set(cacheObj.data.map(
                i => `${(i.title || '').trim().toLowerCase()}|${i.image || ''}`
            ));

            for (const pageList of restPages) {
                for (const item of pageList) {
                    if (seenIds.has(item.id)) continue;
                    const key = `${(item.title || '').trim().toLowerCase()}|${item.image || ''}`;
                    if (seenKeys.has(key)) continue;
                    seenIds.add(item.id);
                    seenKeys.add(key);
                    cacheObj.data.push(item);
                }
            }

            cacheObj.totalPages = maxPages;
            cacheObj.loading = false;
            cacheObj.timestamp = Date.now();
            const totalElapsed = ((Date.now() - startTime) / 1000).toFixed(1);
            console.log(`🎯 ${label}: вкупно ${cacheObj.data.length} (за ${totalElapsed}s)`);
        })().catch(err => {
            console.error(`❌ ${label} background error:`, err.message);
            cacheObj.loading = false;
        });
    } catch (err) {
        console.error(`❌ ${label} first page error:`, err.message);
        cacheObj.loading = false;
        throw err;
    }
}

// 📍 Background preload на координати за главната мапа
// Scrape-уfa detail страни (батч од 6, со пауза) за да ги извади real GPS
// координати. Резултатите се кешираат во coordsCache + data.json (persistent).
let coordsPreloadRunning = { listing: false, adventure: false, gastronomy: false };

async function preloadCoords(items, scrapeFn, urlPrefix, type, label) {
    if (coordsPreloadRunning[type]) return;
    // Само ставки што немаат веќе кеширани координати
    const toFetch = items.filter(it => it.id && coordsCache[it.id] === undefined);
    if (toFetch.length === 0) return;

    coordsPreloadRunning[type] = true;
    console.log(`📍 ${label}: preload coords за ${toFetch.length} ставки...`);
    const startTime = Date.now();
    const BATCH = 6;
    let found = 0;

    try {
        for (let i = 0; i < toFetch.length; i += BATCH) {
            const batch = toFetch.slice(i, i + BATCH);
            await Promise.all(batch.map(async (it) => {
                try {
                    const detail = await scrapeFn(`${urlPrefix}/${it.id}`);
                    if (detail && typeof detail.lat === 'number' && typeof detail.lng === 'number') {
                        coordsCache[it.id] = { lat: detail.lat, lng: detail.lng };
                        found++;
                    } else {
                        coordsCache[it.id] = null;  // нема coords — да не пробува пак
                    }
                } catch {
                    coordsCache[it.id] = null;
                }
            }));
            // Мала пауза за да не го преоптовариме kajak.mk
            await new Promise(r => setTimeout(r, 250));
            // Периодично зачувување (на секои ~60 ставки)
            if (i % 60 === 0) saveData();
        }
        saveData();
        const elapsed = ((Date.now() - startTime) / 1000).toFixed(0);
        console.log(`✅ ${label}: координати готови — ${found} со GPS (за ${elapsed}s)`);
    } catch (e) {
        console.error(`❌ ${label} coords preload error:`, e.message);
    } finally {
        coordsPreloadRunning[type] = false;
    }
}

// Merge кеширани координати во листа на ставки
function mergeCoords(items) {
    return items.map(it => {
        const c = coordsCache[it.id];
        if (c && typeof c.lat === 'number') {
            return { ...it, lat: c.lat, lng: c.lng };
        }
        return it;
    });
}

// Извлекува amenity флагови + капацитет/кревети
function extractAmenities(included = [], amenities = []) {
    const all = [...included, ...amenities];
    const text = all.join(' ').toLowerCase();

    // Капацитет (Макс. Капацитет : 4)
    let maxCapacity = 0;
    let bedsCount = 0;
    for (const item of amenities) {
        const lower = item.toLowerCase();
        if (lower.includes('капацитет')) {
            const n = parseInt(item.match(/\d+/)?.[0] || '0');
            if (n > maxCapacity) maxCapacity = n;
        }
        if (lower.includes('кревет')) {
            const n = parseInt(item.match(/\d+/)?.[0] || '0');
            if (n > bedsCount) bedsCount = n;
        }
    }

    return {
        hasWifi:      /wi-fi|wifi|интернет/.test(text),
        hasParking:   /паркинг|parking/.test(text),
        hasPool:      /базен|pool/.test(text),
        hasAC:        /клима|климатиз|ладење|греење/.test(text),
        hasSauna:     /сауна|sauna/.test(text),
        hasJacuzzi:   /џакузи|jacuzzi/.test(text),
        hasKitchen:   /кујна|кухиња|kitchen/.test(text),
        isPetFriendly:/pet|миленич/.test(text),
        maxCapacity,
        bedsCount,
    };
}

// ═══════════════════════════════════════════════════════════════
// ОБЕДИНЕТ background preload за сместувања:
// од ЕДЕН detail fetch вади И amenities (за филтрите) И координати (за мапата).
// Резултатите се перзистираат во data.json → по рестарт сè работи веднаш.
// ═══════════════════════════════════════════════════════════════
let listingDetailsPreloadRunning = false;

async function preloadListingDetails() {
    if (listingDetailsPreloadRunning) return;
    // Само огласи што сè уште немаат amenities во кешот
    const toFetch = cache.data.filter(l => l.id && amenitiesCache[l.id] === undefined);
    if (toFetch.length === 0) return;

    listingDetailsPreloadRunning = true;
    const BATCH = 10;
    const startTime = Date.now();
    let ok = 0, errors = 0;
    console.log(`📊 Details preload: ${toFetch.length} огласи (amenities + координати)...`);

    try {
        for (let i = 0; i < toFetch.length; i += BATCH) {
            const batch = toFetch.slice(i, i + BATCH);
            await Promise.all(batch.map(async (listing) => {
                try {
                    let d = detailCache[listing.id];
                    if (!d) {
                        const url = listing.url || `https://kajak.mk/smestuvanje/${listing.id}`;
                        d = await scrapeListingDetail(url);
                        detailCache[listing.id] = d;
                    }
                    // 🏷️ Amenities флагови (за филтрите)
                    const flags = extractAmenities(d.included, d.amenities);
                    amenitiesCache[listing.id] = flags;
                    listing.amenities = flags;
                    // 📍 Координати (за мапата) — од истиот fetch, без двојно scraping
                    if (typeof d.lat === 'number' && typeof d.lng === 'number') {
                        coordsCache[listing.id] = { lat: d.lat, lng: d.lng };
                    } else if (coordsCache[listing.id] === undefined) {
                        coordsCache[listing.id] = null;
                    }
                    ok++;
                } catch (e) {
                    // null = „пробано, не успеа" — нема бескрајни повторувања
                    amenitiesCache[listing.id] = null;
                    errors++;
                }
            }));
            const done = Math.min(i + BATCH, toFetch.length);
            console.log(`📊 Details: ${done}/${toFetch.length} (${Math.round(done / toFetch.length * 100)}%)`);
            if (i % 100 === 0) saveData();   // периодично зачувување
            await new Promise(r => setTimeout(r, 120));
        }
        saveData();
        const elapsed = ((Date.now() - startTime) / 1000).toFixed(0);
        console.log(`✅ Details preload: ${ok} успешни, ${errors} грешки (за ${elapsed}s)`);
    } finally {
        listingDetailsPreloadRunning = false;
    }
}

// Merge на кешираните amenities во листата (како mergeCoords, но за флаговите)
function mergeAmenities(items) {
    return items.map(it => {
        if (it.amenities) return it;                       // веќе има (user пост или свежо)
        const a = amenitiesCache[it.id];
        if (a && typeof a === 'object') return { ...it, amenities: a };
        return it;
    });
}

app.get('/api/listings', async (req, res) => {
    try {
        const now = Date.now();
        const isExpired = !cache.timestamp || now - cache.timestamp > CACHE_TTL;

        // 🚀 ПРОГРЕСИВНО вчитување (исто како adventures/gastronomies):
        //   1) Прва страна синхроно → корисникот веднаш ги гледа првите 25 огласи
        //   2) Останатите 79 страни паралелно во позадина → frontend полл-ира
        //   3) При expired cache → освежи во позадина, врати го стариот веднаш
        if (cache.data.length === 0 && !cache.loading) {
            const { scrapePage } = require('./scraper');
            await progressiveLoad(cache, scrapePage, 80, '🏡 Сместувања');
        } else if (isExpired && !cache.loading) {
            const { scrapePage } = require('./scraper');
            progressiveLoad(cache, scrapePage, 80, '🏡 Сместувања');  // без await — позадина
        }

        // Комбинирај user-додадени со скрепирани (user-те се прикажуваат прво)
        let allListings = [...userListings, ...cache.data];

        // Примени admin брисувања и измени
        allListings = allListings
            .filter(l => !adminDeletes.has(l.id))
            .map(l => adminEdits[l.id] ? { ...l, ...adminEdits[l.id] } : l);

        // 🏷️ Merge amenities (за филтрите) + 📍 координати (за мапата) од кеш
        allListings = mergeAmenities(allListings);
        allListings = mergeCoords(allListings);

        // 🚀 ЕДЕН обединет background job: amenities + координати од ист detail fetch.
        // Се стартува на секое барање (guard flag внатре) → работи и по TTL refresh
        // и по рестарт, не само на првото барање.
        if (!cache.loading && cache.data.length > 0) {
            preloadListingDetails().catch(console.error);
        }

        res.json({
            success: true,
            count: allListings.length,
            listings: allListings,
            isLoading: cache.loading,  // ⬅ frontend полл-ира додека е true
            // true додека background job-от уште вади amenities → frontend полл-ира
            amenitiesLoading: listingDetailsPreloadRunning ||
                (cache.data.length > 0 && cache.data.some(l => amenitiesCache[l.id] === undefined))
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Додавање ново сместување (треба да е host или admin)
app.post('/api/add-listing', (req, res) => {
    try {
        const user = getUserFromToken(req);
        if (!user) {
            return res.status(401).json({ success: false, error: 'Потребна е најава' });
        }
        if (user.role !== 'host' && user.role !== 'admin') {
            return res.status(403).json({ success: false, error: 'Само домаќини и админи можат да додаваат постови' });
        }

        const data = req.body;
        if (!data.title || !data.location || !data.images || data.images.length === 0) {
            return res.status(400).json({ success: false, error: 'Недостасуваат задолжителни полиња' });
        }

        // Генерирај ID од насловот
        const id = 'user-' + Date.now() + '-' + data.title
            .toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^a-zа-ш0-9-]/gi, '')
            .slice(0, 50);

        // Создај оглас за листата
        const listing = {
            id,
            title: data.title,
            description: data.description || data.title,
            location: data.location,
            price: data.price,
            badge: data.badge || '',
            image: data.images[0], // Прва слика е thumbnail
            url: '',
            isFeatured: !!data.isFeatured,
            isUserAdded: true,
            userId: user.id,
            userName: user.name,
            createdAt: new Date().toISOString(),
            amenities: data.amenities || {}
        };

        // Создај детали
        const detail = {
            title: data.title,
            location: data.location,
            description: data.description || '',
            price: data.price,
            badge: data.badge || '',
            images: data.images,
            included: data.included || [],
            notIncluded: data.notIncluded || [],
            sections: [],
            checkIn: data.checkIn || '',
            checkOut: data.checkOut || '',
            capacity: data.capacity ? String(data.capacity) : '',
            beds: data.beds ? String(data.beds) : '',
            amenities: buildAmenityTexts(data.amenities, data.capacity, data.beds, data.checkIn, data.checkOut),
            lat: null,
            lng: null,
            userId: user.id,
            userName: user.name
        };

        userListings.unshift(listing);
        userDetailCache[id] = detail;

        saveData();
        console.log(`✅ Ново сместување: ${data.title} (${id}) од ${user.username}`);
        res.json({ success: true, id, message: 'Сместувањето е успешно додадено!' });
    } catch (err) {
        console.error('Грешка при додавање:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// Додај авантура (треба да е host или admin)
app.post('/api/add-adventure', (req, res) => {
    try {
        const user = getUserFromToken(req);
        if (!user) return res.status(401).json({ success: false, error: 'Потребна е најава' });
        if (user.role !== 'host' && user.role !== 'admin') {
            return res.status(403).json({ success: false, error: 'Само домаќини можат да додаваат' });
        }

        const data = req.body;
        if (!data.title || !data.location || !data.images || data.images.length === 0) {
            return res.status(400).json({ success: false, error: 'Недостасуваат полиња' });
        }

        const id = 'user-adv-' + Date.now() + '-' + data.title
            .toLowerCase().replace(/\s+/g, '-').replace(/[^a-zа-ш0-9-]/gi, '').slice(0, 50);

        const adventure = {
            id, title: data.title, description: data.description || data.title,
            location: data.location, price: data.price || '', badge: data.badge || '',
            image: data.images[0], url: '', isFeatured: !!data.isFeatured,
            isUserAdded: true, userId: user.id, userName: user.name,
            createdAt: new Date().toISOString()
        };

        const detail = {
            title: data.title, location: data.location, description: data.description || '',
            price: data.price || '', badge: data.badge || '', images: data.images,
            included: data.included || [], notIncluded: data.notIncluded || [],
            sections: [], amenities: [], lat: null, lng: null,
            isAdventure: true, userId: user.id, userName: user.name
        };

        userAdventures.unshift(adventure);
        userAdventureCache[id] = detail;
        saveData();
        console.log(`✅ Нова авантура: ${data.title} (${id}) од ${user.username}`);
        res.json({ success: true, id });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Додај гастрономија (треба да е host или admin)
app.post('/api/add-gastronomy', (req, res) => {
    try {
        const user = getUserFromToken(req);
        if (!user) return res.status(401).json({ success: false, error: 'Потребна е најава' });
        if (user.role !== 'host' && user.role !== 'admin') {
            return res.status(403).json({ success: false, error: 'Само домаќини можат да додаваат' });
        }

        const data = req.body;
        if (!data.title || !data.location || !data.images || data.images.length === 0) {
            return res.status(400).json({ success: false, error: 'Недостасуваат полиња' });
        }

        const id = 'user-gas-' + Date.now() + '-' + data.title
            .toLowerCase().replace(/\s+/g, '-').replace(/[^a-zа-ш0-9-]/gi, '').slice(0, 50);

        const gastronomy = {
            id, title: data.title, description: data.description || data.title,
            location: data.location, badge: data.badge || '',
            image: data.images[0], url: '', isFeatured: !!data.isFeatured,
            isUserAdded: true, userId: user.id, userName: user.name,
            createdAt: new Date().toISOString()
        };

        const detail = {
            title: data.title, location: data.location, description: data.description || '',
            badge: data.badge || '', images: data.images,
            included: data.included || [], notIncluded: data.notIncluded || [],
            sections: [], amenities: [], fullDescription: [], phones: data.phones || [],
            lat: null, lng: null, isGastronomy: true,
            userId: user.id, userName: user.name
        };

        userGastronomies.unshift(gastronomy);
        userGastronomyCache[id] = detail;
        saveData();
        console.log(`✅ Нов ресторан: ${data.title} (${id}) од ${user.username}`);
        res.json({ success: true, id });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ═══════════════════════════════════════════════════
// FAVORITES (Омилени)
// ═══════════════════════════════════════════════════

// Земи омилени
app.get('/api/favorites', (req, res) => {
    const user = getUserFromToken(req);
    if (!user) return res.status(401).json({ success: false, error: 'Потребна е најава' });
    res.json({ success: true, favorites: favoritesStore[user.id] || [] });
});

// Додај во омилени
app.post('/api/favorites', (req, res) => {
    const user = getUserFromToken(req);
    if (!user) return res.status(401).json({ success: false, error: 'Потребна е најава' });
    const { type, id, snapshot } = req.body;
    if (!type || !id) return res.status(400).json({ success: false, error: 'Недостасуваат полиња' });

    if (!favoritesStore[user.id]) favoritesStore[user.id] = [];
    // Спречи дупликати
    const exists = favoritesStore[user.id].find(f => f.type === type && f.id === id);
    if (!exists) {
        favoritesStore[user.id].push({
            type, id,
            snapshot: snapshot || null,  // мала копија: {title, image, location, price}
            addedAt: new Date().toISOString()
        });
        saveData();
    }
    res.json({ success: true, count: favoritesStore[user.id].length });
});

// Тргни од омилени
app.delete('/api/favorites/:type/:id', (req, res) => {
    const user = getUserFromToken(req);
    if (!user) return res.status(401).json({ success: false, error: 'Потребна е најава' });
    const { type, id } = req.params;
    if (!favoritesStore[user.id]) {
        return res.json({ success: true, count: 0 });
    }
    favoritesStore[user.id] = favoritesStore[user.id].filter(f => !(f.type === type && f.id === id));
    saveData();
    res.json({ success: true, count: favoritesStore[user.id].length });
});

// PROFILE — мои постови (треба најава)
app.get('/api/profile/posts', (req, res) => {
    const user = getUserFromToken(req);
    if (!user) return res.status(401).json({ success: false, error: 'Потребна е најава' });

    const myListings = userListings.filter(l => l.userId === user.id);
    const myAdventures = userAdventures.filter(a => a.userId === user.id);
    const myGastronomies = userGastronomies.filter(g => g.userId === user.id);

    res.json({
        success: true,
        listings: myListings,
        adventures: myAdventures,
        gastronomies: myGastronomies,
        total: myListings.length + myAdventures.length + myGastronomies.length
    });
});

// EDIT/DELETE авантура и гастрономија (само owner или admin)
app.put('/api/adventure/:id', (req, res) => {
    const user = getUserFromToken(req);
    if (!user) return res.status(401).json({ success: false, error: 'Потребна е најава' });
    const id = req.params.id;
    const idx = userAdventures.findIndex(a => a.id === id);
    if (idx !== -1) {
        if (!isOwner(user, userAdventures[idx])) {
            return res.status(403).json({ success: false, error: 'Немате права' });
        }
        Object.assign(userAdventures[idx], req.body);
        if (userAdventureCache[id]) Object.assign(userAdventureCache[id], req.body);
        saveData();
        return res.json({ success: true });
    }
    // Scraped адвентура — само admin
    if (user.role !== 'admin') return res.status(403).json({ success: false, error: 'Само админ' });
    adminEdits[id] = { ...(adminEdits[id] || {}), ...req.body };
    if (adventureDetailCache[id]) Object.assign(adventureDetailCache[id], req.body);
    saveData();
    res.json({ success: true });
});

app.delete('/api/adventure/:id', (req, res) => {
    const user = getUserFromToken(req);
    if (!user) return res.status(401).json({ success: false, error: 'Потребна е најава' });
    const id = req.params.id;
    const adv = userAdventures.find(a => a.id === id);
    if (adv) {
        if (!isOwner(user, adv)) return res.status(403).json({ success: false, error: 'Немате права' });
        userAdventures = userAdventures.filter(a => a.id !== id);
        delete userAdventureCache[id];
        saveData();
        return res.json({ success: true });
    }
    if (user.role !== 'admin') return res.status(403).json({ success: false, error: 'Само админ' });
    adminDeletes.add(id);
    saveData();
    res.json({ success: true });
});

app.put('/api/gastronomy/:id', (req, res) => {
    const user = getUserFromToken(req);
    if (!user) return res.status(401).json({ success: false, error: 'Потребна е најава' });
    const id = req.params.id;
    const idx = userGastronomies.findIndex(g => g.id === id);
    if (idx !== -1) {
        if (!isOwner(user, userGastronomies[idx])) {
            return res.status(403).json({ success: false, error: 'Немате права' });
        }
        Object.assign(userGastronomies[idx], req.body);
        if (userGastronomyCache[id]) Object.assign(userGastronomyCache[id], req.body);
        saveData();
        return res.json({ success: true });
    }
    if (user.role !== 'admin') return res.status(403).json({ success: false, error: 'Само админ' });
    adminEdits[id] = { ...(adminEdits[id] || {}), ...req.body };
    if (gastronomyDetailCache[id]) Object.assign(gastronomyDetailCache[id], req.body);
    saveData();
    res.json({ success: true });
});

app.delete('/api/gastronomy/:id', (req, res) => {
    const user = getUserFromToken(req);
    if (!user) return res.status(401).json({ success: false, error: 'Потребна е најава' });
    const id = req.params.id;
    const gas = userGastronomies.find(g => g.id === id);
    if (gas) {
        if (!isOwner(user, gas)) return res.status(403).json({ success: false, error: 'Немате права' });
        userGastronomies = userGastronomies.filter(g => g.id !== id);
        delete userGastronomyCache[id];
        saveData();
        return res.json({ success: true });
    }
    if (user.role !== 'admin') return res.status(403).json({ success: false, error: 'Само админ' });
    adminDeletes.add(id);
    saveData();
    res.json({ success: true });
});

// Хелпер: создава amenities низа од флагови
function buildAmenityTexts(flags = {}, capacity, beds, checkIn, checkOut) {
    const list = [];
    if (capacity) list.push(`Макс. Капацитет : ${capacity}`);
    if (beds) list.push(`Кревети : ${beds}`);
    if (checkIn) list.push(`Check In : ${checkIn}`);
    if (checkOut) list.push(`Check Out : ${checkOut}`);
    if (flags.hasAC) list.push('Климатизирано');
    if (flags.hasParking) list.push('Паркинг');
    if (flags.hasWifi) list.push('Wi-Fi');
    if (flags.hasPool) list.push('Базен');
    if (flags.hasSauna) list.push('Сауна');
    if (flags.hasJacuzzi) list.push('Џакузи');
    if (flags.hasKitchen) list.push('Кујна');
    if (flags.isPetFriendly) list.push('Pet Friendly');
    return list;
}

app.post('/api/booking', (req, res) => {
    console.log('Нова резервација:', req.body);
    res.json({ success: true, message: 'Резервацијата е примена!' });
});

app.get('/api/listing/:id', async (req, res) => {
    try {
        const id = req.params.id;

        // Ако админ го избришал
        if (adminDeletes.has(id)) {
            return res.status(404).json({ success: false, error: 'Огласот е избришан' });
        }

        let listing = null;

        // Прво провери дали е user-додаден
        if (userDetailCache[id]) {
            listing = userDetailCache[id];
        } else {
            if (!detailCache[id]) {
                const url = `https://kajak.mk/smestuvanje/${id}`;
                detailCache[id] = await scrapeListingDetail(url);
            }
            listing = detailCache[id];
        }

        // Примени admin измени
        if (adminEdits[id]) {
            listing = { ...listing, ...adminEdits[id] };
        }

        res.json({ success: true, listing });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ═══════════════════════════════════════════════════
// АВАНТУРИ ENDPOINTS
// ═══════════════════════════════════════════════════
app.get('/api/adventures', async (req, res) => {
    try {
        const now = Date.now();
        const isExpired = !adventuresCache.timestamp || now - adventuresCache.timestamp > CACHE_TTL;

        // 🚀 PRODUCTION: повлечи СИТЕ страни (kajak.mk има ~20 страни авантури)
        if (adventuresCache.data.length === 0 && !adventuresCache.loading) {
            const { scrapeAdventurePage } = require('./scraper');
            await progressiveLoad(adventuresCache, scrapeAdventurePage, 30, '🎢 Авантури');
        } else if (isExpired && !adventuresCache.loading) {
            // Cache expired — refresh во позадина, врати стар кеш веднаш
            const { scrapeAdventurePage } = require('./scraper');
            progressiveLoad(adventuresCache, scrapeAdventurePage, 30, '🎢 Авантури');
        }

        let allAdventures = [...userAdventures, ...adventuresCache.data];
        allAdventures = allAdventures
            .filter(a => !adminDeletes.has(a.id))
            .map(a => adminEdits[a.id] ? { ...a, ...adminEdits[a.id] } : a);

        // 📍 Merge реални координати + стартуваj preload во позадина
        allAdventures = mergeCoords(allAdventures);
        if (!adventuresCache.loading && adventuresCache.data.length > 0) {
            const { scrapeAdventureDetail } = require('./scraper');
            preloadCoords(adventuresCache.data, scrapeAdventureDetail, 'https://kajak.mk/atrakcija', 'adventure', '🎢 Авантури')
                .catch(() => {});
        }

        res.json({
            success: true,
            count: allAdventures.length,
            adventures: allAdventures,
            isLoading: adventuresCache.loading
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.get('/api/adventure/:id', async (req, res) => {
    try {
        const id = req.params.id;
        if (adminDeletes.has(id)) {
            return res.status(404).json({ success: false, error: 'Избришан' });
        }
        // Прво user-додаден
        if (userAdventureCache[id]) {
            let item = userAdventureCache[id];
            if (adminEdits[id]) item = { ...item, ...adminEdits[id] };
            return res.json({ success: true, adventure: item });
        }
        if (!adventureDetailCache[id]) {
            const url = `https://kajak.mk/atrakcija/${id}`;
            adventureDetailCache[id] = await scrapeAdventureDetail(url);
        }
        let item = adventureDetailCache[id];
        if (adminEdits[id]) item = { ...item, ...adminEdits[id] };
        res.json({ success: true, adventure: item });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ═══════════════════════════════════════════════════
// ГАСТРОНОМИЈА ENDPOINTS
// ═══════════════════════════════════════════════════
app.get('/api/gastronomies', async (req, res) => {
    try {
        const now = Date.now();
        const isExpired = !gastronomiesCache.timestamp || now - gastronomiesCache.timestamp > CACHE_TTL;

        // 🚀 PRODUCTION: повлечи СИТЕ страни (kajak.mk има ~30 страни гастро)
        if (gastronomiesCache.data.length === 0 && !gastronomiesCache.loading) {
            const { scrapeGastronomyPage } = require('./scraper');
            await progressiveLoad(gastronomiesCache, scrapeGastronomyPage, 40, '🍽️  Гастро');
        } else if (isExpired && !gastronomiesCache.loading) {
            const { scrapeGastronomyPage } = require('./scraper');
            progressiveLoad(gastronomiesCache, scrapeGastronomyPage, 40, '🍽️  Гастро');
        }

        let allGastronomies = [...userGastronomies, ...gastronomiesCache.data];
        allGastronomies = allGastronomies
            .filter(g => !adminDeletes.has(g.id))
            .map(g => adminEdits[g.id] ? { ...g, ...adminEdits[g.id] } : g);

        // 📍 Merge реални координати + стартуваj preload во позадина
        allGastronomies = mergeCoords(allGastronomies);
        if (!gastronomiesCache.loading && gastronomiesCache.data.length > 0) {
            const { scrapeGastronomyDetail } = require('./scraper');
            preloadCoords(gastronomiesCache.data, scrapeGastronomyDetail, 'https://kajak.mk/gastronomija', 'gastronomy', '🍽️ Гастро')
                .catch(() => {});
        }

        res.json({
            success: true,
            count: allGastronomies.length,
            gastronomies: allGastronomies,
            isLoading: gastronomiesCache.loading
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.get('/api/gastronomy/:id', async (req, res) => {
    try {
        const id = req.params.id;
        if (adminDeletes.has(id)) {
            return res.status(404).json({ success: false, error: 'Избришан' });
        }
        if (userGastronomyCache[id]) {
            let item = userGastronomyCache[id];
            if (adminEdits[id]) item = { ...item, ...adminEdits[id] };
            return res.json({ success: true, gastronomy: item });
        }
        if (!gastronomyDetailCache[id]) {
            const url = `https://kajak.mk/gastronomija/${id}`;
            gastronomyDetailCache[id] = await scrapeGastronomyDetail(url);
        }
        let item = gastronomyDetailCache[id];
        if (adminEdits[id]) item = { ...item, ...adminEdits[id] };
        res.json({ success: true, gastronomy: item });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ═══════════════════════════════════════════════════
// СТАТИСТИКИ за footer
// ═══════════════════════════════════════════════════
app.get('/api/stats', (req, res) => {
    const listings = (cache.data || []).length + userListings.length;
    const adventures = adventuresCache.data.length;
    const gastronomies = gastronomiesCache.data.length;

    // Уникатни локации од сите 3 категории
    const locations = new Set();
    (cache.data || []).forEach(l => { if (l.location) locations.add(l.location.toLowerCase().trim()); });
    adventuresCache.data.forEach(a => { if (a.location) locations.add(a.location.toLowerCase().trim()); });
    gastronomiesCache.data.forEach(g => { if (g.location) locations.add(g.location.toLowerCase().trim()); });

    res.json({
        success: true,
        listings,
        adventures,
        gastronomies,
        locations: locations.size
    });
});

// ═══════════════════════════════════════════════════
// КОМЕНТАРИ / РЕЦЕНЗИИ
// ═══════════════════════════════════════════════════
app.get('/api/reviews/:type/:itemId', (req, res) => {
    const { type, itemId } = req.params;
    const key = `${type}:${itemId}`;
    res.json({
        success: true,
        reviews: reviewsStore[key] || []
    });
});

app.post('/api/reviews', (req, res) => {
    try {
        const { type, itemId, name, email, comment } = req.body;
        if (!type || !itemId || !name || !email || !comment) {
            return res.status(400).json({ success: false, error: 'Недостасуваат полиња' });
        }
        const key = `${type}:${itemId}`;
        if (!reviewsStore[key]) reviewsStore[key] = [];
        reviewsStore[key].unshift({
            name: String(name).trim(),
            email: String(email).trim(),
            comment: String(comment).trim(),
            date: new Date().toISOString()
        });
        saveData();
        console.log(`💬 Нов коментар за ${type}/${itemId} од ${name}`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.get('/api/debug/:id', async (req, res) => {
    const url = `https://kajak.mk/smestuvanje/${req.params.id}`;
    const { data } = await axios.get(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    const fs = require('fs');
    fs.writeFileSync('debug-detail.html', data);
    res.json({ saved: true, length: data.length });
});

app.listen(3000, () => console.log('Backend работи на http://localhost:3000'));
