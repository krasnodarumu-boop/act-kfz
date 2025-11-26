// Глобальные переменные
let currentAct = null;
let yandexMap = null;
let placemark = null;
const GOOGLE_SHEET_URL = 'https://docs.google.com/spreadsheets/d/1-9jPHWaRrSdLDD0UBhlwPC2o_1nygvjdWPH-k7kgU_c/edit?usp=sharing';

// База данных методик
const methodologies = {
    "СТО ВНИИКР 2.007—2016": "Капровый жук Trogoderma granarium Everts. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 2.008—2016": "Калифорнийская щитовка Quadraspidiotus perniciosus (Comstock). Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 2.009—2016": "Западный кукурузный жук Diabrotica virgifera virgifera Leconte. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 2.012—2016": "Западный цветочный трипс Frankliniella occidentalis (Pergande). Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 2.018—2016": "Картофельная моль Phthorimaea operculella (Zeller). Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 2.021—2016": "Американская белая бабочка Hyphantria cunea Drury. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 2.023—2016": "Средиземноморская плодовая муха Ceratitis capitata (Wiedemann). Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 2.044—2016": "Южноамериканская томатная моль Tuta absoluta (Meyrick). Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 2.050—2017": "Коричнево-мраморный клоп Halyomorpha halys Stal. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 2.053—2017": "Ясеневая изумрудная златка Agrilus planipennis Fairmaire. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 3.002—2016": "Возбудитель рака картофеля Synchytrium endobioticum (Schilbersky) Percival. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 3.011—2016": "Возбудитель индийской головни пшеницы Tilletia indica Mitra. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 4.003—2016": "Возбудитель бактериального ожога плодовых культур Erwinia amylovora (Burrill) Winslow et al. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 4.005—2016": "Возбудитель бурой гнили картофеля Ralstonia solanacearum (Smith) Yabuuchi et al. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 4.010—2016": "Возбудитель кольцевой бактериальной гнили картофеля Clavibacter michiganensis subsp. sepedonicus. Правила проведения фитосанитарных обследований",
    "СТО ВНИИКР 5.001—2016": "Вирус шарки слив Plum pox virus. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 5.009—2016": "Вироид веретеновидности клубней картофеля Potato spindle tuber viroid. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 6.002—2016": "Золотистая картофельная нематода Globodera rostochiensis и бледная картофельная нематода Globodera pallida. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 6.005—2016": "Соевая нематода Heterodera glycines Ichinohe. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 7.002—2016": "Амброзия полыннолистная Ambrosia artemisiifolia Linnaeus. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 7.003—2016": "Амброзия трехраздельная Ambrosia trifida Linnaeus. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 7.004—2016": "Горчак ползучий Acroptilon repens (Linnaeus) de Candolle. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 7.005—2016": "Повилики рода Cuscuta Linnaeus. Правила проведения карантинных фитосанитарных обследований",
    "СТО ВНИИКР 7.006—2016": "Паслен колючий Solanum rostratum Dunal. Правила проведения карантинных фитосанитарных обследований"
};

// Инициализация приложения
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

async function initializeApp() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;
    
    document.getElementById('google-sheets-link').href = GOOGLE_SHEET_URL;
    
    try {
        await loadNextActNumber();
    } catch (error) {
        console.error('Error initializing app:', error);
    }
    
    await loadJournal();
}

// Загрузка следующего номера акта
async function loadNextActNumber() {
    try {
        const response = await fetch('/api/next-act-number');
        const data = await response.json();
        document.getElementById('next-act-number').textContent = data.nextActNumber;
    } catch (error) {
        console.error('Error loading next act number:', error);
        document.getElementById('next-act-number').textContent = '383';
    }
}

// Обновление информации о методике
function updateMethodologyInfo() {
    const objectType = document.getElementById('object-type').value;
    const methodInfo = document.getElementById('methodology-info');
    
    if (objectType && methodologies[objectType]) {
        document.getElementById('method-code').textContent = objectType;
        document.getElementById('method-name').textContent = methodologies[objectType];
        methodInfo.style.display = 'block';
    } else {
        methodInfo.style.display = 'none';
    }
}

