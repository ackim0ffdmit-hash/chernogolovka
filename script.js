// =========================================
// НАВИГАЦИЯ, МОБИЛЬНОЕ МЕНЮ И АНИМАЦИИ
// =========================================

document.body.classList.add('js-enabled');

const menuButton = document.getElementById('menuButton');
const topNav = document.getElementById('topNav');
const header = document.getElementById('header');
const backButton = document.getElementById('backButton');
const forwardButton = document.getElementById('forwardButton');
const toTopButton = document.getElementById('toTop');

function closeMenu() {
  if (!menuButton || !topNav) return;
  topNav.classList.remove('active');
  menuButton.classList.remove('active');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Открыть меню');
}

if (menuButton && topNav) {
  menuButton.addEventListener('click', (event) => {
    event.stopPropagation();
    const willOpen = !topNav.classList.contains('active');
    topNav.classList.toggle('active', willOpen);
    menuButton.classList.toggle('active', willOpen);
    menuButton.setAttribute('aria-expanded', String(willOpen));
    menuButton.setAttribute('aria-label', willOpen ? 'Закрыть меню' : 'Открыть меню');
  });
  topNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('click', (event) => {
    if (!topNav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });
}

if (backButton) backButton.addEventListener('click', () => window.history.back());
if (forwardButton) forwardButton.addEventListener('click', () => window.history.forward());

// Шапка остаётся поверх первого экрана, а после ухода заголовка фиксируется сверху.
function updateHeaderPosition() {
  const heroTitle = document.querySelector('.hero h1');
  if (!header || !heroTitle) return;
  const shouldPin = heroTitle.getBoundingClientRect().bottom <= 0;
  header.classList.toggle('pinned', shouldPin);
  header.classList.toggle('scrolled', shouldPin);
}

// Активный пункт определяется по одной контрольной линии, а не по случайному
// порядку событий IntersectionObserver. Поэтому одновременно активна только одна ссылка.
const sectionLinks = [...document.querySelectorAll('.top-nav .nav-link[data-section]')];
const sectionById = new Map();
sectionLinks.forEach((link) => {
  const section = document.getElementById(link.dataset.section);
  if (section) sectionById.set(link.dataset.section, section);
});

function updateActiveNavigation() {
  if (!sectionLinks.length) return;
  const probeY = window.scrollY + Math.min(window.innerHeight * 0.38, 320);
  let currentId = 'home';
  for (const [id, section] of sectionById) {
    if (section.getBoundingClientRect().top + window.scrollY <= probeY) currentId = id;
  }
  sectionLinks.forEach((link) => {
    const isActive = link.dataset.section === currentId;
    link.classList.toggle('active', isActive);
    if (isActive) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

let scrollFrame = false;
function updateScrollUI() {
  if (scrollFrame) return;
  scrollFrame = true;
  requestAnimationFrame(() => {
    updateHeaderPosition();
    updateActiveNavigation();
    if (toTopButton) toTopButton.classList.toggle('visible', window.scrollY > 500);
    scrollFrame = false;
  });
}
window.addEventListener('scroll', updateScrollUI, { passive: true });
window.addEventListener('resize', updateScrollUI);
updateScrollUI();

if (toTopButton) toTopButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('visible'));
}


/* =====================================
   УПРАВЛЕНИЕ ИСЧЕЗНОВЕНИЕМ ШАПКИ
===================================== */

document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector(
        ".header, .site-header, header"
    );

    const hero = document.querySelector(
        ".hero, #home"
    );

    const heroTitle = document.querySelector(
        ".hero h1, #home h1"
    );

    if (!header || !hero || !heroTitle) return;

    function updateHeader() {
        const titleBottom = heroTitle.getBoundingClientRect().bottom;
        const heroBottom = hero.getBoundingClientRect().bottom;

        const fadeStart = 0;
        const fadeEnd = 180;

        let opacity;

        if (titleBottom > fadeStart) {
            opacity = 1;
        } else {
            opacity = Math.max(
                0,
                Math.min(1, (heroBottom / fadeEnd))
            );
        }

        header.style.opacity = opacity;

        if (opacity <= 0.02) {
            header.style.pointerEvents = "none";
        } else {
            header.style.pointerEvents = "auto";
        }
    }

    window.addEventListener("scroll", updateHeader, {
        passive: true
    });

    window.addEventListener("resize", updateHeader);

    updateHeader();
});



/* ==========================================================
   ОТЗЫВЫ О ЧЕРНОГОЛОВКЕ — 50 отзывов, оценки 1–5, листание
   ========================================================== */
