// Рисуем торт и ставим его на значок вкладки
const favCanvas = document.createElement('canvas');
favCanvas.width = 64;
favCanvas.height = 64;
const favCtx = favCanvas.getContext('2d');
favCtx.font = '52px serif';
favCtx.textAlign = 'center';
favCtx.textBaseline = 'middle';
favCtx.fillText('🎂', 32, 36);

let link = document.querySelector("link[rel*='icon']") || document.createElement('link');
link.type = 'image/png';
link.rel = 'shortcut icon';
link.href = favCanvas.toDataURL('image/png');
document.getElementsByTagName('head')[0].appendChild(link);

// 1. Всегда открываем сайт с самого верха при обновлении
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

// 2. Полоска прогресса при скролле
window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    document.getElementById('progressBar').style.width = scrollPercent + '%';
});

// 3. Плавное появление карточек при прокрутке
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
        }
    });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// 4. Встроенное конфетти (без внешних библиотек)
function launchLocalConfetti() {
    const colors = ['#38bdf8', '#818cf8', '#fbbf24', '#34d399', '#f472b6'];
    for (let i = 0; i < 90; i++) {
        const piece = document.createElement('div');
        piece.style.position = 'fixed';
        piece.style.width = '8px';
        piece.style.height = '8px';
        piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        piece.style.left = '50%';
        piece.style.top = '60%';
        piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
        piece.style.pointerEvents = 'none';
        piece.style.zIndex = '9999';
        document.body.appendChild(piece);

        const angle = Math.random() * Math.PI * 2;
        const velocity = 4 + Math.random() * 10;
        let vx = Math.cos(angle) * velocity;
        let vy = Math.sin(angle) * velocity - 6;
        let x = 0, y = 0, opacity = 1;

        const anim = setInterval(() => {
            x += vx;
            y += vy;
            vy += 0.35;
            opacity -= 0.015;
            piece.style.transform = `translate(${x}px, ${y}px) rotate(${x * 3}deg)`;
            piece.style.opacity = opacity;

            if (opacity <= 0) {
                clearInterval(anim);
                piece.remove();
            }
        }, 16);
    }
}

// 5. Переворот карточки подарка
let giftOpened = false;

function revealGift() {
    const card = document.getElementById('giftCard');
    card.classList.toggle('opened');

    if (!giftOpened) {
        giftOpened = true;
        launchLocalConfetti();
    }
}

// 6. Плавный снегопад на Canvas
const canvas = document.getElementById('snowCanvas');
if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    const snowflakes = [];
    for (let i = 0; i < 130; i++) {
        snowflakes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 3.5 + 2.5, // крупные пушистые снежинки (от 2.5 до 6 px)
            speedY: Math.random() * 1.2 + 0.5,
            speedX: Math.random() * 0.8 - 0.4,
            opacity: Math.random() * 0.65 + 0.25
        });
    }

    function drawSnow() {
        ctx.clearRect(0, 0, width, height);
        for (let flake of snowflakes) {
            ctx.beginPath();
            ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
            ctx.fill();

            flake.y += flake.speedY;
            flake.x += flake.speedX;

            if (flake.y > height) {
                flake.y = -5;
                flake.x = Math.random() * width;
            }
            if (flake.x > width) flake.x = 0;
            if (flake.x < 0) flake.x = width;
        }
        requestAnimationFrame(drawSnow);
    }
    drawSnow();
}

// 7. Счётчики после остановки скролла + смена цвета (красный -> жёлтый -> салатовый -> зелёный)
let statsAnimated = false;
let isStatsVisible = false;
let scrollStopTimer = null;

function getScoreColor(val) {
    if (val < 10) {
        const hue = (val / 10) * 55;
        return `hsl(${hue}, 95%, 58%)`;
    } else {
        const hue = 85 + ((val - 10) / 90) * 50;
        return `hsl(${hue}, 90%, 52%)`;
    }
}

const initialScoreEl = document.querySelector('.stat-num[data-suffix="/10"]');
if (initialScoreEl) {
    initialScoreEl.style.background = 'none';
    initialScoreEl.style.webkitTextFillColor = getScoreColor(0);
    initialScoreEl.style.color = getScoreColor(0);
}