// Функция для определения адреса по координатам
async function geocodeCoordinates(coordinates) {
    try {
        const response = await fetch(`/api/geocode?coordinates=${encodeURIComponent(coordinates)}`);
        const result = await response.json();
        
        if (result.success) {
            return result.address;
        }
        return null;
    } catch (error) {
        console.error('Geocoding error:', error);
        return null;
    }
}

// Определение адреса по координатам
async function determineAddressFromCoordinates() {
    const coordinates = document.getElementById('product-coordinates').value;
    
    if (!coordinates) {
        showMessage('Сначала выберите координаты на карте', 'error');
        return;
    }
    
    showMessage('Определяем адрес...', 'info');
    
    const address = await geocodeCoordinates(coordinates);
    if (address) {
        document.getElementById('product-location').value = address;
        showMessage(`Адрес определен: ${address}`, 'success');
    } else {
        showMessage('Не удалось определить адрес по координатам', 'error');
    }
}

// Инициализация Яндекс.Карты
function initMap() {
    const mapContainer = document.getElementById('map-container');
    mapContainer.style.display = 'block';
    
    if (typeof ymaps === 'undefined') {
        showMessage('Ожидание загрузки карт...', 'info');
        setTimeout(initMap, 100);
        return;
    }
    
    ymaps.ready(function() {
        try {
            if (!yandexMap) {
                yandexMap = new ymaps.Map('yandex-map', {
                    center: [45.035, 41.98],
                    zoom: 9,
                    controls: ['zoomControl', 'typeSelector']
                });
                
                yandexMap.events.add('click', function(e) {
                    const coords = e.get('coords');
                    setCoordinates(coords);
                    
                    if (placemark) {
                        yandexMap.geoObjects.remove(placemark);
                    }
                    
                    placemark = new ymaps.Placemark(coords, {
                        balloonContent: `Выбранные координаты: ${coords[0].toFixed(6)}, ${coords[1].toFixed(6)}`
                    }, {
                        preset: 'islands#redIcon',
                        draggable: true
                    });
                    
                    placemark.events.add('dragend', function() {
                        const newCoords = placemark.geometry.getCoordinates();
                        setCoordinates(newCoords);
                    });
                    
                    yandexMap.geoObjects.add(placemark);
                    placemark.balloon.open();
                });
                
                showMessage('Карта загружена. Кликните на карте для выбора координат.', 'success');
            }
        } catch (error) {
            console.error('Error initializing map:', error);
            showMessage('Ошибка загрузки карты', 'error');
        }
    });
}

// Установка координат
async function setCoordinates(coords) {
    const coordinates = `${coords[0].toFixed(6)}, ${coords[1].toFixed(6)}`;
    document.getElementById('product-coordinates').value = coordinates;
    document.getElementById('coordinates-display').textContent = coordinates;
    
    // Автоматически определяем адрес
    const address = await geocodeCoordinates(coordinates);
    if (address) {
        document.getElementById('product-location').value = address;
    }
}

// Использование текущего местоположения
function useCurrentLocation() {
    if (!navigator.geolocation) {
        showMessage('Геолокация не поддерживается вашим браузером', 'error');
        return;
    }
    
    showMessage('Определение вашего местоположения...', 'info');
    
    navigator.geolocation.getCurrentPosition(
        async function(position) {
            const coords = [position.coords.latitude, position.coords.longitude];
            await setCoordinates(coords);
            
            const mapContainer = document.getElementById('map-container');
            mapContainer.style.display = 'block';
            
            if (yandexMap) {
                yandexMap.setCenter(coords, 15);
                
                if (placemark) {
                    yandexMap.geoObjects.remove(placemark);
                }
                
                placemark = new ymaps.Placemark(coords, {
                    balloonContent: 'Ваше текущее местоположение',
                    iconCaption: 'Вы здесь'
                }, {
                    preset: 'islands#blueIcon',
                    draggable: true
                });
                
                placemark.events.add('dragend', function() {
                    const newCoords = placemark.geometry.getCoordinates();
                    setCoordinates(newCoords);
                });
                
                yandexMap.geoObjects.add(placemark);
                placemark.balloon.open();
                
                showMessage('Местоположение определено успешно', 'success');
            }
        },
        function(error) {
            let errorMessage = 'Ошибка определения местоположения: ';
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage += 'Доступ к геолокации запрещен';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage += 'Информация о местоположении недоступна';
                    break;
                case error.TIMEOUT:
                    errorMessage += 'Время ожидания истекло';
                    break;
                default:
                    errorMessage += 'Неизвестная ошибка';
            }
            showMessage(errorMessage, 'error');
        }
    );
}

