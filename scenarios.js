'use strict';

// ─── ВСПОМОГАТЕЛЬНЫЕ ──────────────────────────────────────────────────────────
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function rnd(mn, mx) { return Math.floor(Math.random() * (mx - mn + 1)) + mn; }
function fmt(n, cur) {
  const s = cur === 'RUB' ? '₽' : cur === 'USD' ? '$' : '€';
  return s + Math.abs(Math.round(n)).toLocaleString('ru');
}

// ─── 10 СЦЕНАРИЕВ ─────────────────────────────────────────────────────────────
const SCENARIO_TEMPLATES = [
  // ── 1. Смартфоны → Германия ──────────────────────────────────────────────
  {
    id: 'elec_de', icon: '📱',
    title: 'Экспорт смартфонов в Германию',
    goods: 'Смартфоны {model}', unit: 'шт.',
    hsCode: '8517.12.00',
    currency: 'EUR',
    exporterCountry: 'Россия 🇷🇺', importerCountry: 'Германия 🇩🇪',
    context: 'Российский производитель электроники ведёт переговоры с немецким дистрибьютором о поставке партии смартфонов на европейский рынок.',
    baseQtyOptions: [300, 400, 500, 600],
    basePriceOptions: [220, 240, 260],
    modelOptions: ['X Pro 256GB', 'Ultra 512GB', 'Lite Plus 128GB'],
    exporter: {
      costPct: [0.65, 0.70], // себестоимость как % от базовой цены
      certOptions: ['CE маркировка', 'RoHS', 'FCC'],
      certs: ['CE маркировка ✅', 'RoHS ✅'],
      stockDays: [14, 21, 28], // дни до готовности к отгрузке
      capacityPct: [0.85, 0.95], // загрузка производства
      cashFlowNote: 'Кассовый дефицит: предыдущая поставка ещё не оплачена. Нужен аванс.',
      minPricePct: [0.80, 0.85],
      batnaPricePct: [0.79, 0.82],
      batnaDesc: 'Продать партию дистрибьютору в Польше за {batnaPrice}/шт.',
      hiddenGoal: 'Получить аванс ≥ 30% при подписании',
      hiddenGoalKey: 'prepay_gte_30',
      weaknesses: ['Кассовый дефицит (нужен аванс)', 'Производство загружено на 90%', 'Склад — только 14 дней запаса'],
    },
    importer: {
      maxPricePct: [0.95, 1.00],
      batnaPricePct: [0.92, 0.98],
      batnaDesc: 'Купить аналог у тайваньского поставщика за {batnaPrice}/шт.',
      budgetNote: 'Бюджет на закупку утверждён: {maxPrice}/шт. максимум. Превышение требует согласования с советом директоров.',
      demandNote: 'Клиенты требуют поставку в сезон (через 45 дней). Задержка = потеря полки.',
      certRequired: ['CE маркировка', 'RoHS'],
      hiddenGoal: 'Получить гарантию возврата ≥ 5% (защита от непроданных остатков)',
      hiddenGoalKey: 'return_gte_5',
      weaknesses: ['Жёсткий дедлайн 45 дней', 'Бюджет ограничен', 'Нет альтернативного поставщика с нужным сроком'],
    },
    refs: [
      { label: 'ТН ВЭД 8517', url: 'https://www.alta.ru/tnved/8517/', note: 'Ставки пошлин на телефоны' },
      { label: 'CE маркировка — EUR-Lex', url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32014L0053', note: 'Директива о радиооборудовании' },
      { label: 'Incoterms 2020 — ICC', url: 'https://iccwbo.org/business-solutions/incoterms-rules/incoterms-2020/', note: 'Официальные правила ICC' },
    ],
  },

  // ── 2. Пшеница → ОАЭ ─────────────────────────────────────────────────────
  {
    id: 'grain_ae', icon: '🌾',
    title: 'Экспорт пшеницы в ОАЭ',
    goods: 'Пшеница {model}', unit: 'т.',
    hsCode: '1001.99.00',
    currency: 'USD',
    exporterCountry: 'Россия 🇷🇺', importerCountry: 'ОАЭ 🇦🇪',
    context: 'Российский агроэкспортёр и дубайская зерновая компания обсуждают поставку пшеницы. Мировые цены на зерно волатильны — оба хотят зафиксировать условия до изменения конъюнктуры.',
    baseQtyOptions: [20000, 30000, 50000],
    basePriceOptions: [230, 245, 260],
    modelOptions: ['3 класс (протеин 12.5%)', '4 класс (протеин 11%)', '2 класс (протеин 14%)'],
    exporter: {
      costPct: [0.75, 0.82],
      certOptions: ['Фитосанитарный сертификат', 'Сертификат качества SGS', 'Декларация о соответствии'],
      certs: ['Фитосанитарный сертификат ✅', 'Сертификат качества SGS ✅'],
      stockDays: [7, 14],
      capacityPct: [0.70, 0.90],
      cashFlowNote: 'Квоты на экспорт исчерпываются в конце квартала. Срочность в интересах экспортёра.',
      minPricePct: [0.88, 0.92],
      batnaPricePct: [0.86, 0.90],
      batnaDesc: 'Поставить турецкому покупателю по {batnaPrice}/т. (уже есть LOI).',
      hiddenGoal: 'Заключить контракт минимум на 2 года',
      hiddenGoalKey: 'contract_gte_2y',
      weaknesses: ['Квоты ФТС закрываются через 3 недели', 'Порт Новороссийск перегружен', 'Цена на фрахт выросла'],
    },
    importer: {
      maxPricePct: [1.05, 1.12],
      batnaPricePct: [1.02, 1.08],
      batnaDesc: 'Купить французскую пшеницу по {batnaPrice}/т. (предложение действует 10 дней).',
      budgetNote: 'Государственный контракт с Минпродовольствия ОАЭ: поставка должна быть до 15-го числа следующего месяца.',
      demandNote: 'Требуется фитосертификат и протокол испытаний на микотоксины. Без них груз развернут на границе.',
      certRequired: ['Фитосанитарный сертификат', 'Анализ на микотоксины'],
      hiddenGoal: 'Зафиксировать цену на весь срок контракта (без ценовых формул)',
      hiddenGoalKey: 'fixed_price',
      weaknesses: ['Госконтракт с жёстким дедлайном', 'BATNA дороже на 10%', 'Требования по сертификатам сложные'],
    },
    refs: [
      { label: 'Зерновые — ФТС России', url: 'https://customs.gov.ru/', note: 'Квоты и пошлины на экспорт зерна' },
      { label: 'GASC — тендеры ОАЭ', url: 'https://www.gasc.gov.eg/', note: 'Госзакупки зерна MENA-региона' },
      { label: 'Фитосанитарный контроль ФГБУ', url: 'https://fsvps.gov.ru/', note: 'Россельхознадзор — сертификаты' },
    ],
  },

  // ── 3. Станки CNC ← Германия ─────────────────────────────────────────────
  {
    id: 'machinery_de', icon: '⚙️',
    title: 'Импорт станков CNC из Германии',
    goods: 'Токарные станки {model}', unit: 'шт.',
    hsCode: '8457.10.10',
    currency: 'EUR',
    exporterCountry: 'Германия 🇩🇪', importerCountry: 'Россия 🇷🇺',
    context: 'Немецкий производитель станков и российский машиностроительный завод. Завод уже работает со старой линией оборудования — остановка производства для замены критична.',
    baseQtyOptions: [3, 4, 5],
    basePriceOptions: [80000, 85000, 92000],
    modelOptions: ['CNC BT-3000', 'CNC BT-5000', 'CNC HeavyCut X2'],
    exporter: {
      costPct: [0.58, 0.65],
      certOptions: ['CE', 'ISO 9001', 'TÜV Rheinland'],
      certs: ['CE ✅', 'ISO 9001:2015 ✅', 'TÜV Rheinland ✅'],
      stockDays: [60, 90, 120],
      capacityPct: [0.95, 1.0],
      cashFlowNote: 'Производственная очередь: ближайшая свободная дата — через 3 месяца.',
      minPricePct: [0.82, 0.88],
      batnaPricePct: [0.87, 0.92],
      batnaDesc: 'Поставить польскому заводу по {batnaPrice}/шт. (договор почти готов).',
      hiddenGoal: 'Согласовать EXW или FCA (без организации доставки в РФ)',
      hiddenGoalKey: 'incoterms_exw_fca',
      weaknesses: ['Длинный цикл производства', 'Польский клиент давит на сроки', 'Доставка в РФ — логистически сложна'],
    },
    importer: {
      maxPricePct: [1.10, 1.18],
      batnaPricePct: [0.92, 0.98],
      batnaDesc: 'Купить аналог у Jiangsu Heavy Industry (КНР) по {batnaPrice}/шт. — качество хуже, гарантия 1 год.',
      budgetNote: 'Инвестиционный бюджет утверждён советом директоров: {maxPrice}/шт. жёсткий потолок.',
      demandNote: 'Старая линия выходит из строя через 6 месяцев. Замена должна быть установлена за 4 месяца.',
      certRequired: ['CE', 'Паспорт оборудования на русском языке'],
      hiddenGoal: 'Получить гарантию 3 года + обучение персонала включено',
      hiddenGoalKey: 'warranty_3y_training',
      weaknesses: ['Критичный дедлайн', 'BATNA — явно хуже качеством', 'Монтаж требует приезда специалистов'],
    },
    refs: [
      { label: 'ТН ВЭД 8457 — пошлины', url: 'https://www.alta.ru/tnved/8457/', note: 'Таможенные ставки на станки' },
      { label: 'Параллельный импорт — Минпромторг', url: 'https://minpromtorg.gov.ru/', note: 'Актуальные разъяснения' },
      { label: 'TÜV Rheinland сертификация', url: 'https://www.tuv.com/russia/', note: 'Сертификация оборудования' },
    ],
  },

  // ── 4. Фармсырьё → Франция ────────────────────────────────────────────────
  {
    id: 'pharma_fr', icon: '💊',
    title: 'Экспорт фармсырья во Францию',
    goods: 'API {model}', unit: 'кг',
    hsCode: '2941.90.00',
    currency: 'EUR',
    exporterCountry: 'Россия 🇷🇺', importerCountry: 'Франция 🇫🇷',
    context: 'Российская фармкомпания экспортирует активную фармацевтическую субстанцию французскому производителю дженериков. EU GMP — ключевой камень преткновения.',
    baseQtyOptions: [5000, 8000, 10000],
    basePriceOptions: [38, 44, 50],
    modelOptions: ['ибупрофен BP/Ph.Eur.', 'амоксициллин BP', 'метформин Ph.Eur.'],
    exporter: {
      costPct: [0.60, 0.68],
      certOptions: ['GMP РФ (Минздрав)', 'EU GMP (EMA)', 'ISO 9001'],
      certs: ['GMP РФ ✅', 'ISO 9001 ✅', 'EU GMP — в процессе инспекции EMA (результат через 6 мес.)'],
      stockDays: [30, 45],
      capacityPct: [0.75, 0.85],
      cashFlowNote: 'EU GMP-инспекция стоит €200K. Без гарантии контракта вложение рискованно.',
      minPricePct: [0.82, 0.88],
      batnaPricePct: [0.84, 0.90],
      batnaDesc: 'Продать индийской Cipla по {batnaPrice}/кг (уже есть запрос, но они тоже ждут EU GMP).',
      hiddenGoal: 'Не давать обязательств по EU GMP — только GMP РФ в контракте',
      hiddenGoalKey: 'no_eu_gmp_obligation',
      weaknesses: ['EU GMP ещё не получен', 'Cipla тоже ждёт', 'Инспекция EMA — риск провала'],
    },
    importer: {
      maxPricePct: [1.08, 1.15],
      batnaPricePct: [0.95, 1.02],
      batnaDesc: 'Купить у индийского Aurobindo по {batnaPrice}/кг (EU GMP есть, срок поставки — 8 недель).',
      budgetNote: 'EMA требует EU GMP сертификат на каждый источник субстанции. Без него — производство дженерика невозможно.',
      demandNote: 'Регистрационное досье подано: запуск производства через 9 месяцев. Поставщик нужен к тому времени.',
      certRequired: ['EU GMP (EMA)', 'CEP или DMF'],
      hiddenGoal: 'Зафиксировать цену на 3 года с опционом на объём',
      hiddenGoalKey: 'price_lock_3y',
      weaknesses: ['EU GMP — жёсткое требование регулятора', 'BATNA дешевле', 'Aurobindo — проверенный поставщик'],
    },
    refs: [
      { label: 'EMA — GMP сертификация', url: 'https://www.ema.europa.eu/en/human-regulatory/research-development/compliance/good-manufacturing-practice', note: 'Требования ЕС к GMP' },
      { label: 'EUDRALEX Vol. 4 (EU GMP)', url: 'https://health.ec.europa.eu/medicinal-products/eudralex/eudralex-volume-4_en', note: 'Официальное руководство EU GMP' },
      { label: 'CEP — EDQM база', url: 'https://www.edqm.eu/en/certificate-of-suitability-tse-cep-certification', note: 'Сертификат соответствия Ph.Eur.' },
    ],
  },

  // ── 5. Дизтопливо → Турция ───────────────────────────────────────────────
  {
    id: 'oil_tr', icon: '🛢️',
    title: 'Экспорт дизтоплива в Турцию',
    goods: 'Дизельное топливо {model}', unit: 'т.',
    hsCode: '2710.19.43',
    currency: 'USD',
    exporterCountry: 'Россия 🇷🇺', importerCountry: 'Турция 🇹🇷',
    context: 'Российская нефтетрейдинговая компания и турецкий НПЗ. Цены привязаны к спот-котировкам Platts — волатильность делает переговоры о формуле ценообразования критичными.',
    baseQtyOptions: [15000, 20000, 25000],
    basePriceOptions: [740, 775, 810],
    modelOptions: ['EN590 (10 ppm)', 'ГОСТ Р 52368 (Евро-5)', 'EN590 summer grade'],
    exporter: {
      costPct: [0.88, 0.92],
      certOptions: ['Паспорт качества', 'Сертификат соответствия EN590', 'Lloyd\'s контроль'],
      certs: ['Паспорт качества ✅', 'Соответствие EN590 ✅', 'Контроль Lloyd\'s Register ✅'],
      stockDays: [3, 7],
      capacityPct: [0.80, 0.95],
      cashFlowNote: 'Танкерный слот зарезервирован на следующей неделе — иначе следующее окно через 3 недели.',
      minPricePct: [0.92, 0.95],
      batnaPricePct: [0.91, 0.94],
      batnaDesc: 'Продать на спот-рынке Platts по {batnaPrice}/т. (рынок активный).',
      hiddenGoal: 'Добиться ценовой формулы (Platts + фиксированная премия), не фиксированной цены',
      hiddenGoalKey: 'price_formula',
      weaknesses: ['Танкерный слот горит', 'Спот дешевле но нет долгосрочности', 'Санкционные compliance-риски'],
    },
    importer: {
      maxPricePct: [1.05, 1.10],
      batnaPricePct: [1.02, 1.07],
      batnaDesc: 'Купить у Saudi Aramco по {batnaPrice}/т. CIF (уже получено КП, действует 48 часов).',
      budgetNote: 'НПЗ работает на полную мощность. Остаток топлива на 12 дней. Задержка поставки — остановка производства.',
      demandNote: 'BDSA требует соответствие EN590 с документальным подтверждением. Паспорт качества обязателен.',
      certRequired: ['Паспорт качества EN590', 'Протокол испытаний аккредитованной лаборатории'],
      hiddenGoal: 'Зафиксировать цену (не формулу) на ближайшие 6 месяцев',
      hiddenGoalKey: 'fixed_price_6m',
      weaknesses: ['12 дней запаса — критично', 'КП от Aramco истекает через 48 часов', 'BDSA compliance — жёсткий'],
    },
    refs: [
      { label: 'Platts нефтяные котировки', url: 'https://www.spglobal.com/commodityinsights/en/market-insights/latest-news/oil', note: 'Справочные цены на дизтопливо' },
      { label: 'EN590 стандарт — АСТМ', url: 'https://www.astm.org/d0975-23.html', note: 'Технические требования к дизтопливу' },
      { label: 'Lloyd\'s Register Marine', url: 'https://www.lr.org/', note: 'Независимый контроль качества грузов' },
    ],
  },

  // ── 6. Пиломатериалы → Китай ─────────────────────────────────────────────
  {
    id: 'timber_cn', icon: '🪵',
    title: 'Экспорт пиломатериалов в Китай',
    goods: 'Пиломатериалы {model}', unit: 'м³',
    hsCode: '4407.11.00',
    currency: 'USD',
    exporterCountry: 'Россия 🇷🇺', importerCountry: 'Китай 🇨🇳',
    context: 'Сибирский лесохолдинг и китайская строительная корпорация. После введения запрета на экспорт необработанной древесины из РФ пиломатериалы — единственный легальный канал.',
    baseQtyOptions: [5000, 8000, 10000],
    basePriceOptions: [295, 318, 345],
    modelOptions: ['сосна/ель кл. A (влажность ≤18%)', 'сосна кл. AB (KD)', 'лиственница кл. A'],
    exporter: {
      costPct: [0.65, 0.72],
      certOptions: ['PEFC сертификат', 'FSC сертификат', 'Фитосанитарный сертификат', 'ISPM-15'],
      certs: ['Фитосанитарный сертификат ✅', 'ISPM-15 (упаковка) ✅', 'PEFC ✅', 'FSC — в процессе (6 мес.)'],
      stockDays: [14, 21],
      capacityPct: [0.85, 0.95],
      cashFlowNote: 'Железнодорожные вагоны зарезервированы на 3 недели вперёд — окно отправки фиксировано.',
      minPricePct: [0.84, 0.88],
      batnaPricePct: [0.85, 0.90],
      batnaDesc: 'Поставить японскому покупателю по {batnaPrice}/м³ (переговоры в финальной стадии).',
      hiddenGoal: 'Закрыть контракт на 3 года с гарантированным объёмом',
      hiddenGoalKey: 'contract_3y_volume',
      weaknesses: ['FSC пока нет', 'Вагоны зарезервированы — срок жёсткий', 'Японцы тоже ждут ответа'],
    },
    importer: {
      maxPricePct: [1.10, 1.18],
      batnaPricePct: [1.06, 1.14],
      batnaDesc: 'Купить канадские пиломатериалы по {batnaPrice}/м³ через посредника (срок поставки +6 недель).',
      budgetNote: 'Стройка на объекте "Новый район Пудун-2": поставка материалов нужна к началу сезона (через 60 дней).',
      demandNote: 'Заказчик стройки требует FSC или PEFC сертификацию. Без неё — штраф по контракту ¥500K.',
      certRequired: ['FSC или PEFC', 'Фитосанитарный сертификат', 'ISPM-15'],
      hiddenGoal: 'Добиться скидки за объём: -5% при заказе свыше 8000 м³',
      hiddenGoalKey: 'volume_discount_5pct',
      weaknesses: ['FSC обязателен для заказчика', 'Канадская BATNA на 6 недель дольше', 'Дедлайн стройки жёсткий'],
    },
    refs: [
      { label: 'FSC сертификация — Россия', url: 'https://ru.fsc.org/', note: 'Лесной попечительский совет' },
      { label: 'PEFC Russia', url: 'https://pefc.ru/', note: 'Альтернативная лесная сертификация' },
      { label: 'ФТС — запрет экспорта леса', url: 'https://customs.gov.ru/', note: 'Постановление о запрете кругляка' },
    ],
  },

  // ── 7. Краб → Япония ─────────────────────────────────────────────────────
  {
    id: 'seafood_jp', icon: '🦀',
    title: 'Экспорт краба в Japonию',
    goods: 'Краб {model}', unit: 'т.',
    hsCode: '0306.14.00',
    currency: 'USD',
    exporterCountry: 'Россия 🇷🇺', importerCountry: 'Япония 🇯🇵',
    context: 'Дальневосточная рыбопромысловая компания и японский дистрибьютор. Краб — деликатесный товар, цены сезонные. Сезон вылова заканчивается через 8 недель.',
    baseQtyOptions: [100, 150, 200],
    basePriceOptions: [24000, 27500, 31000],
    modelOptions: ['камчатский мороженый (целый)', 'стригун опилио (секции)', 'краб синий (мороженый)'],
    exporter: {
      costPct: [0.62, 0.70],
      certOptions: ['Ветеринарный сертификат', 'MSC сертификат', 'Сертификат происхождения'],
      certs: ['Ветеринарный сертификат ✅', 'Сертификат происхождения ✅', 'MSC — нет (промысел не сертифицирован)'],
      stockDays: [7, 14],
      capacityPct: [0.90, 1.0],
      cashFlowNote: 'Суда возвращаются в порт через 2 недели. Хранение на плаву дорого — нужно закрыть сделку.',
      minPricePct: [0.83, 0.88],
      batnaPricePct: [0.88, 0.93],
      batnaDesc: 'Продать южнокорейскому покупателю по {batnaPrice}/т. (предложение в силе ещё 5 дней).',
      hiddenGoal: 'Получить 50% предоплату до выхода судна',
      hiddenGoalKey: 'prepay_50pct',
      weaknesses: ['Нет MSC', 'Суда скоро в порту — хранение дорогое', 'Корейцы предлагают меньше'],
    },
    importer: {
      maxPricePct: [1.12, 1.20],
      batnaPricePct: [1.08, 1.15],
      batnaDesc: 'Купить норвежского краба по {batnaPrice}/т. MSC-сертифицированный (срок поставки +4 недели).',
      budgetNote: 'Контракт с сетью ресторанов Kani Dōraku: поставка к фестивалю морепродуктов (через 6 недель). Штраф за срыв — $150K.',
      demandNote: 'Японские торговые сети требуют MSC или одобренный аналог. Без сертификата — возврат на границе.',
      certRequired: ['Ветеринарный сертификат', 'MSC или эквивалентная сертификация', 'Сертификат происхождения'],
      hiddenGoal: 'Добиться цены ниже {batnaPrice}/т. — тогда контракт с рестораном будет прибыльным',
      hiddenGoalKey: 'below_batna_price',
      weaknesses: ['MSC обязателен для ресторанной сети', 'Норвежская BATNA дороже и дольше', 'Штраф за срыв фестиваля'],
    },
    refs: [
      { label: 'MSC сертификация промысла', url: 'https://www.msc.org/ru/get-certified', note: 'Морской попечительский совет' },
      { label: 'Россельхознадзор — экспорт рыбы', url: 'https://fsvps.gov.ru/', note: 'Ветеринарные сертификаты на морепродукты' },
      { label: 'Japan Fisheries Agency', url: 'https://www.jfa.maff.go.jp/e/', note: 'Японские требования к импорту' },
    ],
  },

  // ── 8. Удобрения → Бразилия ──────────────────────────────────────────────
  {
    id: 'fertilizer_br', icon: '🌱',
    title: 'Экспорт удобрений в Бразилию',
    goods: 'Карбамид {model}', unit: 'т.',
    hsCode: '3102.10.00',
    currency: 'USD',
    exporterCountry: 'Россия 🇷🇺', importerCountry: 'Бразилия 🇧🇷',
    context: 'Российский химический холдинг и бразильский агрохолдинг. Посевная начинается через 10 недель — опоздание означает потерю урожая. Логистика через третьи страны усложняет сделку.',
    baseQtyOptions: [30000, 40000, 50000],
    basePriceOptions: [330, 360, 390],
    modelOptions: ['46% N гранулированный', '46% N приллированный', '46% N с ингибитором'],
    exporter: {
      costPct: [0.65, 0.72],
      certOptions: ['Сертификат качества', 'IFA Protect & Sustain', 'SGS анализ'],
      certs: ['Сертификат качества ✅', 'SGS анализ ✅', 'IFA Protect — нет'],
      stockDays: [14, 21, 30],
      capacityPct: [0.80, 0.90],
      cashFlowNote: 'Логистика через ОАЭ-перевалку: дополнительно 2 недели к сроку и +$12/т. к стоимости.',
      minPricePct: [0.82, 0.86],
      batnaPricePct: [0.84, 0.88],
      batnaDesc: 'Поставить индийскому трейдеру по {batnaPrice}/т. через ту же перевалку.',
      hiddenGoal: 'Согласовать аккредитив (не открытый счёт) — риск неплатежа высок',
      hiddenGoalKey: 'lc_not_open_account',
      weaknesses: ['Перевалка через ОАЭ добавляет время и стоимость', 'Индийский трейдер ждёт ответа 3 дня', 'IFA нет'],
    },
    importer: {
      maxPricePct: [1.08, 1.15],
      batnaPricePct: [1.05, 1.12],
      batnaDesc: 'Купить марокканский карбамид (OCP) по {batnaPrice}/т. CFR — но срок 12 недель, посевная под угрозой.',
      budgetNote: 'Кооператив фермеров: 50 000 га под кукурузу. Опоздание с удобрениями = потеря урожая = иски от фермеров.',
      demandNote: 'Бразильский регулятор MAPA требует анализ на загрязнители (тяжёлые металлы). Без него — таможня не выпустит.',
      certRequired: ['Сертификат качества с анализом тяжёлых металлов', 'Фитосанитарный сертификат MAPA'],
      hiddenGoal: 'Добиться открытого счёта с отсрочкой 60 дней — кооператив получает оплату от фермеров постфактум',
      hiddenGoalKey: 'open_account_60d',
      weaknesses: ['BATNA опаздывает на 2 недели', 'MAPA сертификация сложная', 'Кооператив платит позже фермеров'],
    },
    refs: [
      { label: 'MAPA — Бразильский Минсельхоз', url: 'https://www.gov.br/agricultura/pt-br', note: 'Требования к импорту удобрений' },
      { label: 'IFA — Удобрения и устойчивость', url: 'https://www.fertilizer.org/', note: 'Международная ассоциация производителей удобрений' },
      { label: 'OCP Group (конкурент)', url: 'https://www.ocpgroup.ma/', note: 'Марокканский экспортёр фосфатов и карбамида' },
    ],
  },

  // ── 9. ERP → Индия ───────────────────────────────────────────────────────
  {
    id: 'software_in', icon: '💻',
    title: 'Лицензирование ERP-системы в Индию',
    goods: 'Лицензии ERP "{model}"', unit: 'лиц.',
    hsCode: '—',
    currency: 'USD',
    exporterCountry: 'Россия 🇷🇺', importerCountry: 'Индия 🇮🇳',
    context: 'Российский разработчик ERP и индийская IT-корпорация. В отличие от физических товаров, ПО имеет нулевую предельную стоимость — переговоры идут чисто о ценности и рисках.',
    baseQtyOptions: [500, 750, 1000],
    basePriceOptions: [750, 820, 950],
    modelOptions: ['КорпоративПро 5.0 (ERP)', 'КорпоративПро 5.0 + BI', 'КорпоративПро 5.0 Enterprise'],
    exporter: {
      costPct: [0.12, 0.18], // маржинальная стоимость почти нулевая
      certOptions: ['ISO 27001 (ИБ)', 'SOC 2 Type II', 'GDPR compliance'],
      certs: ['ISO 27001 ✅', 'GDPR compliance ✅', 'SOC 2 Type II — в процессе (готов через 4 мес.)'],
      stockDays: [0, 0],
      capacityPct: [0.70, 0.85],
      cashFlowNote: 'Серверная инфраструктура в РФ — data residency вне Индии. Может потребовать локального деплоя.',
      minPricePct: [0.50, 0.60],
      batnaPricePct: [0.78, 0.85],
      batnaDesc: 'Лицензировать бразильской компании по {batnaPrice}/лиц. (LOI подписан, ждут финального решения).',
      hiddenGoal: 'Исходный код НЕ передавать и НЕ помещать в эскроу',
      hiddenGoalKey: 'no_source_code',
      weaknesses: ['SOC 2 ещё не готов', 'Data residency — проблема по индийскому законодательству', 'Бразилия ждёт ответа'],
    },
    importer: {
      maxPricePct: [1.15, 1.25],
      batnaPricePct: [1.35, 1.50],
      batnaDesc: 'Купить SAP Business One по {batnaPrice}/лиц. — проверенное решение, но в 1.5× дороже.',
      budgetNote: 'CIO одобрил бюджет: {maxPrice}/лиц. Совет директоров хочет защиту кода в эскроу как условие.',
      demandNote: 'Индийский IT Act требует data residency: данные клиентов должны храниться в Индии.',
      certRequired: ['SOC 2 Type II или ISO 27001', 'Соответствие Indian IT Act 2000', 'Эскроу исходного кода'],
      hiddenGoal: 'Получить исходный код в эскроу (требование совета директоров)',
      hiddenGoalKey: 'source_code_escrow',
      weaknesses: ['SAP в 1.5× дороже — это главный аргумент за российское ПО', 'Data residency — надо решать', 'Совет директоров требует эскроу'],
    },
    refs: [
      { label: 'Indian IT Act 2000', url: 'https://www.indiacode.nic.in/bitstream/123456789/1999/3/A2000-21.pdf', note: 'Требования к данным и ИБ' },
      { label: 'SOC 2 — AICPA', url: 'https://us.aicpa.org/interestareas/frc/assuranceadvisoryservices/aicpasoc2report', note: 'Стандарт аудита ИБ' },
      { label: 'Software escrow — NCC Group', url: 'https://www.nccgroup.com/us/our-services/escrow/', note: 'Независимый эскроу исходного кода' },
    ],
  },

  // ── 10. Стальные трубы → Корея ────────────────────────────────────────────
  {
    id: 'steel_kr', icon: '🔩',
    title: 'Экспорт стальных труб в Корею',
    goods: 'Трубы стальные бесшовные {model}', unit: 'т.',
    hsCode: '7304.19.10',
    currency: 'USD',
    exporterCountry: 'Россия 🇷🇺', importerCountry: 'Южная Корея 🇰🇷',
    context: 'Уральский трубный завод и POSCO Engineering. Трубы для инфраструктурного проекта — требования к сертификации жёсткие, антидемпинговые меры усложняют импорт.',
    baseQtyOptions: [3000, 4000, 5000],
    basePriceOptions: [1150, 1250, 1380],
    modelOptions: ['API 5L Gr.B (нефте-газ)', 'ASTM A106 Gr.B (высокотемп.)', 'EN 10216-2 (паровые трубы)'],
    exporter: {
      costPct: [0.70, 0.76],
      certOptions: ['API 5L монограмма', 'ASTM сертификат', 'Lloyd\'s Register', 'Bureau Veritas'],
      certs: ['API 5L монограмма ✅', 'ASTM A106 ✅', 'Bureau Veritas ✅', 'Lloyd\'s Register — нет'],
      stockDays: [21, 30, 45],
      capacityPct: [0.85, 0.95],
      cashFlowNote: 'Антидемпинговая пошлина РК: 4.7% от таможенной стоимости — снижает конкурентность.',
      minPricePct: [0.83, 0.88],
      batnaPricePct: [0.86, 0.90],
      batnaDesc: 'Поставить турецкому покупателю по {batnaPrice}/т. (переговоры на финальной стадии).',
      hiddenGoal: 'Заключить рамочный контракт на 2 года (загрузка производства)',
      hiddenGoalKey: 'framework_2y',
      weaknesses: ['Антидемпинговая пошлина +4.7%', 'Lloyd\'s Register нет', 'Турки тоже ждут'],
    },
    importer: {
      maxPricePct: [1.08, 1.15],
      batnaPricePct: [1.05, 1.10],
      batnaDesc: 'Купить у Nippon Steel по {batnaPrice}/т. — проверенный поставщик, но на 10% дороже.',
      budgetNote: 'Проект "Songdo Pipeline": поставка к монтажу через 10 недель. Задержка = штраф от заказчика $200K.',
      demandNote: 'Инженерный надзор POSCO требует: API 5L монограмма + третья сторона (Lloyd\'s или DNV-GL).',
      certRequired: ['API 5L монограмма', 'Lloyd\'s Register или DNV-GL инспекция', 'EN 10204 тип 3.1'],
      hiddenGoal: 'Добиться инспекции Lloyd\'s за счёт экспортёра (экономия $30K)',
      hiddenGoalKey: 'lloyds_at_exporter_cost',
      weaknesses: ['Lloyd\'s инспекция обязательна для POSCO', 'Nippon Steel дороже на 10%', 'Дедлайн жёсткий'],
    },
    refs: [
      { label: 'API 5L — монограмма', url: 'https://www.api.org/products-and-services/standards/important-standards-announcements/monogram-program', note: 'API монограмма для нефтепроводных труб' },
      { label: 'DNV-GL инспекция', url: 'https://www.dnv.com/', note: 'Независимая инспекция и сертификация' },
      { label: 'POSCO Engineering', url: 'https://www.poscoengineeringrus.com/', note: 'Технические требования POSCO' },
    ],
  },
];

// ─── СЛУЧАЙНЫЕ СОБЫТИЯ ─────────────────────────────────────────────────────────
// Появляются в начале одного из раундов 3–5 (случайно)
// Влияют на переговорную позицию — не отменяют договорённостей, но меняют контекст
const RANDOM_EVENTS = [
  // Негативные для экспортёра
  { id:'fx_drop', for:'exporter', icon:'📉', title:'Курс валюты упал на 4%',
    body:'Рублёвая выручка сократилась. Ваша экономика сделки ухудшилась.',
    impact:'Давление на минимальную цену. Можете использовать как аргумент для удержания цены.', neg:true },
  { id:'export_quota', for:'exporter', icon:'🛃', title:'Квота на экспорт сокращена на 20%',
    body:'ФТС/Минпромторг ввёл новые ограничения. Объём под угрозой.',
    impact:'Возможно, придётся снизить предложенный объём или скорректировать сроки.', neg:true },
  { id:'competitor_dumping', for:'exporter', icon:'⚔️', title:'Конкурент демпингует',
    body:'Альтернативный поставщик предложил импортёру цену на 7% ниже вашей.',
    impact:'Ваша переговорная позиция ослабла. Нужно обосновать разницу в цене качеством или сервисом.', neg:true },
  { id:'logistics_delay', for:'exporter', icon:'🚢', title:'Задержка фрахта',
    body:'Перевозчик сообщил о задержке на 10 дней из-за перегруженности порта.',
    impact:'Ваши сроки поставки сдвигаются. Импортёр может потребовать компенсацию или пересмотр.', neg:true },
  // Позитивные для экспортёра
  { id:'fx_rise', for:'exporter', icon:'📈', title:'Курс валюты вырос на 3%',
    body:'Рублёвая выручка увеличилась. Есть пространство для манёвра.',
    impact:'Можете уступить чуть больше по цене или использовать для укрепления позиции.', neg:false },
  { id:'alt_buyer', for:'exporter', icon:'🤝', title:'Появился альтернативный покупатель',
    body:'Другая компания запросила КП на аналогичный объём. Ваша BATNA укрепилась.',
    impact:'Реальная альтернатива у вас в руках. Используйте — но осторожно, перегнёте — потеряете обоих.', neg:false },
  // Негативные для импортёра
  { id:'budget_cut', for:'importer', icon:'✂️', title:'Бюджет урезан на 8%',
    body:'CFO урезал бюджет закупки. Реальный предел снизился.',
    impact:'Ваш максимум по цене фактически снизился. Переговорное давление выросло.', neg:true },
  { id:'deadline_moved', for:'importer', icon:'⏰', title:'Дедлайн сдвинут — ещё срочнее',
    body:'Конечный заказчик сдвинул дедлайн на 2 недели раньше.',
    impact:'Вы в большей спешке. Экспортёр может использовать это, если узнает.', neg:true },
  { id:'batna_weakened', for:'importer', icon:'💔', title:'BATNA ухудшилась',
    body:'Альтернативный поставщик поднял цену. Ваша альтернатива стала дороже на 8%.',
    impact:'Текущая сделка относительно выгоднее. Но экспортёр не должен знать.', neg:true },
  // Позитивные для импортёра
  { id:'batna_stronger', for:'importer', icon:'💪', title:'Появилось ещё одно КП',
    body:'Третий поставщик прислал предложение. Конкуренция среди продавцов выросла.',
    impact:'Ваша позиция сильнее. Можете давить на цену или условия.', neg:false },
  { id:'deadline_extended', for:'importer', icon:'📅', title:'Дедлайн перенесён на 2 недели',
    body:'Конечный заказчик дал отсрочку. Срочность снизилась.',
    impact:'Можете занять более жёсткую позицию — спешка ушла.', neg:false },
];

// ─── ГЕНЕРАЦИЯ РАУНДОВ ─────────────────────────────────────────────────────────
// 7 раундов. Открытые — живой чат, закрытые — одновременные позиции.
// В открытых — нет «фиксации итогов», только кнопка «Готов к следующему раунду»
// Таймеры: нарастают по давлению ближе к концу

const ROUND_STRUCTURE = [
  { n:1, type:'closed', timerSec:120,
    title:'Раунд 1 — Открывающие позиции',
    topic:'Стартовая цена, Incoterms, ключевые условия',
    instrE:'Зафиксируйте стартовую позицию независимо от оппонента. Начните амбициозно — это якорь. Изучите досье: там есть слабости оппонента.',
    instrI:'Зафиксируйте стартовую позицию. Начните с низкой цены. Посмотрите на ваши скрытые ограничения — их важно не раскрывать.',
  },
  { n:2, type:'open', timerSec:240,
    title:'Раунд 2 — Реакция и первое сближение',
    topic:'Обсуждение позиций, вопросы, первые движения',
    instrE:'Вы видите стартовую позицию оппонента. Обсудите в чате: объясните логику, задайте вопросы. Можете раскрыть часть ваших ограничений — или блефовать о них.',
    instrI:'Обсудите позицию экспортёра. Спросите о сертификатах, сроках, условиях. Двигайтесь по цене — но не раскрывайте ваш потолок.',
  },
  { n:3, type:'closed', timerSec:90,
    title:'Раунд 3 — Скрытое событие + скорректированная позиция',
    topic:'Новые условия (возможное событие) + обновлённая цена',
    instrE:'Возможно, произошло событие, которое меняет вашу позицию. Ознакомьтесь. Напишите обновлённую цену и условия с учётом раунда 2.',
    instrI:'Возможно, произошло событие. Ознакомьтесь. Напишите обновлённую позицию с учётом обсуждения.',
    mayHaveEvent: true,
  },
  { n:4, type:'open', timerSec:180,
    title:'Раунд 4 — Глубокое обсуждение',
    topic:'Сертификаты, условия оплаты, гарантии, объём',
    instrE:'Обсудите оставшиеся разногласия. Давите на слабые места оппонента (вы видите их в досье). Закройте максимум условий до финальных раундов.',
    instrI:'Ключевой раунд. Закройте условия оплаты, сертификаты, сроки. Давите на слабости экспортёра. Чем больше решите здесь — тем меньше рисков в финале.',
  },
  { n:5, type:'closed', timerSec:75,
    title:'Раунд 5 — Ценовое сближение',
    topic:'Финальные ценовые позиции',
    instrE:'Назовите цену, к которой готовы двигаться. Это предпоследний шанс влиять на итог. Не раскрывайте дно.',
    instrI:'Назовите цену, которую готовы заплатить. Предпоследний шанс. Не показывайте потолок.',
  },
  { n:6, type:'open', timerSec:150,
    title:'Раунд 6 — Финальный торг + документы',
    topic:'Последние уступки, инвойс, контракт',
    instrE:'Последний открытый раунд. Закрывайте сделку или готовьте позицию к финальному решению. Заполните документы.',
    instrI:'Последний открытый раунд. Всё нерешённое — теперь. Документы должны отражать реальные договорённости.',
    isDocRound: true,
  },
  { n:7, type:'closed', timerSec:60,
    title:'Раунд 7 — Финальное решение',
    topic:'Подписать или уйти к BATNA',
    instrE:'ФИНАЛ. 60 секунд. Напишите "Подписать" или "BATNA". Решение необратимо. Сравните финальную цену с вашим минимумом и BATNA.',
    instrI:'ФИНАЛ. 60 секунд. Напишите "Подписать" или "BATNA". Сравните с вашим максимумом и BATNA.',
    isFinal: true,
  },
];

// ─── ГЕНЕРАТОР СЦЕНАРИЯ ────────────────────────────────────────────────────────
function generateScenario() {
  const tmpl = pick(SCENARIO_TEMPLATES);

  const baseQty = pick(tmpl.baseQtyOptions);
  const basePrice = pick(tmpl.basePriceOptions);
  const model = pick(tmpl.modelOptions);

  // Генерируем секреты экспортёра
  const costPct = tmpl.exporter.costPct[0] + Math.random() * (tmpl.exporter.costPct[1] - tmpl.exporter.costPct[0]);
  const cost = Math.round(basePrice * costPct);

  const minPricePct = tmpl.exporter.minPricePct[0] + Math.random() * (tmpl.exporter.minPricePct[1] - tmpl.exporter.minPricePct[0]);
  const minPrice = Math.round(basePrice * minPricePct);

  const batnaPricePctE = tmpl.exporter.batnaPricePct[0] + Math.random() * (tmpl.exporter.batnaPricePct[1] - tmpl.exporter.batnaPricePct[0]);
  const batnaPriceE = Math.round(basePrice * batnaPricePctE);

  const stockDays = pick(tmpl.exporter.stockDays);
  const capacityPct = Math.round((tmpl.exporter.capacityPct[0] + Math.random() * (tmpl.exporter.capacityPct[1] - tmpl.exporter.capacityPct[0])) * 100);

  // Генерируем секреты импортёра
  const maxPricePct = tmpl.importer.maxPricePct[0] + Math.random() * (tmpl.importer.maxPricePct[1] - tmpl.importer.maxPricePct[0]);
  const maxPrice = Math.round(basePrice * maxPricePct);

  const batnaPricePctI = tmpl.importer.batnaPricePct[0] + Math.random() * (tmpl.importer.batnaPricePct[1] - tmpl.importer.batnaPricePct[0]);
  const batnaPriceI = Math.round(basePrice * batnaPricePctI);

  // Случайное событие (для раунда 3)
  const eEvent = pick(RANDOM_EVENTS.filter(e => e.for === 'exporter'));
  const iEvent = pick(RANDOM_EVENTS.filter(e => e.for === 'importer'));

  const f = n => fmt(n, tmpl.currency);

  return {
    id: tmpl.id + '_' + Date.now(),
    templateId: tmpl.id,
    icon: tmpl.icon,
    title: tmpl.title,
    goods: tmpl.goods.replace('{model}', model),
    unit: tmpl.unit,
    hsCode: tmpl.hsCode,
    currency: tmpl.currency,
    baseQty,
    basePrice,
    model,
    exporterCountry: tmpl.exporterCountry,
    importerCountry: tmpl.importerCountry,
    context: tmpl.context,
    refs: tmpl.refs,

    // Публичная информация (видят оба)
    public: {
      goods: tmpl.goods.replace('{model}', model),
      baseQty,
      basePrice,
      currency: tmpl.currency,
      hsCode: tmpl.hsCode,
    },

    // Секреты экспортёра (только он видит)
    exporterSecret: {
      cost,
      minPrice,
      margin: Math.round((minPrice - cost) / cost * 100),
      batnaPrice: batnaPriceE,
      batnaDesc: tmpl.exporter.batnaDesc.replace('{batnaPrice}', f(batnaPriceE)),
      certs: tmpl.exporter.certs,
      stockDays,
      capacityPct,
      cashFlowNote: tmpl.exporter.cashFlowNote,
      hiddenGoal: tmpl.exporter.hiddenGoal,
      hiddenGoalKey: tmpl.exporter.hiddenGoalKey,
      weaknesses: tmpl.exporter.weaknesses,
      // Досье на оппонента (слабости импортёра — экспортёр знает часть)
      opponentDossier: {
        knownWeaknesses: tmpl.importer.weaknesses.slice(0, 2), // знает первые 2
        certRequired: tmpl.importer.certRequired,
        demandNote: tmpl.importer.demandNote,
      },
    },

    // Секреты импортёра (только он видит)
    importerSecret: {
      maxPrice,
      budget: maxPrice,
      batnaPrice: batnaPriceI,
      batnaDesc: tmpl.importer.batnaDesc.replace('{batnaPrice}', f(batnaPriceI)).replace('{maxPrice}', f(maxPrice)),
      budgetNote: tmpl.importer.budgetNote.replace('{maxPrice}', f(maxPrice)),
      demandNote: tmpl.importer.demandNote,
      certRequired: tmpl.importer.certRequired,
      hiddenGoal: tmpl.importer.hiddenGoal.replace('{batnaPrice}', f(batnaPriceI)),
      hiddenGoalKey: tmpl.importer.hiddenGoalKey,
      weaknesses: tmpl.importer.weaknesses,
      // Досье на оппонента
      opponentDossier: {
        knownWeaknesses: tmpl.exporter.weaknesses.slice(0, 2),
        certs: tmpl.exporter.certs,
        cashFlowNote: tmpl.exporter.cashFlowNote,
      },
    },

    // События (раскрываются только в раунде 3, каждый видит только своё)
    exporterEvent: eEvent,
    importerEvent: iEvent,
  };
}

// ─── ИЗВЛЕЧЕНИЕ ФАКТОВ ─────────────────────────────────────────────────────────
function extractFacts(eMsg, iMsg, sc) {
  const facts = [];
  const bp = sc.basePrice;
  const sym = sc.currency === 'RUB' ? '₽' : sc.currency === 'USD' ? '$' : '€';

  function findPrice(text) {
    const nums = (text.replace(/[€$₽]/g, '').match(/\b\d[\d\s]*(?:[.,]\d+)?\b/g) || [])
      .map(m => parseFloat(m.replace(/[\s,]/g, ''))).filter(n => !isNaN(n) && n > bp * 0.3 && n < bp * 5);
    if (!nums.length) return null;
    return nums.reduce((b, n) => Math.abs(n - bp) < Math.abs(b - bp) ? n : b, nums[0]);
  }

  const eP = findPrice(eMsg), iP = findPrice(iMsg);
  if (eP) facts.push(`🏭 Цена экспортёра: ${sym}${eP.toLocaleString('ru')}/${sc.unit}`);
  if (iP) facts.push(`📦 Цена импортёра: ${sym}${iP.toLocaleString('ru')}/${sc.unit}`);
  if (eP && iP) {
    const gap = eP - iP;
    facts.push(gap <= 0
      ? `✅ Ценовые позиции пересеклись! Зазор: ${sym}${Math.abs(gap).toLocaleString('ru')}`
      : `📏 Разрыв: ${sym}${gap.toLocaleString('ru')} (${((gap / bp) * 100).toFixed(1)}%)`);
  }

  const incos = ['EXW', 'FCA', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP'];
  const eI = incos.find(i => eMsg.toUpperCase().includes(i));
  const iI = incos.find(i => iMsg.toUpperCase().includes(i));
  if (eI) facts.push(`🚢 Экспортёр: ${eI}`);
  if (iI) facts.push(`🚢 Импортёр: ${iI}`);
  if (eI && iI && eI === iI) facts.push(`✅ Incoterms согласованы: ${eI}`);

  // Сроки
  const daysMatch = (eMsg + ' ' + iMsg).match(/\b(\d+)\s*(?:дн|день|дней|нед|недел)/i);
  if (daysMatch) facts.push(`📅 Упомянут срок: ${daysMatch[0]}`);

  const dealW = ['подписать', 'согласен', 'принимаю', 'закрыть', 'deal', 'готов подписать', 'sign'];
  const exitW = ['batna', 'ухожу', 'отказ', 'альтернатив', 'другой поставщик', 'другой покупатель'];
  const eDeal = dealW.some(w => eMsg.toLowerCase().includes(w));
  const iDeal = dealW.some(w => iMsg.toLowerCase().includes(w));
  const eExit = exitW.some(w => eMsg.toLowerCase().includes(w));
  const iExit = exitW.some(w => iMsg.toLowerCase().includes(w));

  if (eDeal) facts.push('🏭 Экспортёр сигнализирует готовность к сделке');
  if (iDeal) facts.push('📦 Импортёр сигнализирует готовность к сделке');
  if (eExit) facts.push('⚠️ Экспортёр упомянул BATNA / альтернативу');
  if (iExit) facts.push('⚠️ Импортёр упомянул BATNA / альтернативу');

  const isFinalRound = eMsg.toLowerCase().includes('подписать') || eMsg.toLowerCase().includes('batna');
  const dealMade = eDeal && iDeal && !eExit && !iExit;
  const dealFailed = eExit || iExit || (isFinalRound && !eDeal && !iDeal);

  return { facts, ePrice: eP, iPrice: iP, eDeal, iDeal, eExit, iExit, dealMade, dealFailed };
}

// ─── ПОДСЧЁТ ОЧКОВ ────────────────────────────────────────────────────────────
function calcScore(state, sc, role) {
  const fp = state.finalPrice || sc.basePrice;
  const qty = sc.baseQty;
  const sym = sc.currency === 'RUB' ? '₽' : sc.currency === 'USD' ? '$' : '€';
  const f = n => sym + Math.abs(Math.round(n)).toLocaleString('ru');

  const eMin = sc.exporterSecret.minPrice;
  const iMax = sc.importerSecret.maxPrice;
  const zopaWidth = Math.max(0, iMax - eMin);

  let zopaShare = 0; // % от ZOPA
  let baseScore = 0;
  const detail = [];

  if (state.dealMade && zopaWidth > 0) {
    if (role === 'exporter') {
      // Экспортёр захватывает часть ZOPA выше своего минимума
      const captured = Math.max(0, fp - eMin);
      zopaShare = Math.min(100, Math.round((captured / zopaWidth) * 100));
      baseScore = captured * qty;
      detail.push({ label: 'Цена сделки', value: f(fp) + '/' + sc.unit });
      detail.push({ label: 'Ваш минимум', value: f(eMin) + '/' + sc.unit });
      detail.push({ label: 'Захвачено ZOPA', value: zopaShare + '%', key: 'zopa' });
      detail.push({ label: 'Базовые очки', value: f(baseScore), key: 'base' });
    } else {
      // Импортёр захватывает часть ZOPA ниже своего максимума
      const captured = Math.max(0, iMax - fp);
      zopaShare = Math.min(100, Math.round((captured / zopaWidth) * 100));
      baseScore = captured * qty;
      detail.push({ label: 'Цена сделки', value: f(fp) + '/' + sc.unit });
      detail.push({ label: 'Ваш максимум', value: f(iMax) + '/' + sc.unit });
      detail.push({ label: 'Захвачено ZOPA', value: zopaShare + '%', key: 'zopa' });
      detail.push({ label: 'Базовые очки', value: f(baseScore), key: 'base' });
    }
  } else if (!state.dealMade) {
    detail.push({ label: 'Сделка не состоялась', value: '0 базовых очков' });
  }

  // Бонус за скрытую цель
  let bonuses = 0;
  const myMeta = role === 'exporter' ? state.exporterMeta : state.importerMeta;
  if (myMeta?.hiddenGoalMet) {
    bonuses += 20;
    detail.push({ label: 'Скрытая цель выполнена', value: '+20 очков', bonus: true });
  }

  // Бонус за быстрое закрытие
  if (state.dealMade && (state.closedAtRound || 7) <= 5) {
    bonuses += 15;
    detail.push({ label: 'Быстрое закрытие (раунд ≤5)', value: '+15 очков', bonus: true });
  }

  const total = baseScore + bonuses;
  const grade = zopaShare >= 60 ? 'A' : zopaShare >= 40 ? 'B' : zopaShare >= 20 ? 'C' : state.dealMade ? 'D' : 'F';

  return { baseScore, bonuses, total, grade, zopaShare, zopaWidth, detail, finalPrice: fp, qty };
}

function checkHiddenGoal(role, sc, agreedTerms) {
  const key = sc[`${role}Secret`].hiddenGoalKey;
  if (!key) return false;
  const t = agreedTerms || {};
  switch (key) {
    case 'prepay_gte_30': return (t.prepayPct || 0) >= 30;
    case 'prepay_50pct': return (t.prepayPct || 0) >= 50;
    case 'return_gte_5': return (t.returnPct || 0) >= 5;
    case 'contract_gte_2y': return (t.contractYears || 0) >= 2;
    case 'contract_3y_volume': return (t.contractYears || 0) >= 3;
    case 'fixed_price': case 'fixed_price_6m': return !!t.fixedPrice;
    case 'price_formula': return !!t.priceFormula;
    case 'incoterms_exw_fca': return ['EXW', 'FCA'].includes(t.incoterms || '');
    case 'no_eu_gmp_obligation': return t.euGmp === false;
    case 'price_lock_3y': return (t.priceLockYears || 0) >= 3;
    case 'warranty_3y_training': return (t.warrantyYears || 0) >= 3 && !!t.trainingIncluded;
    case 'volume_discount_5pct': return (t.volumeDiscountPct || 0) >= 5;
    case 'msc_cert': return !!t.mscCert;
    case 'lc_not_open_account': return ['LC', 'L/C', 'аккредитив'].some(k => (t.paymentTerm || '').toLowerCase().includes(k.toLowerCase()));
    case 'open_account_60d': return (t.deferDays || 0) >= 60 && t.paymentTerm?.toLowerCase().includes('open');
    case 'no_source_code': return t.sourceCode === false;
    case 'source_code_escrow': return !!t.codeEscrow;
    case 'framework_2y': return (t.contractYears || 0) >= 2;
    case 'lloyds_at_exporter_cost': return !!t.lloydsAtExporterCost;
    case 'below_batna_price': return state => state.finalPrice < sc.importerSecret.batnaPrice;
    default: return false;
  }
}

module.exports = {
  generateScenario,
  ROUND_STRUCTURE,
  extractFacts,
  calcScore,
  checkHiddenGoal,
};