const statsGrid = document.getElementById('statsGrid');
if (statsGrid) {
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            isStatsVisible = entry.isIntersecting;
        });
    }, { threshold: 0.75 });

    statsObserver.observe(statsGrid);
}

window.addEventListener('scroll', () => {
    clearTimeout(scrollStopTimer);
    scrollStopTimer = setTimeout(() => {
        if (isStatsVisible && !statsAnimated) {
            runStatsAnimation();
        }
    }, 150);
});

// Вспомогательная функция запрета прокрутки без изменения overflow
function preventScrollInput(e) {
    e.preventDefault();
}

function lockScrollSmoothly() {
    window.addEventListener('wheel', preventScrollInput, { passive: false });
    window.addEventListener('touchmove', preventScrollInput, { passive: false });
    window.addEventListener('keydown', preventScrollKeys, { passive: false });
}

function unlockScrollSmoothly() {
    window.removeEventListener('wheel', preventScrollInput);
    window.removeEventListener('touchmove', preventScrollInput);
    window.removeEventListener('keydown', preventScrollKeys);
}

function preventScrollKeys(e) {
    if (['ArrowUp', 'ArrowDown', 'Space', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.code)) {
        e.preventDefault();
    }
}

function runStatsAnimation() {
    statsAnimated = true;

    // Мягко блокируем колесо, свайп и клавиши без дёрганья вёрстки
    lockScrollSmoothly();

    const counters = statsGrid.querySelectorAll('.stat-num');
    const duration = 3500;
    const splitTime = 0.35;
    const startTime = performance.now();

    function updateNumbers(currentTime) {
        const elapsed = currentTime - startTime;
        const rawProgress = Math.min(elapsed / duration, 1);

        let customProgress;
        if (rawProgress < splitTime) {
            const p1 = rawProgress / splitTime;
            customProgress = p1 * 0.10;
        } else {
            const p2 = (rawProgress - splitTime) / (1 - splitTime);
            const easeOut = 1 - Math.pow(1 - p2, 1.8);
            customProgress = 0.10 + easeOut * 0.90;
        }

        counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'), 10);
            const suffix = counter.getAttribute('data-suffix') || '';
            const currentVal = Math.floor(customProgress * target);
            counter.textContent = currentVal + suffix;

            if (suffix === '/10') {
                const color = getScoreColor(currentVal);
                counter.style.background = 'none';
                counter.style.webkitTextFillColor = color;
                counter.style.color = color;
            }
        });

        if (rawProgress < 1) {
            requestAnimationFrame(updateNumbers);
        } else {
            counters.forEach(counter => {
                const target = parseInt(counter.getAttribute('data-target'), 10);
                const suffix = counter.getAttribute('data-suffix') || '';
                counter.textContent = target + suffix;

                if (suffix === '/10') {
                    const finalColor = getScoreColor(target);
                    counter.style.webkitTextFillColor = finalColor;
                    counter.style.color = finalColor;
                }
            });

            // Просто снимаем перехват ввода — страница остаётся стоять идеально ровно
            unlockScrollSmoothly();
        }
    }

    requestAnimationFrame(updateNumbers);
}

// 8. Рабочий рандомайзер для стикеров, мемов и гифок
document.querySelectorAll('.slide').forEach(slide => {
    const items = slide.querySelectorAll('.float-sticker, .float-meme, .float-gif');
    if (items.length === 0) return;

    // Безопасные зоны по краям экрана (topMin, topMax, side, sideMin, sideMax)
    const zones = [
        { t1: 8,  t2: 22, side: 'left',  s1: 4, s2: 14 },
        { t1: 38, t2: 52, side: 'left',  s1: 3, s2: 10 },
        { t1: 68, t2: 80, side: 'left',  s1: 4, s2: 15 },
        { t1: 8,  t2: 22, side: 'right', s1: 4, s2: 14 },
        { t1: 38, t2: 52, side: 'right', s1: 3, s2: 10 },
        { t1: 68, t2: 80, side: 'right', s1: 4, s2: 15 }
    ];

    zones.sort(() => Math.random() - 0.5);

    items.forEach((el, index) => {
        const z = zones[index % zones.length];
        
        el.style.top = 'auto';
        el.style.bottom = 'auto';
        el.style.left = 'auto';
        el.style.right = 'auto';

        const randY = Math.floor(Math.random() * (z.t2 - z.t1 + 1)) + z.t1;
        const randX = Math.floor(Math.random() * (z.s2 - z.s1 + 1)) + z.s1;

        el.style.top = randY + '%';
        el.style[z.side] = randX + '%';

        // Угол наклона от -18 до +18 градусов
        const randRot = Math.floor(Math.random() * 37) - 18;
        el.style.setProperty('--rot', randRot + 'deg');

        // Нормальный крупный масштаб (от 1.0x до 1.35x)
        const randScale = (1.0 + Math.random() * 0.35).toFixed(2);
        el.style.zoom = randScale;

        // Хорошая видимость (без слишком блеклых элементов)
        el.style.opacity = (0.75 + Math.random() * 0.25).toFixed(2);

        el.style.animationDelay = (Math.random() * 3).toFixed(1) + 's';
        el.style.animationDuration = (5 + Math.random() * 3).toFixed(1) + 's';
    });
});