(function () {
  const REVIEWS = [
    { name: 'Анна Ковалёва',      tag: 'Жительница',            date: 'май 2025',     rating: 5, text: 'Живу здесь пятый год и до сих пор радуюсь, что лес начинается буквально за домом. Утром выходишь на прогулку — сосны, тишина, белки. После Москвы это другое качество жизни.' },
    { name: 'Дмитрий Соколов',    tag: 'Гость города',          date: 'июль 2025',    rating: 5, text: 'Приезжали на выходные к друзьям и влюбились в Северное озеро. Вода прозрачная, берег песчаный, вокруг лес. Не ожидали такого от подмосковного городка.' },
    { name: 'Марина Верещагина',  tag: 'Туристка',              date: 'август 2024',  rating: 5, text: 'Прошли с детьми весь макет Солнечной системы — гениальная идея! Планеты спрятаны по всему городу, и прогулка превращается в квест. Дети до сих пор вспоминают.' },
    { name: 'Игорь Панкратов',    tag: 'Переехал из Москвы',    date: 'октябрь 2024', rating: 5, text: 'Переехал ради тишины и не пожалел ни дня. Вечером слышно птиц, а не трассу. До работы добираюсь автобусом, но этот компромисс того стоит.' },
    { name: 'Ольга Тихонова',     tag: 'Жительница',            date: 'январь 2026',  rating: 5, text: 'Зимой гора Песчанка — наше главное развлечение. Ватрушки, горки, смех до вечера. Бесплатно, рядом с домом и очень красиво.' },
    { name: 'Сергей Ланской',     tag: 'Гость города',          date: 'сентябрь 2025',rating: 5, text: 'Удивительная атмосфера наукограда: спокойные улицы, интеллигентные люди, институты среди леса. Такое сочетание больше нигде не встретишь.' },
    { name: 'Наталья Жарова',     tag: 'Жительница',            date: 'апрель 2025',  rating: 5, text: 'Город очень ухоженный: дворы зелёные, клумбы, чистые площадки. Видно, что людям не всё равно.' },
    { name: 'Павел Рогов',        tag: 'Дачник',                date: 'июнь 2025',    rating: 5, text: 'За грибами хожу прямо от калитки. Белые, подберёзовики, лисички — лес щедрый. Ради этого одного стоит здесь жить.' },
    { name: 'Екатерина Мельник',  tag: 'Туристка',              date: 'июль 2024',    rating: 5, text: 'Закат на Южном озере — одно из самых красивых зрелищ, что я видела в Подмосковье. Вода зеркальная, сосны отражаются. Фотографии получились невероятные.' },
    { name: 'Виктор Нечаев',      tag: 'Рыбак',                 date: 'август 2025',  rating: 5, text: 'Отличная рыбалка на Северном озере: щука, окунь, карп. Берега удобные, подъезд есть. Тихо, красиво — что ещё нужно?' },
    { name: 'Алина Фомина',       tag: 'Студентка',             date: 'май 2025',     rating: 5, text: 'Обожаю местные мозаики и стрит-арт. Идёшь по обычному двору — и вдруг космос на стене. Город с характером.' },
    { name: 'Роман Дьяков',       tag: 'Житель',                date: 'февраль 2026', rating: 5, text: 'Лыжные трассы рядом с домом — мечта. Зимой катаюсь три раза в неделю, лес сказочный.' },
    { name: 'Татьяна Беляева',    tag: 'Мама двоих детей',      date: 'сентябрь 2025',rating: 5, text: 'Сильные школы и кружки, ребёнок ходит на робототехнику и горит наукой. Для семьи с детьми город отличный.' },
    { name: 'Максим Гордеев',     tag: 'Переехал из Москвы',    date: 'март 2025',    rating: 5, text: 'Воздух! Сосны, лес, никакой городской пыли. Дышится легко уже с первого дня.' },
    { name: 'Юлия Астахова',      tag: 'Жительница',            date: 'июнь 2024',    rating: 5, text: 'Дети гуляют во дворе сами — я спокойна. Город маленький, безопасный, все друг друга знают.' },
    { name: 'Андрей Шевцов',      tag: 'Житель',                date: 'ноябрь 2025',  rating: 5, text: 'Лекции в Доме учёных, концерты, библиотека — культурная жизнь скромная, но живая. И всё в пешей доступности.' },
    { name: 'Светлана Ершова',    tag: 'Жительница',            date: 'январь 2025',  rating: 5, text: 'Каток зимой — центр притяжения всей семьи. Вечером музыка, гирлянды, горячий чай. Уютно по-настоящему.' },
    { name: 'Кирилл Устинов',     tag: 'Гость города',          date: 'сентябрь 2024',rating: 5, text: 'Попал на день города — ярмарки, музыка, экскурсии. Маленький город, а праздник на уровне столицы.' },
    { name: 'Вера Царёва',        tag: 'Паломница',             date: 'апрель 2024',  rating: 5, text: 'Тихий красивый храм, ухоженная территория. Место, где отдыхаешь душой.' },
    { name: 'Денис Хромов',       tag: 'Велосипедист',          date: 'май 2026',     rating: 5, text: 'Отличные маршруты для велосипеда: лес, озёра, ровные дороги. За выходные объехал весь город и окрестности.' },
    { name: 'Оксана Ильина',      tag: 'Жительница',            date: 'июль 2025',    rating: 5, text: 'Белки берут орешки с руки, синицы садятся на ладонь. Дети в восторге, да и я тоже.' },
    { name: 'Артём Юдин',         tag: 'Переехал из Москвы',    date: 'декабрь 2025', rating: 5, text: 'Продали квартиру в Москве, купили здесь дом. Тишина, лес, наука рядом. Лучшее решение за последние годы.' },
    { name: 'Леонид Кравцов',     tag: 'Гость города',          date: 'июнь 2025',    rating: 4, text: 'Город прекрасный: лес, озёра, воздух. Но вечером присесть негде — кафе мало, и те закрываются рано.' },
    { name: 'Ирина Волкова',      tag: 'Жительница',            date: 'август 2025',  rating: 4, text: 'Природа — на пять баллов, а вот развлечений для взрослых почти нет: за кино и концертами приходится ездить в Москву.' },
    { name: 'Никита Орлов',       tag: 'Гость города',          date: 'май 2024',     rating: 4, text: 'Красивый, зелёный, спокойный город. Снимаю звезду за дороги на окраинах — местами откровенно разбиты.' },
    { name: 'Галина Прохорова',   tag: 'Жительница',            date: 'октябрь 2025', rating: 4, text: 'Живу и радуюсь тишине, но автобус до Москвы ходит редко. Без машины чувствуешь себя отрезанной от мира.' },
    { name: 'Станислав Руднев',   tag: 'Турист',                date: 'июль 2025',    rating: 4, text: 'Озёра шикарные, но в жаркие выходные яблоку негде упасть. Приезжайте утром или в будни — тогда кайф.' },
    { name: 'Полина Савельева',   tag: 'Жительница',            date: 'сентябрь 2025',rating: 4, text: 'Парки и площадки хорошие, детям нравится. Не хватает нормальных велодорожек — приходится делить тротуар с пешеходами.' },
    { name: 'Егор Тарасов',       tag: 'Студент',               date: 'март 2024',    rating: 4, text: 'Наукоград впечатляет, но экскурсии в институты бывают редко. Хотелось бы чаще открывать двери для всех желающих.' },
    { name: 'Людмила Наумова',    tag: 'Жительница',            date: 'ноябрь 2024',  rating: 4, text: 'Уютно, спокойно, красиво. Но цены в магазинах заметно выше московских — это удивляет.' },
    { name: 'Валентин Гусев',     tag: 'Рыбак',                 date: 'август 2024',  rating: 4, text: 'Клёв отличный, места красивые. Звезду снял за мусор, который оставляют после пикников на берегах.' },
    { name: 'Ксения Лапина',      tag: 'Гостья города',         date: 'октябрь 2024', rating: 4, text: 'Осенью здесь сказочно красиво — золотой лес отражается в озёрах. Но тротуары в дождь превращаются в испытание.' },
    { name: 'Борис Щукин',        tag: 'Пенсионер',             date: 'февраль 2025', rating: 4, text: 'Для спокойной жизни на пенсии город идеален. Минус один: в поликлинике очереди, к узким специалистам не попасть.' },
    { name: 'Алиса Морозова',     tag: 'Студентка',             date: 'декабрь 2024', rating: 4, text: 'Учусь и живу здесь, нравятся природа и люди. Но молодёжи скучновато: ни кино, ни боулинга, ни площадок для встреч.' },
    { name: 'Владимир Жуков',     tag: 'Сотрудник института',   date: 'июнь 2026',    rating: 4, text: 'Работаю в институте, город люблю. Но дорога до Москвы выматывает: автобусы переполнены, расписание неудобное.' },
    { name: 'Зоя Ковальчук',      tag: 'Жительница',            date: 'апрель 2026',  rating: 4, text: 'Дворы зелёные, тихие, соседи прекрасные. А вот парковка вечером — квест: машин больше, чем мест.' },
    { name: 'Тимур Ахметов',      tag: 'Гость города',          date: 'май 2025',     rating: 4, text: 'Гостил неделю: воздух, лес, озеро — всё отлично. Интернет и связь без нареканий. Вернусь ещё.' },
    { name: 'Аркадий Виноградов', tag: 'Гость города',          date: 'июль 2024',    rating: 3, text: 'Днём хорошо: лес, вода, прогулки. Вечером делать нечего — город засыпает в девять. На пару дней — норм, на дольше — скучно.' },
    { name: 'Маргарита Данилова', tag: 'Переехала из Москвы',   date: 'сентябрь 2024',rating: 3, text: 'Природа на пятёрку, инфраструктура на тройку. Аптеки, сервисы, доставка — всё медленнее и беднее, чем в большом городе.' },
    { name: 'Геннадий Ионов',     tag: 'Житель',                date: 'октябрь 2025', rating: 3, text: 'Центр ухоженный, а на окраинах дороги разбиты, освещение слабое. Контраст слишком заметный.' },
    { name: 'Инга Соловьёва',     tag: 'Гостья города',         date: 'март 2025',    rating: 3, text: 'Милый городок, но магазины закрываются рано, выбор скромный. За покупками всё равно едешь в Москву.' },
    { name: 'Ростислав Пименов',  tag: 'Житель',                date: 'январь 2025',  rating: 3, text: 'Тишина и лес — плюс. Медицина — минус: запись, очереди, специалистов не хватает. Смешанные чувства.' },
    { name: 'Тамара Юрьева',      tag: 'Жительница',            date: 'ноябрь 2025',  rating: 3, text: 'Утренние автобусы в Москву переполнены, ехать стоя час с лишним. Природа красивая, но логистика выматывает.' },
    { name: 'Феликс Ежов',        tag: 'Турист',                date: 'август 2025',  rating: 3, text: 'Ехал за наукоградом, а музеи и выставки оказались закрыты или по записи. Ожидания не совпали с реальностью.' },
    { name: 'Лариса Осипова',     tag: 'Жительница',            date: 'февраль 2026', rating: 3, text: 'Летом город прекрасен, зимой снег чистят плохо: дворы и тротуары в каше. Сезонность очень чувствуется.' },
    { name: 'Эдуард Нилов',       tag: 'Житель',                date: 'апрель 2025',  rating: 2, text: 'Пробки на въезде, парковок нет, тротуары кое-где в лужах. Природа не компенсирует бытовые неудобства.' },
    { name: 'Жанна Цветкова',     tag: 'Бывшая жительница',     date: 'июнь 2024',    rating: 2, text: 'Молодёжи здесь ловить нечего: ни кино, ни клубов, ни нормальных кафе. Через год уехала обратно в Москву.' },
    { name: 'Спартак Голубев',    tag: 'Житель',                date: 'декабрь 2025', rating: 2, text: 'Цены растут, ЖКХ дорожает, освещение во дворах слабое. Красивая картинка и неудобная реальность.' },
    { name: 'Карина Шестакова',   tag: 'Жительница',            date: 'март 2026',    rating: 1, text: 'Записаться к врачу — квест на недели, очереди огромные. Природа прекрасная, но здоровье важнее видов из окна.' },
    { name: 'Олег Ярцев',         tag: 'Житель',                date: 'май 2026',     rating: 1, text: 'После дождя улицы превращаются в реки, ямы не ремонтируют годами. Обещания благоустройства так и остаются обещаниями.' }
  ];

  function initReviews() {
    const section = document.getElementById('reviewsAll');
    if (!section) return; // на других страницах блока нет — код просто не работает

    const grid      = document.getElementById('revGrid');
    const viewport  = document.getElementById('revViewport');
    const prevBtn   = document.getElementById('revPrev');
    const nextBtn   = document.getElementById('revNext');
    const counter   = document.getElementById('revCounter');
    const bar       = document.getElementById('revBar');
    const filtersBox= document.getElementById('revFilters');
    const avgEl     = document.getElementById('revAvg');
    const avgStars  = document.getElementById('revAvgStars');
    const countEl   = document.getElementById('revCount');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let filter = 'all';
    let page = 0;
    let per = getPer();

    function getPer() {
      const w = window.innerWidth;
      return w > 1024 ? 3 : w > 640 ? 2 : 1;
    }
    const starsHTML = r => '<span class="on">' + '★'.repeat(r) + '</span>' + '★'.repeat(5 - r);
    const list  = () => filter === 'all' ? REVIEWS : REVIEWS.filter(r => r.rating === filter);
    const pages = () => Math.max(1, Math.ceil(list().length / per));

    /* Сводка: средний рейтинг и количество */
    const avg = REVIEWS.reduce((s, r) => s + r.rating, 0) / REVIEWS.length;
    avgEl.textContent = avg.toFixed(1).replace('.', ',');
    avgStars.innerHTML = starsHTML(Math.round(avg));
    countEl.textContent = REVIEWS.length + ' отзывов · оценки 1–5';

    /* Фильтры по звёздам */
    [['all', 'Все'], [5, '5 ★'], [4, '4 ★'], [3, '3 ★'], [2, '2 ★'], [1, '1 ★']].forEach(([val, label]) => {
      const n = val === 'all' ? REVIEWS.length : REVIEWS.filter(r => r.rating === val).length;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'rev-filter' + (val === 'all' ? ' active' : '');
      b.setAttribute('aria-pressed', String(val === 'all'));
      b.innerHTML = label + '<i>' + n + '</i>';
      b.addEventListener('click', () => {
        filter = val === 'all' ? 'all' : Number(val);
        page = 0;
        filtersBox.querySelectorAll('.rev-filter').forEach(x => {
          const on = x === b;
          x.classList.toggle('active', on);
          x.setAttribute('aria-pressed', String(on));
        });
        render();
      });
      filtersBox.appendChild(b);
    });

    function cardHTML(r) {
      return '<article class="rev-card">'
        + '<div class="rev-head"><span class="rev-avatar">' + r.name.charAt(0) + '</span>'
        + '<div class="rev-who"><b>' + r.name + '</b><span>' + r.tag + '</span></div></div>'
        + '<div class="rev-rate"><span class="stars" aria-label="Оценка ' + r.rating + ' из 5">' + starsHTML(r.rating) + '</span>'
        + '<span class="rev-badge r' + r.rating + '">' + r.rating + '.0</span></div>'
        + '<p class="rev-text">«' + r.text + '»</p>'
        + '<span class="rev-date">' + r.date + '</span></article>';
    }

    function render() {
      const items = list();
      const total = pages();
      if (page >= total) page = total - 1;
      const slice = items.slice(page * per, page * per + per);
      grid.style.setProperty('--per', per);
      grid.innerHTML = slice.length
        ? slice.map(cardHTML).join('')
        : '<div class="rev-empty">Отзывов с такой оценкой пока нет.</div>';
      counter.textContent = (page + 1) + ' / ' + total;
      bar.style.width = ((page + 1) / total * 100) + '%';
      if (!reduceMotion) { grid.classList.remove('swap'); void grid.offsetWidth; grid.classList.add('swap'); }
    }

    /* Листание по кругу: стрелки, клавиатура, свайп */
    const go = d => { const t = pages(); page = (page + d + t) % t; render(); };
    prevBtn.addEventListener('click', () => go(-1));
    nextBtn.addEventListener('click', () => go(1));

    section.tabIndex = 0;
    section.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft')  { e.preventDefault(); go(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    });

    let sx = 0, sy = 0;
    viewport.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    viewport.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    }, { passive: true });

    /* При изменении ширины экрана меняем число карточек на странице */
    let rt;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => {
        const p = getPer();
        if (p !== per) {
          const first = page * per;
          per = p;
          page = Math.min(Math.floor(first / per), pages() - 1);
          render();
        }
      }, 150);
    });

    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initReviews);
  else initReviews();
})();