// Очистка координат
function clearCoordinates() {
    document.getElementById('product-coordinates').value = '';
    document.getElementById('coordinates-display').textContent = 'не выбраны';
    document.getElementById('product-location').value = '';
    
    if (placemark && yandexMap) {
        yandexMap.geoObjects.remove(placemark);
        placemark = null;
    }
    
    showMessage('Координаты очищены', 'info');
}

// Навигация по вкладкам
function showTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.getElementById(tabId).classList.add('active');
    event.currentTarget.classList.add('active');
    
    if (tabId === 'journal-tab') {
        loadJournal();
    } else if (tabId === 'form-tab') {
        newAct();
    }
}

// Обработка формы
document.getElementById('act-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    await saveToGoogleSheet();
});

// Сохранение в Google Таблицу
async function saveToGoogleSheet() {
    try {
        // Блокируем кнопку чтобы избежать дублирования
        const saveButton = document.querySelector('button[onclick="saveToGoogleSheet()"]');
        saveButton.disabled = true;
        saveButton.textContent = '⏳ Сохранение...';
        
        showMessage('Сохраняем акт в Google Таблицу...', 'info');
        
        const coordinates = document.getElementById('product-coordinates').value;
        const objectType = document.getElementById('object-type').value;
        const areaHectares = document.getElementById('area-hectares').value;
        
        if (!coordinates) {
            showMessage('Пожалуйста, выберите координаты на карте', 'error');
            saveButton.disabled = false;
            saveButton.textContent = '💾 Сохранить в Google Таблицу';
            return;
        }
        
        if (!objectType) {
            showMessage('Пожалуйста, выберите объект обследования', 'error');
            saveButton.disabled = false;
            saveButton.textContent = '💾 Сохранить в Google Таблицу';
            return;
        }
        
        if (!areaHectares || areaHectares <= 0) {
            showMessage('Пожалуйста, укажите площадь обследования', 'error');
            saveButton.disabled = false;
            saveButton.textContent = '💾 Сохранить в Google Таблицу';
            return;
        }
        
        // Получаем данные сейф-пакетов
        const safePackages = getSafePackagesData();
        
        // Получаем данные распоряжения
        const basisNumber = "900";
        const basisDate = "09 октября 2024 г.";
        const basisLine = "3420";
        
        const actData = {
            date: document.getElementById('date').value,
            inspector: {
                name: document.getElementById('inspector-name').value,
                position: document.getElementById('inspector-position').value
            },
            object: {
                type: document.getElementById('object-type').value,
                name: document.getElementById('object-type').options[document.getElementById('object-type').selectedIndex].text
            },
            areaHectares: parseFloat(areaHectares),
            product: {
                name: document.getElementById('product-name').value,
                quantity: document.getElementById('product-quantity').value,
                location: document.getElementById('product-location').value,
                coordinates: coordinates
            },
            laboratory: 'Краснодарский филиал ФГБУ «ВНИИЗЖ»',
            basis: `распоряжение о проведении мониторинга карантинного фитосанитарного состояния от ${basisDate} № ${basisNumber} строка ${basisLine}`,
            methodology: methodologies[objectType] || '',
            safePackages: safePackages,
            additionalNotes: document.getElementById('additional-notes').value,
            // Добавляем поля распоряжения
            basisNumber: basisNumber,
            basisDate: basisDate,
            basisLine: basisLine
        };

        const response = await fetch('/api/acts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(actData)
        });
        
        const result = await response.json();
        
        if (result.error) {
            if (result.duplicate) {
                showMessage(`❌ ${result.message}`, 'error');
            } else {
                throw new Error(result.message);
            }
            saveButton.disabled = false;
            saveButton.textContent = '💾 Сохранить в Google Таблицу';
            return;
        }
        
        currentAct = result;
        
        // ПОКАЗЫВАЕМ ПРЕВЬЮ СРАЗУ ПОСЛЕ СОХРАНЕНИЯ
        showPreview(result.actNumber);
        
        if (result.savedToGoogle) {
            showMessage(`✅ Акт № ${result.actNumber} успешно сохранен в Google Таблицу!`, 'success');
            await loadNextActNumber();
        }
        
        await loadJournal();
        
        // Разблокируем кнопку после успешного сохранения
        saveButton.disabled = false;
        saveButton.textContent = '💾 Сохранить в Google Таблицу';
        
    } catch (error) {
        console.error('Error saving act:', error);
        showMessage('❌ Ошибка при сохранении: ' + error.message, 'error');
        
        // Разблокируем кнопку при ошибке
        const saveButton = document.querySelector('button[onclick="saveToGoogleSheet()"]');
        saveButton.disabled = false;
        saveButton.textContent = '💾 Сохранить в Google Таблицу';
    }
}