// 9. Генератор гирлянды (плотная симметричная расстановка + точная посадка на провод)
function initGarlands() {
    const targets = document.querySelectorAll('.has-garland');
    const bulbColors = ['bulb-red', 'bulb-gold', 'bulb-green', 'bulb-blue'];

    targets.forEach(card => {
        if (getComputedStyle(card).position === 'static') {
            card.style.position = 'relative';
        }

        const wrap = document.createElement('div');
        wrap.className = 'garland-wrap';

        const cardWidth = card.offsetWidth || 600;
        const segments = Math.max(3, Math.floor(cardWidth / 110));
        const step = 100 / segments;

        const yTop = 5;
        const yCtrl = 19;

        let pathD = `M 0,${yTop} `;
        for (let i = 0; i < segments; i++) {
            const xStart = i * step;
            const xMid = xStart + step / 2;
            const xEnd = (i + 1) * step;
            pathD += `Q ${xMid},${yCtrl} ${xEnd},${yTop} `;
        }

        wrap.innerHTML = `
            <svg class="garland-wire" viewBox="0 0 100 24" preserveAspectRatio="none">
                <path d="${pathD}" fill="none" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round"/>
            </svg>
        `;

        // Вешаем лампочки равномерно (как в первом варианте), но считаем высоту строго по кривой Безье
        const totalBulbs = segments * 2 - 1;
        for (let b = 1; b <= totalBulbs; b++) {
            const pctX = (b / (totalBulbs + 1)) * 100;
            
            // Находим локальную позицию t (от 0 до 1) внутри текущего пролёта
            const t = (pctX % step) / step;
            const exactSvgY = (1 - t) * (1 - t) * yTop + 2 * (1 - t) * t * yCtrl + t * t * yTop;
            const realY = (exactSvgY / 24) * 28;

            const bulb = document.createElement('div');
            const colorClass = bulbColors[b % bulbColors.length];
            bulb.className = `garland-bulb ${colorClass}`;
            bulb.style.left = pctX + '%';
            bulb.style.top = realY + 'px';
            bulb.style.animationDelay = ((b % 4) * 0.45) + 's';

            wrap.appendChild(bulb);
        }

        card.appendChild(wrap);
    });
}

window.addEventListener('load', initGarlands);

// 10. Перерисовка гирлянды при изменении ширины экрана
let resizeGarlandTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeGarlandTimer);
    resizeGarlandTimer = setTimeout(() => {
        document.querySelectorAll('.garland-wrap').forEach(el => el.remove());
        initGarlands();
    }, 200);
});

// 11. Логика мини-плеера (Play/Pause, перемотка, громкость)
const bgAudio = document.getElementById('bgAudio');
const playBtn = document.getElementById('playBtn');
const miniPlayer = document.getElementById('miniPlayer');
const progressFill = document.getElementById('progressFill');
const playerTime = document.getElementById('playerTime');
const volIcon = document.getElementById('volIcon');
const volSlider = document.getElementById('volSlider');