/* ==========================================================
   ИНТЕРЕСНЫЕ МЕСТА — блок 04: карточки как отзывы, оценки, листание
   Данные совпадают с объектами карты (map.html).
   Чтобы добавить место — допиши строку в PLACES_DATA.
   ========================================================== */
(function () {
  const CATS = {
    nature:    { name: 'Природа и отдых',        color: '#4cd8a0', icon: '<path d="M12 3l5 7h-3l4 6H6l4-6H7z"/><path d="M12 16v5"/>' },
    leisure:   { name: 'Парки и досуг',          color: '#f2b134', icon: '<path d="M12 3l2.2 5.6L20 10l-5.8 1.4L12 17l-2.2-5.6L4 10l5.8-1.4z"/>' },
    science:   { name: 'Наука и образование',    color: '#3aa0ff', icon: '<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-60 12 12)"/>' },
    solar:     { name: 'Макет Солнечной системы',color: '#c9ec5a', icon: '<circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10" ry="3.5" transform="rotate(-20 12 12)"/>' },
    culture:   { name: 'Культура и музеи',       color: '#b68cff', icon: '<path d="M4 20h16M6 20V8l6-4 6 4v12"/><path d="M10 20v-6h4v6"/>' },
    monuments: { name: 'Памятники и скульптуры', color: '#ff7a8a', icon: '<path d="M10 21V8l2-5 2 5v13"/><path d="M7 21h10"/>' },
    streetart: { name: 'Стрит-арт',              color: '#ff8a3d', icon: '<rect x="8" y="9" width="8" height="12" rx="1.6"/><path d="M10 9V7h4v2M12 7V4"/><path d="M18 5l1.5-1M18.5 8H21"/>' },
    temples:   { name: 'Храмы',                  color: '#d9c27a', icon: '<path d="M12 2v4M10 4h4"/><path d="M6 21v-9l6-4 6 4v9"/><path d="M10 21v-4h4v4"/>' }
  };

  const PLACES_DATA = [
    { n: 'Северное озеро',            c: 'nature',    r: 4.9, t: 'Большое прозрачное озеро в лесу: купание, рыбалка, песчаные берега.' },
    { n: 'Южное озеро',               c: 'nature',    r: 4.7, t: 'Округлое озеро у восточной окраины: пирсы, освещение, спортплощадки.' },
    { n: 'Гора Песчанка',             c: 'nature',    r: 4.6, t: 'Насыпная вершина около 50 м: зимой ватрушки и склон, летом вид на лес.' },
    { n: '«Освещёнка»',               c: 'nature',    r: 4.5, t: 'Лесная кольцевая тропа: летом бег и прогулки, зимой лыжные трассы.' },

    { n: 'Сквер Халатникова',         c: 'leisure',   r: 4.8, t: 'Амфитеатр, площадки, научная проекция на стену и скульптура «Сингулярность».' },
    { n: 'Ипподром «Хорсека»',        c: 'leisure',   r: 4.6, t: 'Конные тренировки, лесные тропы и средневековый фестиваль с турнирами.' },
    { n: 'Арт-теплица',               c: 'leisure',   r: 4.4, t: 'Арт-пространство притяжения молодёжи: дискотеки и танцевальные вечера.' },

    { n: 'Школа с обсерваторией',     c: 'science',   r: 4.7, t: 'Башня с обсерваторией и планетарием, лаборатории и премия Совмина СССР.' },
    { n: 'Дорога вдоль институтов',   c: 'science',   r: 4.3, t: 'Институтский проспект с пояснительными табличками о науке города.' },

    { n: 'Солнце',                    c: 'solar',     r: 4.8, t: 'Старт макета Солнечной системы на поляне у школы и обсерватории.' },
    { n: 'Меркурий',                  c: 'solar',     r: 4.4, t: 'Первая планета маршрута, в нескольких десятках метров от Солнца.' },
    { n: 'Венера',                    c: 'solar',     r: 4.4, t: 'Следующая точка макета вдоль главной аллеи города.' },
    { n: 'Земля',                     c: 'solar',     r: 4.6, t: 'Шар из зелёного авантюрина — наша планета в масштабе 1 : 1,5 млрд.' },
    { n: 'Марс',                      c: 'solar',     r: 4.5, t: 'Шар из тигрового глаза в конце стартовой площадки макета.' },
    { n: 'Юпитер',                    c: 'solar',     r: 4.7, t: 'Гигант на центральной площади имени академика Фортова.' },
    { n: 'Сатурн',                    c: 'solar',     r: 4.6, t: 'Планета с кольцами рядом с бульваром академика Мержанова.' },
    { n: 'Уран',                      c: 'solar',     r: 4.3, t: 'Спрятан в лесу на пересечении Осипьяна и просеки Лесной улицы.' },
    { n: 'Нептун',                    c: 'solar',     r: 4.5, t: 'Финал маршрута на Северном проезде, за институтом ИФАВ РАН.' },

    { n: 'Памятник учёным',           c: 'monuments', r: 4.8, t: 'Открыт в 2016-м к 120-летию Семёнова; на некоторых стульях можно посидеть.' },
    { n: 'Мемориал погибшим в ВОВ',   c: 'monuments', r: 4.6, t: 'Обелиск памяти земляков, не вернувшихся с войны.' },

    { n: 'Граффити (первая метка)',   c: 'streetart', r: 4.2, t: 'Уличное искусство во дворах: яркая роспись на стене обычного дома.' },
    { n: 'Граффити (вторая метка)',   c: 'streetart', r: 4.2, t: 'Ещё одна точка городского стрит-арта на карте наукограда.' },
    { n: 'Граффити (третья метка)',   c: 'streetart', r: 4.3, t: 'Граффити с Эйнштейном — наука как уличное искусство.' },

    { n: 'Церковь',                   c: 'temples',   r: 4.0, t: 'Храм в процессе строительства: место меняется прямо на глазах.' }
  ];

  function initPlaces() {
    const section = document.getElementById('places');
    const grid = document.getElementById('plGrid');
    if (!section || !grid) return;

    const viewport = document.getElementById('plViewport');
    const prevBtn  = document.getElementById('plPrev');
    const nextBtn  = document.getElementById('plNext');
    const counter  = document.getElementById('plCounter');
    const bar      = document.getElementById('plBar');
    const filters  = document.getElementById('plFilters');
    const avgEl    = document.getElementById('plAvg');
    const avgStars = document.getElementById('plAvgStars');
    const countEl  = document.getElementById('plCount');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let filter = 'all';
    let page = 0;
    let per = getPer();

    function getPer() { const w = window.innerWidth; return w > 1024 ? 3 : w > 640 ? 2 : 1; }
    const hexToRgb = h => { const n = parseInt(h.replace('#',''),16); return [(n>>16)&255,(n>>8)&255,n&255].join(','); };
    const starsHTML = r => '<span class="on">' + '★'.repeat(Math.round(r)) + '</span>' + '★'.repeat(5 - Math.round(r));
    const list  = () => filter === 'all' ? PLACES_DATA : PLACES_DATA.filter(p => p.c === filter);
    const pages = () => Math.max(1, Math.ceil(list().length / per));

    const avg = PLACES_DATA.reduce((s, p) => s + p.r, 0) / PLACES_DATA.length;
    avgEl.textContent = avg.toFixed(1).replace('.', ',');
    avgStars.innerHTML = starsHTML(avg);
    countEl.textContent = PLACES_DATA.length + ' мест · средняя оценка';

    const used = Object.keys(CATS).filter(k => PLACES_DATA.some(p => p.c === k));
    [['all', 'Все']].concat(used.map(k => [k, CATS[k].name])).forEach(([val, label]) => {
      const n = val === 'all' ? PLACES_DATA.length : PLACES_DATA.filter(p => p.c === val).length;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pl-filter' + (val === 'all' ? ' active' : '');
      b.setAttribute('aria-pressed', String(val === 'all'));
      b.innerHTML = label + '<i>' + n + '</i>';
      b.addEventListener('click', () => {
        filter = val; page = 0;
        filters.querySelectorAll('.pl-filter').forEach(x => {
          const on = x === b;
          x.classList.toggle('active', on);
          x.setAttribute('aria-pressed', String(on));
        });
        render();
      });
      filters.appendChild(b);
    });

    function cardHTML(p) {
      const c = CATS[p.c] || { name: 'Место', color: '#2de2c4', icon: '' };
      return '<article class="pl-card" style="--c:' + c.color + ';--rgb:' + hexToRgb(c.color) + '">'
        + '<div class="pl-head"><span class="pl-ico"><svg viewBox="0 0 24 24" aria-hidden="true">' + c.icon + '</svg></span>'
        + '<div class="pl-who"><b>' + p.n + '</b><span>' + c.name + '</span></div></div>'
        + '<div class="pl-rate"><span class="stars" aria-label="Оценка ' + p.r + ' из 5">' + starsHTML(p.r) + '</span>'
        + '<span class="pl-badge">' + p.r.toFixed(1).replace('.', ',') + '</span></div>'
        + '<p class="pl-text">' + p.t + '</p>'
        + '<a class="pl-link" href="map.html">Показать на карте <span>↗</span></a></article>';
    }

    function render() {
      const items = list(), total = pages();
      if (page >= total) page = total - 1;
      const slice = items.slice(page * per, page * per + per);
      grid.style.setProperty('--per', per);
      grid.innerHTML = slice.length ? slice.map(cardHTML).join('') : '<div class="pl-empty">В этой категории пока нет мест.</div>';
      counter.textContent = (page + 1) + ' / ' + total;
      bar.style.width = ((page + 1) / total * 100) + '%';
      if (!reduceMotion) { grid.classList.remove('swap'); void grid.offsetWidth; grid.classList.add('swap'); }
    }

    const go = d => { const t = pages(); page = (page + d + t) % t; render(); };
    prevBtn.addEventListener('click', () => go(-1));
    nextBtn.addEventListener('click', () => go(1));

    section.tabIndex = 0;
    section.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft')  { e.preventDefault(); go(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    });

    let sx = 0, sy = 0;
    viewport.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    viewport.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    }, { passive: true });

    let rt;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => {
        const p = getPer();
        if (p !== per) { const first = page * per; per = p; page = Math.min(Math.floor(first / per), pages() - 1); render(); }
      }, 150);
    });

    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initPlaces);
  else initPlaces();
})();