// Функции для работы с сейф-пакетами
function getSafePackagesData() {
    const packages = [];
    const rows = document.querySelectorAll('.safe-package-row');
    
    rows.forEach(row => {
        const number = row.querySelector('.safe-package-number').value;
        const description = row.querySelector('.safe-package-description').value;
        
        if (number && description) {
            packages.push({
                number: number,
                description: description
            });
        }
    });
    
    return packages;
}

function addSafePackage() {
    const container = document.getElementById('safe-packages-container');
    const packageRow = document.createElement('div');
    packageRow.className = 'safe-package-row';
    packageRow.innerHTML = `
        <input type="text" class="safe-package-number" placeholder="Номер сейф-пакета">
        <input type="text" class="safe-package-description" placeholder="Описание содержимого">
        <button type="button" class="remove-package-btn" onclick="removeSafePackage(this)">×</button>
    `;
    container.appendChild(packageRow);
}

function removeSafePackage(button) {
    const container = document.getElementById('safe-packages-container');
    if (container.children.length > 1) {
        button.parentElement.remove();
    }
}

// Показать превью акта
function showPreview(actNumber) {
    if (!currentAct) {
        showMessage('Сначала сохраните акт', 'error');
        return;
    }
    
    const date = new Date(currentAct.date);
    const day = date.getDate().toString().padStart(2, '0');
    const month = date.toLocaleString('ru-RU', { month: 'long' });
    const year = date.getFullYear();
    
    const methodologyInfo = currentAct.object?.type || 'СТО ВНИИКР 2.020-2011';

    const safePackagesHTML = currentAct.safePackages && currentAct.safePackages.length > 0 ? 
        currentAct.safePackages.map(pkg => 
            `наименование подкарантинной продукции сейф-пакет №${pkg.number}`
        ).join('<br>') : 
        'наименование подкарантинной продукции сейф-пакет №';

    const previewHTML = `
<div class="act-print" id="act-print-content">
    <div class="act-header">
        <div class="act-title"><strong>АКТ</strong></div>
        <div class="act-subtitle"><strong>ОТБОРА ПРОБ И (ИЛИ) ОБРАЗЦОВ</strong></div>
        <div class="act-subtitle"><strong>ПОДКАРАНТИННОЙ ПРОДУКЦИИ № ${actNumber}</strong></div>
    </div>
    
    <div class="act-date">«${day}» ${month} ${year} г.</div>
    
    <div class="act-body">
        <p class="act-paragraph">
            <strong>Мною, должностным лицом ${currentAct.inspector.position} ${currentAct.inspector.name},</strong>
        </p>
        
        <p class="act-paragraph">
            в присутствии владельца подкарантинной продукции (уполномоченного лица)<br>
            ________________________ [без участия] ________________________
        </p>
        
        <p class="act-paragraph">
            были отобраны пробы и (или) образцы: <strong>${currentAct.product.name}</strong>
        </p>
        
        <p class="act-paragraph">
            <strong>${currentAct.product.quantity}</strong><br>
            Площадь обследования: <strong>${currentAct.areaHectares} га</strong>
        </p>
        
        <p class="act-paragraph">
            <strong>${currentAct.product.location}, географические координаты ${currentAct.product.coordinates}</strong><br>
            (место отбора пробы и (или) образца)
        </p>
        
        <p class="act-paragraph">
            <strong>${safePackagesHTML}</strong><br>
            (наименование подкарантинной продукции)
        </p>
        
        <p class="act-paragraph">
            Направлены для лабораторных исследований в <strong>${currentAct.laboratory}</strong>
        </p>
        
        <div class="act-table">
            <div class="act-row">
                <div class="act-cell">${methodologyInfo}</div>
                <div class="act-cell"></div>
            </div>
        </div>
        
        <div class="act-signatures">
            <div class="signature-left">
                <p>Ознакомлен:</p>
                <p>Владелец подкарантинной продукции (уполномоченное лицо)</p>
                <p class="signature-line">________________________</p>
                <p>(подпись)</p>
            </div>
            
            <div class="signature-right">
                <p>Должностное лицо Россельхознадзора</p>
                <p>${currentAct.inspector.position}</p>
                <p class="signature-line">________________________</p>
                <p>${currentAct.inspector.name}</p>
                <p>(подпись)</p>
            </div>
        </div>
        
        <p class="act-basis">
            <strong>Основание: распоряжение о проведении мониторинга карантинного фитосанитарного состояния от ${currentAct.basisDate} № ${currentAct.basisNumber} строка ${currentAct.basisLine}</strong>
        </p>
    </div>
</div>
    `;
    
    document.getElementById('act-preview').innerHTML = previewHTML;
    document.getElementById('preview-section').style.display = 'block';
    
    showMessage('Акт сохранен. Теперь можно распечатать.', 'success');
}

