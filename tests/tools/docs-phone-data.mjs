// Выдуманная история для снимков приложений телефона в README («Дом», «Кошелёк»,
// «В пути», «Еда», «Товары»): docs-shots.mjs кладёт эти сообщения в чат открытой
// страницы, на диск Таверны ничего не пишется. Люди — из примера HUD, игрок — Алекс.
const день = (dt, t, wt, l, люди, phn, текст) => ({ dt, t, wt, l, люди, phn, текст });

const РУ = {
  игрок: 'Алекс', рассказчик: 'Лилиан', телефон: ['Телефон'],
  ходы: [
    день('Пятница, 01.11.2024', '10:15', '+6°C, пасмурно', 'квартира на Садовой, кухня', ['Лилиан'], {
      hm: { tp: 'apt', pp: '2', ar: '54 м²', ad: 'Квартира на Садовой', sv: [
        { kd: 'water', ti: 'УК «Восход»', py: 'self', bm: 'meter', tr: '48/м³', dd: '10' },
        { kd: 'heat', ti: 'УК «Восход»', py: 'self', bm: 'area', tr: '36/м²', dd: '10' },
        { kd: 'power', ti: 'Энергосбыт', py: 'self', bm: 'meter', tr: '6.4/кВт·ч', dd: '15' },
        { kd: 'net', ti: 'Линк-Нет', py: 'self', bm: 'flat', am: '-650', dd: '5', co: '14' },
      ] },
      wl: { bl: '48200', cu: '₽', lv: 'medium', inc: [{ ti: 'Зарплата', am: '+46000', dd: '5, 20' }], bil: [{ ti: 'Аренда квартиры', am: '-32000', dd: '1' }, { ti: 'Подписка на музыку', am: '-299', dd: '14' }], trx: [{ ti: 'Аренда квартиры', am: '-32000', tm: 'Сегодня, 10:00' }] },
    }, 'Лилиан ставит чайник и кивает на стопку квитанций.'),
    день('Вторник, 05.11.2024', '19:30', '+3°C, дождь', 'квартира на Садовой, кухня', ['Лилиан'], { wl: { bl: '88900', cu: '₽', trx: [{ ti: 'Зарплата', am: '+46000', tm: 'Сегодня, 12:00' }, { ti: 'Линк-Нет', am: '-650', tm: 'Сегодня, 19:10' }, { ti: 'Продукты на неделю', am: '-4650', tm: 'Сегодня, 18:40' }] } }, 'Дождь стучит по карнизу.'),
    день('Среда, 20.11.2024', '20:00', '−1°C, снег', 'квартира на Садовой, гостиная', ['Лилиан'], { wl: { bl: '128400', cu: '₽', trx: [{ ti: 'Зарплата', am: '+46000', tm: 'Сегодня, 12:00' }, { ti: 'Кофейня «Переплёт»', am: '-780', tm: 'Сегодня, 17:20' }, { ti: 'Зимние ботинки', am: '-5720', tm: 'Вчера, 15:00' }] } }, 'Первый снег ложится на подоконник.'),
    день('Воскресенье, 01.12.2024', '12:10', '−4°C, снег', 'квартира на Садовой, кухня', ['Лилиан'], { wl: { bl: '95850', cu: '₽', trx: [{ ti: 'Аренда квартиры', am: '-32000', tm: 'Сегодня, 10:00' }, { ti: 'Подписка на музыку', am: '-299', tm: 'Вчера' }, { ti: 'Аптека', am: '-251', tm: 'Вчера, 20:15' }] } }, 'На календаре — декабрь.'),
    день('Четверг, 05.12.2024', '21:00', '−6°C, ясно', 'квартира на Садовой, кухня', ['Лилиан'], { wl: { bl: '138300', cu: '₽', trx: [{ ti: 'Зарплата', am: '+46000', tm: 'Сегодня, 12:00' }, { ti: 'Продукты на неделю', am: '-3550', tm: 'Сегодня, 19:20' }] } }, 'Лилиан разбирает пакеты.'),
    день('Вторник, 17.12.2024', '20:05', '−4°C, снег', 'квартира на Садовой, кухня', ['Лилиан', 'Марк'], {
      ct: [{ n: 'Лилиан ❤️', nte: 'любимая' }, { n: 'Марк', nte: 'брат Лилиан' }, { n: 'УК «Восход»', nte: 'аварийная круглосуточно' }],
      wl: { bl: '133140', cu: '₽', trx: [{ ti: 'Гирлянда и свечи', am: '-1890', tm: 'Сегодня, 18:30' }, { ti: 'Перевод от Марка', am: '+1500', tm: 'Сегодня, 14:05', nte: 'за билеты' }, { ti: 'Кофейня «Переплёт»', am: '-460', tm: 'Вчера, 17:20' }, { ti: 'Пельменная «Север»', am: '-1480', tm: 'Сегодня, 19:52' }] },
      mp: [{ pl: 'Квартира на Садовой', nte: 'дом' }, { pl: 'Пельменная «Север»', nte: 'лучший бульон' }, { pl: 'Вокзал', nte: 'встречаем Марка' }],
      cl: [{ dt: '18.12', ti: 'Встретить Марка', kd: 'event', tm: '19:40' }, { dt: '31.12', ti: 'Новый год', kd: 'holiday' }],
      or: [
        { kd: 'food', sv: 'Вжух', fr: 'Пельменная «Север»', to: 'Садовая, 8, кв. 14', ti: 'Пельмени с бульоном x2, Морс брусничный, Медовик', nt: 'Домофон не работает, позвоните с улицы. Сметаны побольше!', am: '1480', tm: '19:52' },
        { kd: 'taxi', sv: 'Попутка', fr: 'Вокзал', to: 'Садовая, 8', fo: 'Марк', am: '540', tm: '19:58' },
      ],
    }, 'За окном валит снег. Лилиан смотрит, далеко ли курьер.'),
  ],
  рубли: true,
  еда: { places: [
    { name: 'Пельменная «Север»', address: 'Липовая, 5', cuisines: ['Домашняя', 'Супы'], service: 'Вжух', rating: 4.9, color: '#3b8fd8', open: [10, 26], min_order: 500, delivery_fee: 99, free_from: 1500, eta: [25, 40], items: [
      { name: 'Пельмени с бульоном', desc: 'Говядина и свинина, зелень', portion: '350 г', price: 420, kind: 'dumpl', section: 'Горячее', hit: true },
      { name: 'Борщ с пампушкой', desc: 'На говяжьей кости', portion: '400 г', price: 390, kind: 'soup', section: 'Супы' },
      { name: 'Морс брусничный', portion: '0,4 л', price: 160, kind: 'drink', section: 'Напитки' },
      { name: 'Медовик', desc: 'Восемь тонких коржей', portion: '150 г', price: 290, kind: 'dessert', section: 'Сладкое' }] },
    { name: 'Печь да тесто', address: 'Садовая, 21', cuisines: ['Пицца', 'Паста'], service: 'Вжух', rating: 4.8, color: '#d8452f', open: [11, 23], min_order: 700, delivery_fee: 0, eta: [30, 45], items: [
      { name: 'Маргарита', desc: 'Моцарелла, базилик', portion: '30 см', price: 590, kind: 'pizza', section: 'Пицца', hit: true },
      { name: 'Карбонара', portion: '320 г', price: 540, kind: 'pasta', section: 'Паста' }] },
    { name: 'Кофейня «Переплёт»', address: 'Книжный переулок, 3', cuisines: ['Кофе', 'Выпечка'], service: 'Вжух', rating: 4.9, color: '#8a5a3c', open: [8, 22], min_order: 300, delivery_fee: 120, eta: [20, 30], items: [
      { name: 'Капучино', portion: '300 мл', price: 240, kind: 'coffee', section: 'Кофе', hit: true },
      { name: 'Булочка с корицей', portion: '120 г', price: 180, kind: 'bake', section: 'Выпечка' }] },
    { name: 'Угли', address: 'Мостовая, 9', cuisines: ['Бургеры'], service: 'Вжух', rating: 4.7, color: '#e0a028', open: [12, 24], min_order: 600, delivery_fee: 149, eta: [35, 50], items: [
      { name: 'Бургер с вишней', portion: '310 г', price: 480, kind: 'burger', section: 'Бургеры', hit: true }] },
  ] },
  товары: { cats: [{ id: 'home', name: 'Дом', kind: 'candle' }, { id: 'wear', name: 'Одежда', kind: 'dress' }, { id: 'gift', name: 'Подарки', kind: 'toy' }],
    goods: [
      { name: 'Плед крупной вязки', desc: 'Шерсть с хлопком', price: 2490, old_price: 3200, kind: 'blanket', cat: 'home', seller: 'Тёплый дом', rating: 4.9, colors: [['молочный', '#e8dcc8'], ['винный', '#7a2f3a']] },
      { name: 'Свеча «Зимний сад»', desc: 'Ель и апельсин', price: 890, kind: 'candle', cat: 'home', seller: 'Воск и фитиль', rating: 4.8 },
      { name: 'Худи с карманом', price: 2990, old_price: 3500, kind: 'hoodie', cat: 'wear', seller: 'Мягкая вещь', rating: 4.7, colors: [['серое', '#8d939d'], ['синее', '#3f5f9a']], sizes: ['S', 'M', 'L'] },
      { name: 'Лампа на прищепке', price: 1290, kind: 'lamp', cat: 'home', seller: 'Свет', rating: 4.6 },
      { name: 'Плюшевый лис', price: 1150, kind: 'toy', cat: 'gift', seller: 'Лисья нора', rating: 4.9 },
      { name: 'Набор чая', desc: 'Шесть сортов', price: 990, kind: 'tea', cat: 'gift', seller: 'Чайная лавка', rating: 4.8 }],
    pick: { title: 'Снежный вечер', subtitle: 'чтобы никуда не выходить', items: [1, 2, 6] } },
};