/* ==========================================================
   МАРШРУТЫ — блок 03: три маршрута по местам из блока 04
   ========================================================== */
(function () {
  const RC = {
    nature:    { n: 'Природа и отдых',         c: '#4cd8a0' },
    leisure:   { n: 'Парки и досуг',           c: '#f2b134' },
    science:   { n: 'Наука и образование',     c: '#3aa0ff' },
    solar:     { n: 'Солнечная система',       c: '#c9ec5a' },
    monuments: { n: 'Памятники',               c: '#ff7a8a' },
    streetart: { n: 'Стрит-арт',               c: '#ff8a3d' },
    temples:   { n: 'Храмы',                   c: '#d9c27a' }
  };

  const ROUTES = [
    {
      id: 'city', num: '01', color: '#f2b134', name: 'Городские прогулки',
      sub: 'Сквер, площади, планеты и уличное искусство центра',
      kicker: 'Маршрут 01 · центр города',
      lead: 'Знакомство с Черноголовкой за одну прогулку: от вечернего сквера с амфитеатром через бульвары и площади со скульптурами планет — к мемориалу, строящемуся храму и граффити с Эйнштейном. Почти без подъёмов, целиком по асфальту и плитке.',
      meta: ['4,0 км', '1,5–2 ч', '8 точек'],
      stats: [['Длина', '≈ 4,0 км'], ['В пути', '1,5–2 часа'], ['Точек', '8'], ['Сложность', 'Легко', 1]],
      chips: ['Круглый год', 'Асфальт и плитка', 'Можно с коляской'],
      advice: 'Приходите ближе к вечеру: сквер Халатникова и проекция научного арта включают подсветку, а планеты на площадях красиво освещены — финальный отрезок до граффити лучше пройти засветло.',
      icon: '<path d="M4 21h16M6 21V9l5-4 5 4v12"/><path d="M9.5 21v-5h3v5"/><path d="M9 11h2M13 11h2"/>',
      stops: [
        { n: 'Сквер Халатникова', c: 'leisure', x: 66, y: 340, w: '4 мин', t: 'Старт у амфитеатра и скульптуры «Сингулярность». Вечером на стену соседнего дома ложится проекция научного арта.' },
        { n: 'Арт-теплица', c: 'leisure', x: 73, y: 314, w: '3 мин', t: 'Арт-пространство в двух шагах от сквера: молодёжные вечера, танцы и дискотеки — ночная жизнь наукограда.' },
        { n: 'Сатурн', c: 'solar', x: 92, y: 315, w: '8 мин', t: 'Первая планета на пути: стеклянная призма с кольцами у бульвара академика Мержанова.' },
        { n: 'Юпитер', c: 'solar', x: 87, y: 381, w: '6 мин', t: 'Полосатый гигант на центральной площади имени академика Фортова — главная площадь города.' },
        { n: 'Мемориал погибшим в ВОВ', c: 'monuments', x: 84, y: 425, w: '2 мин', t: 'Обелиск памяти земляков, не вернувшихся с войны. Тихое место в центре, где стоит задержаться.' },
        { n: 'Церковь', c: 'temples', x: 73, y: 431, w: '5 мин', t: 'Храм, который строят прямо сейчас: редкая возможность увидеть, как у города появляется новый силуэт.' },
        { n: 'Памятник учёным', c: 'monuments', x: 109, y: 416, w: '20 мин', t: 'Скульптура о творческом союзе: «один придумывает, другой реализует». На некоторых стульях можно посидеть.' },
        { n: 'Граффити (третья метка)', c: 'streetart', x: 212, y: 253, w: '', t: 'Финал — Эйнштейн на стене дома. Самый длинный переход маршрута приводит туда, где наука вышла из лабораторий прямо на улицу.' }
      ]
    },
    {
      id: 'science', num: '02', color: '#3aa0ff', name: 'Научный маршрут',
      sub: 'Весь макет Солнечной системы и институты наукограда',
      kicker: 'Маршрут 02 · масштаб 1 : 1,5 млрд',
      lead: 'Полный путь по макету Солнечной системы: от школьной обсерватории и стартовой площадки с Солнцем — через Юпитер, Сатурн и Институтский проспект — к Урану в лесу и Нептуну за институтами. Планета за планетой растягивается на весь город.',
      meta: ['6,0 км', '2–2,5 ч', '8 точек'],
      stats: [['Длина', '≈ 6,0 км'], ['В пути', '2–2,5 часа'], ['Точек', '8 + 3'], ['Сложность', 'Средне', 2]],
      chips: ['Круглый год', 'Асфальт + лесная просека', 'Все 9 планет'],
      advice: 'Возьмите воду и удобную обувь: между Сатурном и Ураном самый длинный пеший отрезок, а финал у Нептуна — почти на окраине. Обратно удобно вернуться вдоль институтов по Северному проезду.',
      icon: '<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-60 12 12)"/>',
      stops: [
        { n: 'Школа с обсерваторией', c: 'science', x: 146, y: 411, w: '2 мин', t: 'Старт у башни с обсерваторией и планетарием. Проект школы получил Премию Совета министров СССР и рекомендацию к тиражированию.' },
        { n: 'Солнце', c: 'solar', x: 142, y: 420, w: '3 мин', extra: ['Меркурий', 'Венера', 'Земля'], t: 'Стартовая площадка макета на поляне у школы. В нескольких десятках метров друг от друга — Меркурий, Венера и Земля из зелёного авантюрина.' },
        { n: 'Марс', c: 'solar', x: 122, y: 413, w: '6 мин', t: 'Шар из тигрового глаза в конце стартовой площадки. Дальше планеты разъезжаются по всему городу.' },
        { n: 'Юпитер', c: 'solar', x: 87, y: 381, w: '8 мин', t: 'Самая большая планета макета — на центральной площади имени академика Фортова.' },
        { n: 'Сатурн', c: 'solar', x: 92, y: 315, w: '12 мин', t: 'Кольца у бульвара академика Мержанова. Отсюда начинается длинный переход на северо-восток.' },
        { n: 'Дорога вдоль институтов', c: 'science', x: 184, y: 300, w: '14 мин', t: 'Институтский проспект с пояснительными табличками: по пути читаешь, чем занимаются лаборатории наукограда.' },
        { n: 'Уран', c: 'solar', x: 134, y: 207, w: '28 мин', t: 'Планета, спрятанная в лесу на пересечении улицы Академика Осипьяна и просеки Лесной. Здесь маршрут пересекается с лесным.' },
        { n: 'Нептун', c: 'solar', x: 391, y: 144, w: '', t: 'Финальная точка на Северном проезде, за Институтом физиологически активных веществ РАН. Дальше — только лес.' }
      ]
    },
    {
      id: 'nature', num: '03', color: '#4cd8a0', name: 'Тропы природы',
      sub: 'Два озера, гора Песчанка и лесная кольцевая тропа',
      kicker: 'Маршрут 03 · лесная сторона',
      lead: 'Лесная сторона города: благоустроенное Южное озеро, кольцевая тропа «Освещёнка», насыпная гора с видом на сосны и большое прозрачное Северное озеро. Между южной и северной водой — длинный переход по лесной просеке, по пути попадётся Уран.',
      meta: ['7,0 км', '2,5–3 ч', '5 точек'],
      stats: [['Длина', '≈ 7,0 км'], ['В пути', '2,5–3 часа'], ['Точек', '5'], ['Сложность', 'Средне', 2]],
      chips: ['Лучше с апреля по октябрь', 'Грунт и лесные тропы', 'Зимой — лыжня'],
      advice: 'Выходите утром или в будни: на Северном озере в жаркие выходные многолюдно. Зимой «Освещёнка» превращается в лыжню, а Песчанка — в склон для ватрушек, и маршрут сокращается до южной петли.',
      icon: '<path d="M12 3l5 7h-3l4 6H6l4-6H7z"/><path d="M12 16v5"/>',
      stops: [
        { n: 'Южное озеро', c: 'nature', x: 163, y: 476, w: '7 мин', t: 'Старт на восточной окраине: округлое озеро около 5 га с песчаным дном, пирсами, освещением и спортплощадками.' },
        { n: '«Освещёнка»', c: 'nature', x: 217, y: 480, w: '14 мин', t: 'Кольцевая лесная тропа в несколько километров: летом бег и прогулки, зимой — лыжные трассы.' },
        { n: 'Гора Песчанка', c: 'nature', x: 130, y: 541, w: '35 мин', t: 'Насыпная вершина около 50 метров. Зимой — ватрушки и склон, летом — вид на сосновый лес. Отсюда начинается длинный переход на север.' },
        { n: 'Уран', c: 'solar', x: 134, y: 207, w: '22 мин', t: 'Планета в лесу на пересечении Осипьяна и просеки Лесной: точка, где лесной маршрут встречается с научным.' },
        { n: 'Северное озеро', c: 'nature', x: 274, y: 79, w: '', t: 'Финал в 3 км от города: бывший песчаный карьер площадью более 1,5 кв. км и глубиной до 17 метров. Прозрачная вода, песчаные берега, купание и рыбалка.' }
      ]
    }
  ];

  function initRoutes() {
    const tabsBox = document.getElementById('rtTabs');
    const layer   = document.getElementById('rtLayer');
    const stopsEl = document.getElementById('rtStops');
    if (!tabsBox || !layer || !stopsEl) return;

    const panel   = document.getElementById('rtPanel');
    const mapEl   = document.getElementById('rtMap');
    const tip     = document.getElementById('rtTip');
    const legend  = document.getElementById('rtLegend');
    const kicker  = document.getElementById('rtKicker');
    const titleEl = document.getElementById('rtTitle');
    const leadEl  = document.getElementById('rtLead');
    const statsEl = document.getElementById('rtStats');
    const adviceEl= document.getElementById('rtAdvice');
    const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(','); };
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    let cur = ROUTES[0], locked = null, line = null, glow = null, runner = null, len = 0;
    let raf = 0, t0 = 0, visible = false;

    /* --- вкладки --- */
    ROUTES.forEach((r, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'rt-tab';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(i === 0));
      b.id = 'rtTab-' + r.id;
      b.style.setProperty('--c', r.color);
      b.style.setProperty('--rgb', rgb(r.color));
      b.innerHTML =
        '<span class="rt-tab-top"><i class="rt-tab-num">' + r.num + '</i>' +
        '<svg class="rt-tab-ico" viewBox="0 0 24 24" aria-hidden="true">' + r.icon + '</svg></span>' +
        '<b>' + esc(r.name) + '</b><span class="rt-tab-sub">' + esc(r.sub) + '</span>' +
        '<span class="rt-tab-meta">' + r.meta.map(m => '<i>' + esc(m) + '</i>').join('') + '</span>';
      b.addEventListener('click', () => select(i));
      b.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const n = (i + (e.key === 'ArrowRight' ? 1 : ROUTES.length - 1)) % ROUTES.length;
          select(n);
          tabsBox.children[n].focus();
        }
      });
      tabsBox.appendChild(b);
    });

    /* --- гладкая линия через точки --- */
    function pathOf(pts) {
      let d = 'M' + pts[0].x + ' ' + pts[0].y;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, k = .2;
        d += ' C' + (p1.x + (p2.x - p0.x) * k).toFixed(1) + ' ' + (p1.y + (p2.y - p0.y) * k).toFixed(1) +
             ', ' + (p2.x - (p3.x - p1.x) * k).toFixed(1) + ' ' + (p2.y - (p3.y - p1.y) * k).toFixed(1) +
             ', ' + p2.x + ' ' + p2.y;
      }
      return d;
    }

    /* --- бегущий огонёк вдоль маршрута --- */
    function stopRunner() { if (raf) { cancelAnimationFrame(raf); raf = 0; } t0 = 0; }
    function tick(ts) {
      raf = 0;
      if (!visible || RM || !line || !runner) return;
      if (!t0) t0 = ts;
      const k = ((ts - t0) / 9000) % 1;
      const p = line.getPointAtLength(len * k);
      runner.setAttribute('cx', p.x);
      runner.setAttribute('cy', p.y);
      runner.style.opacity = (k < .02 || k > .98) ? '0' : '.95';
      raf = requestAnimationFrame(tick);
    }
    function startRunner() { if (!raf && visible && !RM && line) raf = requestAnimationFrame(tick); }

    /* --- подсветка точки --- */
    function mark(i) {
      layer.querySelectorAll('.rt-node').forEach(n => n.classList.toggle('on', +n.dataset.i === i));
      stopsEl.querySelectorAll('.rt-stop').forEach(s => s.classList.toggle('active', +s.dataset.i === i));
      if (i === null || !cur.stops[i]) { tip.hidden = true; return; }
      const s = cur.stops[i], col = (RC[s.c] || {}).c || '#2de2c4';
      tip.textContent = s.n;
      tip.hidden = false;
      tip.style.setProperty('--tiprgb', rgb(col));
      tip.style.left = Math.min(84, Math.max(16, s.x / 460 * 100)) + '%';
      tip.style.top = (s.y / 620 * 100) + '%';
    }
    const rest = () => mark(locked);

    /* --- отрисовка маршрута --- */
    function render() {
      const col = cur.color, d = pathOf(cur.stops);
      stopRunner();

      layer.innerHTML =
        '<path class="rt-line-glow" d="' + d + '" stroke="' + col + '"/>' +
        '<path class="rt-line" d="' + d + '" stroke="' + col + '"/>' +
        '<circle class="rt-runner" r="4.5" cx="-20" cy="-20" fill="' + col + '" style="opacity:0"/>' +
        cur.stops.map((s, i) => {
          const cc = (RC[s.c] || {}).c || '#2de2c4';
          const end = i === cur.stops.length - 1;
          return '<g class="rt-node' + (end ? ' is-end' : '') + '" data-i="' + i + '" transform="translate(' + s.x + ' ' + s.y + ')" style="--c:' + cc + ';--rgb:' + rgb(cc) + '">' +
            '<g class="rt-node-in" style="--i:' + i + '">' +
            '<circle class="rt-halo" r="19"/>' +
            (i === 0 ? '<circle class="rt-ring" r="17"/>' : '') +
            '<circle class="rt-bg" r="12"/>' +
            '<text class="rt-n" y="4">' + (i + 1) + '</text></g></g>';
        }).join('');

      line = layer.querySelector('.rt-line');
      glow = layer.querySelector('.rt-line-glow');
      runner = layer.querySelector('.rt-runner');
      len = line.getTotalLength();

      if (!RM) {
        [glow, line].forEach(p => {
          p.style.strokeDasharray = len;
          p.style.strokeDashoffset = len;
          p.style.transition = 'none';
        });
        requestAnimationFrame(() => {
          [glow, line].forEach(p => {
            p.style.transition = 'stroke-dashoffset 1.15s cubic-bezier(.4,0,.2,1)';
            p.style.strokeDashoffset = '0';
          });
        });
      }

      layer.querySelectorAll('.rt-node').forEach(n => {
        const i = +n.dataset.i;
        n.addEventListener('mouseenter', () => mark(i));
        n.addEventListener('mouseleave', rest);
        n.addEventListener('click', () => {
          locked = i; mark(i);
          const el = stopsEl.querySelector('.rt-stop[data-i="' + i + '"]');
          if (el) el.scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' });
        });
      });

      /* текстовая часть */
      panel.style.setProperty('--rc', col);
      panel.style.setProperty('--rcrgb', rgb(col));
      panel.setAttribute('aria-labelledby', 'rtTab-' + cur.id);
      kicker.textContent = cur.kicker;
      titleEl.textContent = cur.name;
      leadEl.textContent = cur.lead;
      adviceEl.textContent = cur.advice;

      statsEl.innerHTML = cur.stats.map(s =>
        '<div class="rt-stat"><span>' + esc(s[0]) + '</span><b>' + esc(s[1]) + '</b>' +
        (s[2] ? '<div class="rt-bars">' + [1, 2, 3].map(k => '<i class="' + (k <= s[2] ? 'on' : '') + '"></i>').join('') + '</div>' : '') +
        '</div>').join('') +
        '<div class="rt-chips" style="grid-column:1/-1;background:#0b1d2e;padding:14px 16px;margin:0">' +
        cur.chips.map(c => '<span>' + esc(c) + '</span>').join('') + '</div>';

      stopsEl.innerHTML = cur.stops.map((s, i) => {
        const cat = RC[s.c] || { n: 'Место', c: '#2de2c4' };
        return '<li class="rt-stop" data-i="' + i + '" style="--i:' + i + ';--sc:' + cat.c + ';--scrgb:' + rgb(cat.c) + '">' +
          '<button class="rt-stop-head" type="button"><span class="rt-stop-n">' + (i + 1) + '</span>' +
          '<span class="rt-stop-name">' + esc(s.n) + '</span>' +
          '<span class="rt-stop-cat">' + esc(cat.n) + '</span></button>' +
          '<p class="rt-stop-text">' + esc(s.t) + '</p>' +
          (s.extra ? '<div class="rt-extra">' + s.extra.map(e => '<span>+ ' + esc(e) + '</span>').join('') + '</div>' : '') +
          '<div class="rt-stop-foot"><a href="map.html">На карте <span>↗</span></a>' +
          (s.w ? '<span class="rt-walk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 4.5a1.4 1.4 0 1 0 0-.1"/><path d="M11 21l1.5-5-2.5-2.5.8-4.5 3.2 2 2.5 1"/><path d="M10 13l-2 3"/><path d="M14.5 16l1.5 5"/></svg>≈ ' + esc(s.w) + ' до следующей точки</span>' : '<span class="rt-walk">Финиш маршрута</span>') +
          '</div></li>';
      }).join('');

      stopsEl.querySelectorAll('.rt-stop').forEach(li => {
        const i = +li.dataset.i;
        li.addEventListener('mouseenter', () => mark(i));
        li.addEventListener('mouseleave', rest);
        li.querySelector('.rt-stop-head').addEventListener('click', () => { locked = i; mark(i); });
        li.querySelector('.rt-stop-head').addEventListener('focus', () => mark(i));
      });

      /* легенда */
      const used = [...new Set(cur.stops.map(s => s.c))];
      legend.innerHTML =
        '<span class="rt-lg-mark" style="--lc:' + col + '"><i></i>Старт</span>' +
        used.map(k => '<span style="--lc:' + RC[k].c + '"><i></i>' + esc(RC[k].n) + '</span>').join('') +
        '<span class="rt-lg-mark" style="--lc:' + col + '"><i></i>Финиш</span>';

      locked = null;
      tip.hidden = true;
      startRunner();
    }

    function select(i) {
      cur = ROUTES[i];
      [...tabsBox.children].forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));
      render();
    }

    mapEl.addEventListener('mouseleave', rest);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => {
        visible = es[0].isIntersecting;
        visible ? startRunner() : stopRunner();
      }, { threshold: .15 }).observe(mapEl);
    } else { visible = true; }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopRunner(); else startRunner();
    });

    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initRoutes);
  else initRoutes();
})();