// Прямая печать на принтер
function printAct() {
    if (!currentAct) {
        showMessage('Сначала сохраните акт', 'error');
        return;
    }
    
    const printWindow = window.open('', '_blank');
    const date = new Date(currentAct.date);
    const day = date.getDate().toString().padStart(2, '0');
    const month = date.toLocaleString('ru-RU', { month: 'long' });
    const year = date.getFullYear();
    
    const methodologyInfo = currentAct.object?.type || 'СТО ВНИИКР 2.020-2011';

    const safePackagesHTML = currentAct.safePackages && currentAct.safePackages.length > 0 ? 
        currentAct.safePackages.map(pkg => 
            `наименование подкарантинной продукции сейф-пакет №${pkg.number}`
        ).join('<br>') : 
        'наименование подкарантинной продукции сейф-пакет №';

    printWindow.document.write(`
<!DOCTYPE html>
<html>
<head>
    <title>Акт № ${currentAct.actNumber}</title>
    <meta charset="UTF-8">
    <style>
        @media print {
            body { 
                margin: 0; 
                padding: 20px; 
                font-family: 'Times New Roman', serif; 
                font-size: 12pt; 
                line-height: 1.4;
            }
            .no-print { display: none; }
        }
        body { 
            font-family: 'Times New Roman', serif; 
            font-size: 12pt; 
            margin: 0; 
            padding: 20px; 
            line-height: 1.4;
        }
        .act-header { 
            text-align: center; 
            margin-bottom: 20px; 
        }
        .act-title { 
            font-weight: bold; 
            text-transform: uppercase; 
            margin: 5px 0; 
        }
        .act-subtitle { 
            font-weight: bold; 
            margin: 3px 0; 
        }
        .act-date { 
            text-align: left; 
            margin-bottom: 30px; 
        }
        .act-paragraph { 
            margin: 15px 0; 
            text-align: justify;
        }
        .act-table {
            width: 100%;
            margin: 20px 0;
            border-collapse: collapse;
        }
        .act-row {
            display: flex;
        }
        .act-cell {
            flex: 1;
            border: 1px solid #000;
            padding: 8px;
            min-height: 40px;
        }
        .act-signatures {
            display: flex;
            justify-content: space-between;
            margin-top: 100px;
        }
        .signature-left, .signature-right {
            width: 45%;
        }
        .signature-line {
            margin: 60px 0 5px 0;
            border-bottom: 1px solid #000;
        }
        .act-basis {
            margin-top: 50px;
            font-weight: bold;
        }
        button { 
            margin: 20px; 
            padding: 10px 20px; 
            font-size: 14pt; 
        }
        strong { font-weight: bold; }
    </style>
</head>
<body>
    <div class="act-header">
        <div class="act-title"><strong>АКТ</strong></div>
        <div class="act-subtitle"><strong>ОТБОРА ПРОБ И (ИЛИ) ОБРАЗЦОВ</strong></div>
        <div class="act-subtitle"><strong>ПОДКАРАНТИННОЙ ПРОДУКЦИИ № ${currentAct.actNumber}</strong></div>
    </div>
    
    <div class="act-date">«${day}» ${month} ${year} г.</div>
    
    <div class="act-body">
        <p class="act-paragraph">
            <strong>Мною, должностным лицом ${currentAct.inspector.position} ${currentAct.inspector.name},</strong>
        </p>
        
        <p class="act-paragraph">
            в присутствии владельца подкарантинной продукции (уполномоченного лица)<br>
            ________________________ [без участия] ________________________
        </p>
        
        <p class="act-paragraph">
            были отобраны пробы и (или) образцы: <strong>${currentAct.product.name}</strong>
        </p>
        
        <p class="act-paragraph">
            <strong>${currentAct.product.quantity}</strong><br>
            Площадь обследования: <strong>${currentAct.areaHectares} га</strong>
        </p>
        
        <p class="act-paragraph">
            <strong>${currentAct.product.location}, географические координаты ${currentAct.product.coordinates}</strong><br>
            (место отбора пробы и (или) образца)
        </p>
        
        <p class="act-paragraph">
            <strong>${safePackagesHTML}</strong><br>
            (наименование подкарантинной продукции)
        </p>
        
        <p class="act-paragraph">
            Направлены для лабораторных исследований в <strong>${currentAct.laboratory}</strong>
        </p>
        
        <div class="act-table">
            <div class="act-row">
                <div class="act-cell">${methodologyInfo}</div>
                <div class="act-cell"></div>
            </div>
        </div>
        
        <div class="act-signatures">
            <div class="signature-left">
                <p>Ознакомлен:</p>
                <p>Владелец подкарантинной продукции (уполномоченное лицо)</p>
                <p class="signature-line">________________________</p>
                <p>(подпись)</p>
            </div>
            
            <div class="signature-right">
                <p>Должностное лицо Россельхознадзора</p>
                <p>${currentAct.inspector.position}</p>
                <p class="signature-line">________________________</p>
                <p>${currentAct.inspector.name}</p>
                <p>(подпись)</p>
            </div>
        </div>
        
        <p class="act-basis">
            <strong>Основание: распоряжение о проведении мониторинга карантинного фитосанитарного состояния от ${currentAct.basisDate} № ${currentAct.basisNumber} строка ${currentAct.basisLine}</strong>
        </p>
    </div>
    
    <div class="no-print">
        <button onclick="window.print()">🖨️ Печатать</button>
        <button onclick="window.close()">✖️ Закрыть</button>
    </div>
    
    <script>
        // Автоматическая печать при загрузке
        setTimeout(() => {
            window.print();
        }, 500);
    </script>
</body>
</html>
    `);
    
    printWindow.document.close();
}