if (bgAudio) {
    bgAudio.volume = 0.05;

    // Обновляем полоску прогресса и таймер во время игры
    bgAudio.addEventListener('timeupdate', () => {
        if (bgAudio.duration) {
            const pct = (bgAudio.currentTime / bgAudio.duration) * 100;
            progressFill.style.width = pct + '%';

            const mins = Math.floor(bgAudio.currentTime / 60);
            const secs = Math.floor(bgAudio.currentTime % 60).toString().padStart(2, '0');
            playerTime.textContent = `${mins}:${secs}`;
        }
    });
}

function togglePlay() {
    if (bgAudio.paused) {
        bgAudio.play();
        playBtn.textContent = '⏸';
        miniPlayer.classList.add('playing');
    } else {
        bgAudio.pause();
        playBtn.textContent = '▶';
        miniPlayer.classList.remove('playing');
    }
}

// Перемотка при клике на полоску
function seekAudio(e) {
    const track = document.getElementById('progressTrack');
    const rect = track.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const pct = Math.max(0, Math.min(1, clickX / rect.width));
    if (bgAudio.duration) {
        bgAudio.currentTime = pct * bgAudio.duration;
    }
}

// Регулировка громкости
function changeVolume(val) {
    bgAudio.volume = val;
    bgAudio.muted = false;
    volIcon.textContent = val == 0 ? '🔇' : (val < 0.5 ? '🔉' : '🔊');
}

// Быстрый Mute по клику на иконку динамика
function toggleMute() {
    bgAudio.muted = !bgAudio.muted;
    if (bgAudio.muted) {
        volIcon.textContent = '🔇';
    } else {
        const val = volSlider.value;
        volIcon.textContent = val == 0 ? '🔇' : (val < 0.5 ? '🔉' : '🔊');
    }
}

// 12. Точки навигации по слайдам справа
const slides = document.querySelectorAll('.slide');
const dotsContainer = document.getElementById('slideDots');

if (dotsContainer && slides.length > 0) {
    slides.forEach((slide, idx) => {
        const dot = document.createElement('div');
        dot.className = 'dot-nav' + (idx === 0 ? ' active' : '');
        dot.onclick = () => slide.scrollIntoView({ behavior: 'smooth' });
        dotsContainer.appendChild(dot);
    });

    const dotItems = dotsContainer.querySelectorAll('.dot-nav');
    const dotObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const index = Array.from(slides).indexOf(entry.target);
                dotItems.forEach((d, i) => d.classList.toggle('active', i === index));
            }
        });
    }, { threshold: 0.5 });

    slides.forEach(s => dotObserver.observe(s));
}

// 13. Мини-салют при двойном клике в любом месте экрана
document.addEventListener('dblclick', (e) => {
    const colors = ['#ffffff', '#38bdf8', '#7dd3fc', '#bae6fd', '#fbbf24'];
    for (let i = 0; i < 25; i++) {
        const spark = document.createElement('div');
        spark.style.position = 'fixed';
        spark.style.width = '6px';
        spark.style.height = '6px';
        spark.style.borderRadius = '50%';
        spark.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        spark.style.left = e.clientX + 'px';
        spark.style.top = e.clientY + 'px';
        spark.style.pointerEvents = 'none';
        spark.style.zIndex = '9999';
        spark.style.boxShadow = '0 0 8px #38bdf8';
        document.body.appendChild(spark);

        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 6;
        let vx = Math.cos(angle) * speed;
        let vy = Math.sin(angle) * speed - 2;
        let x = 0, y = 0, op = 1;

        const timer = setInterval(() => {
            x += vx;
            y += vy;
            vy += 0.2;
            op -= 0.03;
            spark.style.transform = `translate(${x}px, ${y}px)`;
            spark.style.opacity = op;
            if (op <= 0) {
                clearInterval(timer);
                spark.remove();
            }
        }, 16);
    }
});

// 14. Стартовый экран: блокируем скролл до клика и запускаем музыку по кнопке
document.documentElement.style.overflow = 'hidden';
document.body.style.overflow = 'hidden';

function startExperience() {
    const overlay = document.getElementById('welcomeOverlay');
    if (overlay) {
        overlay.classList.add('hidden');
    }

    // Возвращаем скролл
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    document.body.style.overflowX = 'hidden';

    // Легально запускаем музыку после осознанного клика
    if (bgAudio) {
        bgAudio.play().then(() => {
            playBtn.textContent = '⏸';
            miniPlayer.classList.add('playing');
        }).catch(() => {});
    }
}