const EN = {
  игрок: 'Alex', рассказчик: 'Lilian', телефон: ['Phone'],
  ходы: [
    день('Friday, 01.11.2024', '10:15', '+6°C, overcast', 'apartment on Garden Street, kitchen', ['Lilian'], {
      hm: { tp: 'apt', pp: '2', ar: '720 sq ft', ad: 'Apartment on Garden Street', sv: [
        { kd: 'power', ti: 'Bay State Power', py: 'self', bm: 'meter', tr: '0.31/kWh', fx: '10', dd: '15' },
        { kd: 'gas', ti: 'Harbor Gas', py: 'self', bm: 'meter', tr: '2.10/therm', fx: '12', dd: '10' },
        { kd: 'water', py: 'rent' },
        { kd: 'net', ti: 'Beacon Net', py: 'self', bm: 'flat', am: '-65', dd: '5', co: '14' },
      ] },
      wl: { bl: '3120', cu: '$', lv: 'medium', inc: [{ ti: 'Salary', am: '+2300', dd: '5, 20' }], bil: [{ ti: 'Rent', am: '-1900', dd: '1' }, { ti: 'Music subscription', am: '-11', dd: '14' }], trx: [{ ti: 'Rent', am: '-1900', tm: 'Today, 10:00' }] },
    }, 'Lilian puts the kettle on and nods at the pile of bills.'),
    день('Tuesday, 05.11.2024', '19:30', '+3°C, rain', 'apartment on Garden Street, kitchen', ['Lilian'], { wl: { bl: '5190', cu: '$', trx: [{ ti: 'Salary', am: '+2300', tm: 'Today, 12:00' }, { ti: 'Beacon Net', am: '-65', tm: 'Today, 19:10' }, { ti: 'Groceries for the week', am: '-165', tm: 'Today, 18:40' }] } }, 'Rain taps on the sill.'),
    день('Wednesday, 20.11.2024', '20:00', '−1°C, snow', 'apartment on Garden Street, living room', ['Lilian'], { wl: { bl: '7270', cu: '$', trx: [{ ti: 'Salary', am: '+2300', tm: 'Today, 12:00' }, { ti: 'The Binding café', am: '-18', tm: 'Today, 17:20' }, { ti: 'Winter boots', am: '-202', tm: 'Yesterday, 15:00' }] } }, 'The first snow settles on the windowsill.'),
    день('Sunday, 01.12.2024', '12:10', '−4°C, snow', 'apartment on Garden Street, kitchen', ['Lilian'], { wl: { bl: '5331', cu: '$', trx: [{ ti: 'Rent', am: '-1900', tm: 'Today, 10:00' }, { ti: 'Music subscription', am: '-11', tm: 'Yesterday' }, { ti: 'Pharmacy', am: '-28', tm: 'Yesterday, 20:15' }] } }, 'The calendar says December.'),
    день('Thursday, 05.12.2024', '21:00', '−6°C, clear', 'apartment on Garden Street, kitchen', ['Lilian'], { wl: { bl: '7486', cu: '$', trx: [{ ti: 'Salary', am: '+2300', tm: 'Today, 12:00' }, { ti: 'Groceries for the week', am: '-145', tm: 'Today, 19:20' }] } }, 'Lilian unpacks the bags.'),
    день('Tuesday, 17.12.2024', '20:05', '−4°C, snow', 'apartment on Garden Street, kitchen', ['Lilian', 'Mark'], {
      ct: [{ n: 'Lilian ❤️', nte: 'my love' }, { n: 'Mark', nte: "Lilian's brother" }, { n: 'Building super', nte: 'emergencies day and night' }],
      wl: { bl: '7404', cu: '$', trx: [{ ti: 'String lights and candles', am: '-54', tm: 'Today, 18:30' }, { ti: 'Transfer from Mark', am: '+40', tm: 'Today, 14:05', nte: 'for the tickets' }, { ti: 'The Binding café', am: '-16', tm: 'Yesterday, 17:20' }, { ti: 'North Dumplings', am: '-52', tm: 'Today, 19:52' }] },
      mp: [{ pl: 'Apartment on Garden Street', nte: 'home' }, { pl: 'North Dumplings', nte: 'the best broth' }, { pl: 'Station', nte: 'picking Mark up' }],
      cl: [{ dt: '18.12', ti: 'Meet Mark', kd: 'event', tm: '19:40' }, { dt: '31.12', ti: "New Year's Eve", kd: 'holiday' }],
      or: [
        { kd: 'food', sv: 'Zoomy', fr: 'North Dumplings', to: '8 Garden Street, apt 14', ti: 'Dumplings in broth x2, Berry lemonade, Honey cake', nt: 'The buzzer is broken, call from the street. Extra sour cream, please!', am: '52', tm: '19:52' },
        { kd: 'taxi', sv: 'Lift', fr: 'Station', to: '8 Garden Street', fo: 'Mark', am: '18', tm: '19:58' },
      ],
    }, 'Snow is coming down hard. Lilian checks how far the courier is.'),
  ],
  рубли: false,
  еда: { places: [
    { name: 'North Dumplings', address: '5 Linden Street', cuisines: ['Home cooking', 'Soups'], service: 'Zoomy', rating: 4.9, color: '#3b8fd8', open: [10, 26], min_order: 15, delivery_fee: 3, free_from: 40, eta: [25, 40], items: [
      { name: 'Dumplings in broth', desc: 'Beef and pork, herbs', portion: '12 oz', price: 14, kind: 'dumpl', section: 'Mains', hit: true },
      { name: 'Beet soup with a bun', desc: 'Slow beef stock', portion: '14 oz', price: 12, kind: 'soup', section: 'Soups' },
      { name: 'Berry lemonade', portion: '14 oz', price: 5, kind: 'drink', section: 'Drinks' },
      { name: 'Honey cake', desc: 'Eight thin layers', portion: '5 oz', price: 9, kind: 'dessert', section: 'Sweets' }] },
    { name: 'Oven & Dough', address: '21 Garden Street', cuisines: ['Pizza', 'Pasta'], service: 'Zoomy', rating: 4.8, color: '#d8452f', open: [11, 23], min_order: 20, delivery_fee: 0, eta: [30, 45], items: [
      { name: 'Margherita', desc: 'Mozzarella, basil', portion: '12 in', price: 18, kind: 'pizza', section: 'Pizza', hit: true },
      { name: 'Carbonara', portion: '11 oz', price: 17, kind: 'pasta', section: 'Pasta' }] },
    { name: 'The Binding café', address: '3 Book Lane', cuisines: ['Coffee', 'Bakery'], service: 'Zoomy', rating: 4.9, color: '#8a5a3c', open: [8, 22], min_order: 10, delivery_fee: 4, eta: [20, 30], items: [
      { name: 'Cappuccino', portion: '10 oz', price: 6, kind: 'coffee', section: 'Coffee', hit: true },
      { name: 'Cinnamon bun', portion: '4 oz', price: 5, kind: 'bake', section: 'Bakery' }] },
    { name: 'Embers', address: '9 Bridge Street', cuisines: ['Burgers'], service: 'Zoomy', rating: 4.7, color: '#e0a028', open: [12, 24], min_order: 18, delivery_fee: 5, eta: [35, 50], items: [
      { name: 'Cherry burger', portion: '11 oz', price: 16, kind: 'burger', section: 'Burgers', hit: true }] },
  ] },
  товары: { cats: [{ id: 'home', name: 'Home', kind: 'candle' }, { id: 'wear', name: 'Clothes', kind: 'dress' }, { id: 'gift', name: 'Gifts', kind: 'toy' }],
    goods: [
      { name: 'Chunky knit blanket', desc: 'Wool and cotton', price: 69, old_price: 89, kind: 'blanket', cat: 'home', seller: 'Warm House', rating: 4.9, colors: [['milk', '#e8dcc8'], ['wine', '#7a2f3a']] },
      { name: 'Winter Garden candle', desc: 'Fir and orange', price: 24, kind: 'candle', cat: 'home', seller: 'Wax & Wick', rating: 4.8 },
      { name: 'Pocket hoodie', price: 58, old_price: 72, kind: 'hoodie', cat: 'wear', seller: 'Soft Things', rating: 4.7, colors: [['grey', '#8d939d'], ['blue', '#3f5f9a']], sizes: ['S', 'M', 'L'] },
      { name: 'Clip-on lamp', price: 32, kind: 'lamp', cat: 'home', seller: 'Light', rating: 4.6 },
      { name: 'Plush fox', price: 28, kind: 'toy', cat: 'gift', seller: 'Fox Den', rating: 4.9 },
      { name: 'Tea set', desc: 'Six blends', price: 26, kind: 'tea', cat: 'gift', seller: 'Tea Shop', rating: 4.8 }],
    pick: { title: 'A snowy evening', subtitle: 'so you never have to go out', items: [1, 2, 6] } },
};

/** Сообщения, витрины и имя игрока для снимков: { игрок, телефон, чат, еда, товары, рубли }. */
export function историяТелефона(язык) {
  const д = язык === 'en' ? EN : РУ;
  const чат = [];
  д.ходы.forEach((х, i) => {
    const hud = { sc: { Dt: х.dt, T: х.t, Wt: х.wt }, cs: х.люди.map(N => ({ N, L: х.l })), us: { N: д.игрок, L: х.l }, phn: { ow: д.игрок, ...х.phn } };
    чат.push({ name: д.рассказчик, is_user: false, is_system: false, send_date: new Date(2024, 10, 1 + i).toISOString(), extra: {}, mes: `${х.текст}\n\n[HUD]\n\`\`\`json\n${JSON.stringify(hud)}\n\`\`\`` });
    if (i < д.ходы.length - 1) чат.push({ name: д.игрок, is_user: true, is_system: false, send_date: new Date(2024, 10, 1 + i).toISOString(), extra: {}, mes: '…' });
  });
  return { игрок: д.игрок, телефон: д.телефон, чат, еда: д.еда, товары: д.товары, рубли: д.рубли };
}