// Загрузка журнала
async function loadJournal() {
    try {
        showMessage('Загрузка журнала...', 'info');
        const response = await fetch('/api/acts');
        if (!response.ok) throw new Error('Ошибка загрузки журнала');
        
        const journal = await response.json();
        displayJournal(journal);
        showMessage('Журнал обновлен', 'success');
        
    } catch (error) {
        console.error('Error loading journal:', error);
        document.getElementById('journal-content').innerHTML = 
            '<p>Ошибка загрузки журнала. Проверьте подключение.</p>';
        showMessage('Ошибка загрузки журнала', 'error');
    }
}

// Отображение журнала
function displayJournal(journal) {
    const journalContent = document.getElementById('journal-content');
    
    if (!journal || journal.length === 0) {
        journalContent.innerHTML = '<p>Журнал пуст. Создайте первый акт.</p>';
        return;
    }
    
    let html = `
        <table class="journal-table">
            <thead>
                <tr>
                    <th>№ акта</th>
                    <th>Дата</th>
                    <th>Инспектор</th>
                    <th>Объект</th>
                    <th>Площадь (га)</th>
                    <th>Место отбора</th>
                    <th>Действия</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    // Сортируем по номеру акта (по убыванию)
    journal.sort((a, b) => parseInt(b.actNumber) - parseInt(a.actNumber));
    
    journal.forEach(act => {
        const objectName = act.objectType ? 
            act.objectType.split(' ').slice(3).join(' ') : 
            (act.object?.name ? act.object.name.split(' ').slice(3).join(' ') : 'Не указан');
        
        html += `
            <tr>
                <td><strong>${act.actNumber}</strong></td>
                <td>${act.date}</td>
                <td>${act.inspector?.name || act.inspectorName || ''}</td>
                <td>${objectName}</td>
                <td>${act.areaHectares || '0'}</td>
                <td>${act.product?.location || act.productLocation || ''}</td>
                <td>
                    <button onclick="viewAct('${act.actNumber}')" class="small-button">👁️ Просмотр</button>
                    <button onclick="printActFromJournal('${act.actNumber}')" class="small-button">🖨️ Печать</button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    journalContent.innerHTML = html;
}

