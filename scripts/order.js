// ======================
// ЭЛЕМЕНТЫ
// ======================

const fromInput = document.getElementById('from');
const toInput = document.getElementById('to');

const calcButton = document.getElementById('calc');
const submitButton = document.getElementById('submit');

const distanceValue = document.getElementById('distanceValue');
const durationValue = document.getElementById('durationValue');
const rateValue = document.getElementById('rateValue');
const totalValue = document.getElementById('totalValue');

const customerName = document.getElementById('customerName');
const customerPhone = document.getElementById('customerPhone');
const comment = document.getElementById('comment');

const orderForm = document.getElementById('orderForm');
const orderSuccess = document.getElementById('orderSuccess');
const orderId = document.getElementById('orderId');

const sizeCards = document.querySelectorAll('.main-size-card');
const speedCards = document.querySelectorAll('.main-speed-card');

// ======================
// ПЕРЕМЕННЫЕ
// ======================

let map = null;
let multiRoute = null;

let selectedSize = 'xs';
let selectedSpeed = 'regular';

let calculated = false;

const SIZE_PRICES = {
    xs: 9,
    s: 13,
    m: 20,
    l: 27,
    xl: 35,
    max: 70
};

const SPEED_MULTIPLIERS = {
    regular: 1,
    fast: 1.7
};

// ======================
// ИНИЦИАЛИЗАЦИЯ КАРТЫ
// ======================

ymaps.ready(init);

function init() {

    map = new ymaps.Map('map', {
        center: [55.751574, 37.573856],
        zoom: 5,
        controls: ['zoomControl']
    });

    // Подсказки адресов
    new ymaps.SuggestView('from');
    new ymaps.SuggestView('to');
}

// ======================
// ВЫБОР РАЗМЕРА
// ======================

sizeCards.forEach((card) => {

    card.addEventListener('click', () => {

        sizeCards.forEach((item) => {
            item.classList.remove('is-active');
        });

        card.classList.add('is-active');

        selectedSize = card.dataset.value;

        resetCalculation();
    });
});

// ======================
// ВЫБОР СКОРОСТИ
// ======================

speedCards.forEach((card) => {

    card.addEventListener('click', () => {

        speedCards.forEach((item) => {
            item.classList.remove('is-active');
        });

        card.classList.add('is-active');

        selectedSpeed = card.dataset.value;

        resetCalculation();
    });
});

// ======================
// АКТИВАЦИЯ КНОПКИ
// ======================

[fromInput, toInput].forEach((input) => {

    input.addEventListener('input', () => {

        calcButton.disabled =
            !fromInput.value.trim() ||
            !toInput.value.trim();

        resetCalculation();
    });
});

// ======================
// РАСЧЕТ МАРШРУТА
// ======================

calcButton.addEventListener('click', () => {

    if (
        !fromInput.value.trim() ||
        !toInput.value.trim()
    ) {
        return;
    }

    calcButton.disabled = true;
    calcButton.textContent = 'Расчет...';

    // Удаляем старый маршрут
    if (multiRoute) {
        map.geoObjects.remove(multiRoute);
    }

    ymaps.route([
        fromInput.value,
        toInput.value
    ]).then((route) => {

        multiRoute = route;

        map.geoObjects.add(multiRoute);

        // Стили маршрута
        multiRoute.getPaths().options.set({
            strokeColor: '#DC6133',
            opacity: 0.9,
            strokeWidth: 5
        });

        // Подгон карты
        map.setBounds(
            multiRoute.getBounds(),
            {
                checkZoomRange: true,
                zoomMargin: 50
            }
        );

        // Активный маршрут
        const activeRoute =
            multiRoute.getActiveRoute();

        // Дистанция
        const distance =
            activeRoute.properties
                .get('distance').value;

        // Время
        const duration =
            activeRoute.properties
                .get('duration').value;

        const distanceKm =
            Math.ceil(distance / 1000);

        const durationHours =
            Math.max(
                1,
                Math.ceil(duration / 3600)
            );

        // Цена
        const basePrice =
            distanceKm *
            SIZE_PRICES[selectedSize];

        const total =
            Math.ceil(
                basePrice *
                SPEED_MULTIPLIERS[selectedSpeed]
            );

        // Результаты
        distanceValue.textContent =
            `${distanceKm} км`;

        durationValue.textContent =
            `${durationHours} ч`;

        rateValue.textContent =
            `${SIZE_PRICES[selectedSize]} ₽/км`;

        totalValue.textContent =
            `${total.toLocaleString('ru-RU')} ₽`;

        calculated = true;

        submitButton.disabled = false;

        calcButton.disabled = false;
        calcButton.textContent = 'Рассчитать';

    }).catch((error) => {

        console.error(error);

        alert('Ошибка построения маршрута');

        calcButton.disabled = false;
        calcButton.textContent = 'Рассчитать';
    });
});

// ======================
// СБРОС РАСЧЕТА
// ======================

function resetCalculation() {

    calculated = false;

    submitButton.disabled = true;

    distanceValue.textContent = '—';
    durationValue.textContent = '—';
    rateValue.textContent = '—';
    totalValue.textContent = '—';
}

// ======================
// ОТПРАВКА ЗАЯВКИ
// ======================

submitButton.addEventListener('click', () => {

    if (!calculated) {

        alert('Сначала выполните расчет');

        return;
    }

    if (!customerName.value.trim()) {

        alert('Введите имя');

        return;
    }

    if (!customerPhone.value.trim()) {

        alert('Введите телефон');

        return;
    }

    // Генерация номера
    const generatedId =
        Math.floor(
            1000 + Math.random() * 9000
        );

    // Данные заказа
    const orderData = {

        id: generatedId,

        from: fromInput.value,
        to: toInput.value,

        size: selectedSize,
        speed: selectedSpeed,

        customer: customerName.value,
        phone: customerPhone.value,

        comment: comment.value,

        price: totalValue.textContent
    };

    console.log('ORDER:', orderData);

    // Показываем success
    orderForm.style.display = 'none';

    orderSuccess.classList.add(
        'is-visible'
    );

    orderId.textContent =
        generatedId;
});