// Просмотр акта из журнала
async function viewAct(actNumber) {
    try {
        const response = await fetch('/api/acts');
        if (!response.ok) throw new Error('Ошибка загрузки акта');
        
        const journal = await response.json();
        const act = journal.find(a => a.actNumber === actNumber);
        
        if (act) {
            currentAct = act;
            showPreview(act.actNumber);
            showTab('form-tab');
            showMessage(`Акт № ${actNumber} загружен для просмотра`, 'success');
        } else {
            showMessage('Акт не найден', 'error');
        }
    } catch (error) {
        showMessage('Ошибка загрузки акта: ' + error.message, 'error');
    }
}

// Печать акта из журнала
async function printActFromJournal(actNumber) {
    await viewAct(actNumber);
    setTimeout(() => {
        if (currentAct && currentAct.actNumber === actNumber) {
            printAct();
        }
    }, 500);
}

// Новый акт
function newAct() {
    document.getElementById('act-form').reset();
    
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;
    
    document.getElementById('preview-section').style.display = 'none';
    document.getElementById('coordinates-display').textContent = 'не выбраны';
    document.getElementById('methodology-info').style.display = 'none';
    currentAct = null;
    
    // Очищаем сейф-пакеты
    clearSafePackages();
    
    if (placemark && yandexMap) {
        yandexMap.geoObjects.remove(placemark);
        placemark = null;
    }
    
    showMessage('Готово к созданию нового акта', 'info');
}

// Очистка сейф-пакетов
function clearSafePackages() {
    const container = document.getElementById('safe-packages-container');
    while (container.children.length > 1) {
        container.removeChild(container.lastChild);
    }
    const firstInputs = container.querySelectorAll('input');
    firstInputs.forEach(input => input.value = '');
}

// Управление сообщениями
function showMessage(text, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = text;
    messageDiv.className = 'message ' + type;
    messageDiv.style.display = 'block';
    
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 5000);
}

// Экспорт в Excel
function exportToExcel() {
    window.open(GOOGLE_SHEET_URL, '_blank');
    showMessage('Открыта Google Таблица для экспорта', 'info');
}