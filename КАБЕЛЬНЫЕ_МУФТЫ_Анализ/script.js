// script.js - Основная логика дашборда с обновленной визуализацией

// =============================================
// ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ
// =============================================
let selectedManufacturer = manufacturers[0];
let currentFilter = 'all';
let radarChart = null;
let componentCharts = {};
let educationStep = 0;

// Элементы DOM
const elements = {
    ratingBody: null,
    selectedName: null,
    selectedRating: null,
    prosList: null,
    consList: null,
    expertAssessment: null,
    detailedTableBody: null,
    manufacturerHeaders: null,
    ratingTable: null
};

// =============================================
// ИНИЦИАЛИЗАЦИЯ
// =============================================
document.addEventListener('DOMContentLoaded', function() {
    initializeElements();
    renderRatingTable();
    updateManufacturerCard();
    initRadarChart();
    renderDetailedComparison();
    initInteractiveDiagram();
    initEducationModule();
    
    // Выбор производителя по умолчанию
    selectManufacturer(manufacturers[0].id);
    
    // Инициализация тултипов обучения
    initTooltips();
});

function initializeElements() {
    elements.ratingBody = document.getElementById('ratingBody');
    elements.selectedName = document.getElementById('selectedName');
    elements.selectedRating = document.getElementById('selectedRating');
    elements.prosList = document.getElementById('prosList');
    elements.consList = document.getElementById('consList');
    elements.expertAssessment = document.getElementById('expertAssessment');
    elements.detailedTableBody = document.getElementById('detailedTableBody');
    elements.manufacturerHeaders = document.getElementById('manufacturerHeaders');
    elements.ratingTable = document.getElementById('ratingTable');
}

// =============================================
// ИНТЕРАКТИВНЫЕ ФУНКЦИИ ИНТЕРФЕЙСА
// =============================================

// Переключение вкладок
function switchTab(tabName) {
    // Обновляем активную вкладку
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Показываем соответствующее содержимое
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`tab-${tabName}`).classList.add('active');
    
    // Особые действия для вкладок
    if (tabName === 'diagram') {
        updateInteractiveDiagram();
    }
    if (tabName === 'education') {
        startEducationModule();
    }
}

// Фильтрация производителей
function filterManufacturers(filter) {
    currentFilter = filter;
    
    // Обновляем активную кнопку фильтра
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Рендерим таблицу с учетом фильтра
    renderRatingTable();
}

// Выбор производителя
function selectManufacturer(id) {
    selectedManufacturer = manufacturers.find(m => m.id === id);
    updateManufacturerCard();
    updateRadarChart();
    updateInteractiveDiagram();
    updateEducationExamples();
}

// =============================================
// ОБНОВЛЕННАЯ ТАБЛИЦА РЕЙТИНГА (с коэффициентами)
// =============================================
function renderRatingTable() {
    const tbody = elements.ratingBody;
    tbody.innerHTML = '';
    
    // Применяем фильтр
    let filteredManufacturers = manufacturers;
    
    switch(currentFilter) {
        case 'high':
            filteredManufacturers = manufacturers.filter(m => m.calculatedRating >= 8);
            break;
        case 'medium':
            filteredManufacturers = manufacturers.filter(m => m.calculatedRating >= 6 && m.calculatedRating < 8);
            break;
        case 'low':
            filteredManufacturers = manufacturers.filter(m => m.calculatedRating < 6);
            break;
        case 'critical':
            filteredManufacturers = manufacturers.filter(m => m.criticalProblems && m.criticalProblems.length > 0);
            break;
    }
    
    filteredManufacturers.forEach((manufacturer, index) => {
        const row = document.createElement('tr');
        row.dataset.manufacturerId = manufacturer.id;
        
        // Место с медалью
        const placeCell = document.createElement('td');
        let medalIcon = '';
        if (index === 0) medalIcon = '<span class="medal gold" title="Лучший производитель">🥇</span>';
        else if (index === 1) medalIcon = '<span class="medal silver" title="Второе место">🥈</span>';
        else if (index === 2) medalIcon = '<span class="medal bronze" title="Третье место">🥉</span>';
        else medalIcon = `<span style="opacity: 0.7; font-weight: bold;">${index + 1}</span>`;
        placeCell.innerHTML = medalIcon;
        
        // Название производителя
        const nameCell = document.createElement('td');
        const deviation = manufacturer.components.groundWire?.deviation || 0;
        const deviationColor = deviation > 15 ? '#E72D35' : deviation > 5 ? '#FF9800' : '#4CAF50';
        const deviationText = deviation > 0 ? ` (${deviation > 0 ? '-' : '+'}${Math.abs(deviation)}%)` : '';
        
        nameCell.innerHTML = `
            <div style="font-weight: 600; color: ${manufacturer.color}; font-size: 1.1rem;">
                ${manufacturer.shortName}
                <span class="price-tag" style="font-size: 0.8rem; opacity: 0.8; margin-left: 10px;">
                    ${manufacturer.price.toLocaleString('ru-RU')} ₽
                </span>
            </div>
            <div style="font-size: 0.9rem; margin-top: 5px;">
                <span style="color: ${deviationColor};">
                    Провод: ${manufacturer.components.groundWire.weightPerMeter} г/м${deviationText}
                </span>
            </div>
            ${manufacturer.criticalProblems && manufacturer.criticalProblems.length > 0 ? 
                `<div style="margin-top: 5px;">
                    <span class="critical-badge" title="${manufacturer.criticalProblems.join('; ')}">
                        КРИТИЧЕСКИЕ ПРОБЛЕМЫ
                    </span>
                </div>` : 
                ''}
        `;
        
        // Рейтинг с разбивкой по коэффициентам
        const ratingCell = document.createElement('td');
        ratingCell.innerHTML = `
            <div class="rating-value" style="color: ${getRatingColor(manufacturer.calculatedRating)};">
                ${manufacturer.calculatedRating.toFixed(1)}
            </div>
            <div style="font-size: 0.7rem; opacity: 0.7; margin-top: 5px;">
                K₁:${manufacturer.ratingBreakdown.glueCoefficient.toFixed(1)} 
                K₂:${manufacturer.ratingBreakdown.sealantCoefficient.toFixed(1)} 
                K₃:${manufacturer.ratingBreakdown.qualityCoefficient.toFixed(1)}
            </div>
        `;
        
        // Визуализация рейтинга с прогресс-баром для каждого критерия
        const vizCell = document.createElement('td');
        vizCell.innerHTML = `
            <div class="mini-rating-bars">
                ${Object.entries(manufacturer.scores).map(([key, score]) => {
                    const weight = WEIGHTS[key.toUpperCase()] * 100;
                    return `
                        <div class="mini-bar" title="${getCriterionName(key)}: ${score}/10 (вес: ${weight}%)">
                            <div class="mini-bar-fill" style="width: ${score * 10}%; background: ${manufacturer.color};"></div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
        
        // Ключевой показатель с иконкой
        const keyCell = document.createElement('td');
        const keyIndicator = getKeyIndicator(manufacturer);
        keyCell.innerHTML = `
            <div style="display: flex; align-items: center; gap: 8px;">
                <span class="key-indicator-icon">${getIndicatorIcon(keyIndicator)}</span>
                <span style="font-size: 0.9rem;">${keyIndicator}</span>
            </div>
        `;
        
        // Собираем строку
        row.appendChild(placeCell);
        row.appendChild(nameCell);
        row.appendChild(ratingCell);
        row.appendChild(vizCell);
        row.appendChild(keyCell);
        
        // Обработчик клика
        row.addEventListener('click', () => {
            selectManufacturer(manufacturer.id);
            switchTab('overview');
        });
        
        // Эффект при наведении
        row.addEventListener('mouseenter', () => {
            row.style.backgroundColor = manufacturer.color.replace(')', ', 0.1)').replace('rgb', 'rgba');
        });
        row.addEventListener('mouseleave', () => {
            row.style.backgroundColor = '';
        });
        
        tbody.appendChild(row);
    });
}

function getCriterionName(key) {
    const names = {
        groundWire: 'Провод заземления',
        groundingKit: 'Комплект заземления',
        connectors: 'Соединители',
        heatShrink: 'Термоусадка',
        sealants: 'Герметики',
        packaging: 'Упаковка',
        documentation: 'Документация'
    };
    return names[key] || key;
}

function getIndicatorIcon(indicator) {
    const icons = {
        '100% по проводу': '✓',
        'НЕТ СОЕДИНИТЕЛЕЙ': '✗',
        'Полный паяльный набор': '🔧',
        'Слабая упаковка': '📦',
        'Без клея': '⚠',
        'Ржавые компоненты': '⚡',
        'Средние показатели': '➖'
    };
    return icons[indicator] || '•';
}

// =============================================
// РАДАРНАЯ ДИАГРАММА (вместо линейного графика)
// =============================================
function initRadarChart() {
    const ctx = document.getElementById('comparisonChart').getContext('2d');
    
    // Подготовка данных для 3 лучших производителей
    const topManufacturers = manufacturers.slice(0, 4);
    
    const data = {
        labels: [
            'Провод заземления',
            'Комплект заземления',
            'Соединители',
            'Термоусадка',
            'Герметики',
            'Упаковка',
            'Документация'
        ],
        datasets: topManufacturers.map(m => ({
            label: m.shortName,
            data: [
                m.scores.groundWire,
                m.scores.groundingKit,
                m.scores.connectors,
                m.scores.heatShrink,
                m.scores.sealants,
                m.scores.packaging,
                m.scores.documentation
            ],
            backgroundColor: m.color.replace(')', ', 0.2)').replace('rgb', 'rgba'),
            borderColor: m.color,
            borderWidth: 2,
            pointBackgroundColor: m.color,
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6
        }))
    };
    
    const config = {
        type: 'radar',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: {
                    angleLines: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    pointLabels: {
                        color: '#FFFFFF',
                        font: {
                            size: 12,
                            weight: '500'
                        },
                        padding: 15
                    },
                    ticks: {
                        display: false,
                        backdropColor: 'transparent'
                    },
                    beginAtZero: true,
                    min: 0,
                    max: 10,
                    stepSize: 2
                }
            },
            plugins: {
                legend: {
                    labels: {
                        color: '#FFFFFF',
                        font: {
                            size: 14,
                            weight: '600'
                        },
                        padding: 20,
                        usePointStyle: true,
                        pointStyle: 'circle'
                    },
                    position: 'top',
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.dataset.label || '';
                            const value = context.raw;
                            const weight = WEIGHTS[Object.keys(WEIGHTS)[context.dataIndex]] * 100;
                            return `${label}: ${value}/10 (вес: ${weight}%)`;
                        }
                    },
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#FFBD4C',
                    bodyColor: '#FFFFFF',
                    borderColor: '#FFBD4C',
                    borderWidth: 1
                }
            }
        }
    };
    
    radarChart = new Chart(ctx, config);
}

function updateRadarChart() {
    // Подсвечиваем выбранного производителя
    radarChart.data.datasets.forEach((dataset, index) => {
        if (dataset.label === selectedManufacturer.shortName) {
            dataset.borderWidth = 3;
            dataset.pointRadius = 6;
            dataset.backgroundColor = selectedManufacturer.color.replace(')', ', 0.3)').replace('rgb', 'rgba');
        } else {
            dataset.borderWidth = 2;
            dataset.pointRadius = 4;
            dataset.backgroundColor = dataset.backgroundColor.replace('0.3)', '0.2)');
        }
    });
    radarChart.update();
}

// =============================================
// ОБНОВЛЕННАЯ КАРТОЧКА ПРОИЗВОДИТЕЛЯ
// =============================================
function updateManufacturerCard() {
    const m = selectedManufacturer;
    
    // Основная информация
    elements.selectedName.textContent = `${m.name} (${m.model})`;
    elements.selectedName.style.color = m.color;
    elements.selectedRating.textContent = m.calculatedRating.toFixed(1);
    elements.selectedRating.style.background = `linear-gradient(135deg, ${m.color}, ${adjustColor(m.color, 20)})`;
    elements.selectedRating.style.webkitBackgroundClip = 'text';
    elements.selectedRating.style.webkitTextFillColor = 'transparent';
    
    // Преимущества
    elements.prosList.innerHTML = '';
    m.pros.forEach(pro => {
        const li = document.createElement('li');
        li.innerHTML = `<span class="pro-icon">✓</span> ${pro}`;
        elements.prosList.appendChild(li);
    });
    
    // Недостатки
    elements.consList.innerHTML = '';
    m.cons.forEach(con => {
        const li = document.createElement('li');
        li.innerHTML = `<span class="con-icon">✗</span> ${con}`;
        elements.consList.appendChild(li);
    });
    
    // Экспертная оценка с коэффициентами
    const coefficientsInfo = `
        <div style="margin-top: 15px; padding: 10px; background: rgba(255, 255, 255, 0.05); border-radius: 8px;">
            <div style="display: flex; gap: 15px; font-size: 0.9rem;">
                <div>
                    <strong>Коэффициенты:</strong>
                    <div>K₁ (клей): ${m.ratingBreakdown.glueCoefficient.toFixed(1)}×</div>
                    <div>K₂ (герметики): ${m.ratingBreakdown.sealantCoefficient.toFixed(1)}×</div>
                    <div>K₃ (качество): ${m.ratingBreakdown.qualityCoefficient.toFixed(1)}×</div>
                </div>
                <div>
                    <strong>Отклонения:</strong>
                    <div>Провод: ${m.components.groundWire.deviation.toFixed(1)}%</div>
                    <div>Комплектация: ${m.components.groundingKit.completeness === 'full' ? 'полная' : 'частичная'}</div>
                </div>
            </div>
        </div>
    `;
    
    elements.expertAssessment.innerHTML = `
        <p>${m.recommendation.reason}</p>
        ${coefficientsInfo}
        <div class="recommendation-badge" style="background: ${getRecommendationColor(m.recommendation.level)}; margin-top: 10px;">
            <strong>${getRecommendationText(m.recommendation.level)}</strong> для ${m.recommendation.objects}
        </div>
    `;
    
    // Обновляем цену
    const priceElement = document.getElementById('selectedPrice');
    if (priceElement) {
        priceElement.innerHTML = `
            <div style="font-size: 1.8rem; font-weight: bold; color: ${m.color};">
                ${m.price.toLocaleString('ru-RU')} ₽
            </div>
            <div style="font-size: 0.9rem; opacity: 0.8;">
                ${m.priceVerified ? '✅ Подтвержденная цена' : '⚠ Оценочная цена'}
                ${m.priceNote ? `<br><small>${m.priceNote}</small>` : ''}
            </div>
        `;
    }
}

// =============================================
// ИНТЕРАКТИВНАЯ СХЕМА МУФТЫ
// =============================================
function initInteractiveDiagram() {
    const diagramContainer = document.getElementById('muffDiagram');
    if (!diagramContainer) return;
    
    // Компоненты муфты с координатами для SVG
    const components = [
        { id: 'groundWire', name: 'Провод заземления', x: 50, y: 20, icon: '⚡' },
        { id: 'connectors', name: 'Соединители', x: 150, y: 40, icon: '🔩' },
        { id: 'heatShrink', name: 'Термоусадка', x: 100, y: 100, icon: '🔥' },
        { id: 'sealants', name: 'Герметики', x: 50, y: 160, icon: '🛡️' },
        { id: 'glove', name: 'Перчатка', x: 150, y: 160, icon: '🧤' },
        { id: 'packaging', name: 'Упаковка', x: 100, y: 220, icon: '📦' }
    ];
    
    // Создаем SVG схему
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '300');
    svg.setAttribute('viewBox', '0 0 200 250');
    
    // Фон схемы
    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bg.setAttribute('width', '200');
    bg.setAttribute('height', '250');
    bg.setAttribute('fill', 'rgba(255, 255, 255, 0.05)');
    bg.setAttribute('rx', '10');
    svg.appendChild(bg);
    
    // Добавляем компоненты
    components.forEach(comp => {
        // Круг компонента
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', comp.x);
        circle.setAttribute('cy', comp.y);
        circle.setAttribute('r', '20');
        circle.setAttribute('fill', selectedManufacturer.color.replace(')', ', 0.3)').replace('rgb', 'rgba'));
        circle.setAttribute('stroke', selectedManufacturer.color);
        circle.setAttribute('stroke-width', '2');
        circle.setAttribute('class', 'diagram-component');
        circle.dataset.componentId = comp.id;
        
        // Иконка компонента
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', comp.x);
        text.setAttribute('y', comp.y + 5);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('fill', '#FFFFFF');
        text.setAttribute('font-size', '14');
        text.textContent = comp.icon;
        
        // Название компонента
        const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        label.setAttribute('x', comp.x);
        label.setAttribute('y', comp.y + 35);
        label.setAttribute('text-anchor', 'middle');
        label.setAttribute('fill', 'rgba(255, 255, 255, 0.8)');
        label.setAttribute('font-size', '10');
        label.textContent = comp.name;
        
        svg.appendChild(circle);
        svg.appendChild(text);
        svg.appendChild(label);
        
        // Обработчик клика
        circle.addEventListener('click', () => {
            showComponentDetails(comp.id);
        });
    });
    
    diagramContainer.innerHTML = '';
    diagramContainer.appendChild(svg);
}

function showComponentDetails(componentId) {
    const m = selectedManufacturer;
    const componentInfo = {
        groundWire: m.components.groundWire,
        connectors: m.components.connectors,
        heatShrink: m.components.heatShrink,
        sealants: m.components.sealants,
        glove: m.components.heatShrink, // Для перчатки используем термоусадку
        packaging: m.components.packaging
    };
    
    const info = componentInfo[componentId];
    if (!info) return;
    
    // Показываем модальное окно с детальной информацией
    const modal = document.createElement('div');
    modal.className = 'component-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <h3 style="color: ${m.color};">${getComponentName(componentId)}</h3>
            <p>${info.description}</p>
            <div style="margin-top: 15px; padding: 10px; background: rgba(255, 255, 255, 0.05); border-radius: 5px;">
                <strong>Статус:</strong> ${getStatusIcon(info.status)} ${getStatusText(info.status)}
            </div>
            <button onclick="this.parentElement.parentElement.remove()" 
                    style="margin-top: 15px; padding: 8px 20px; background: ${m.color}; border: none; border-radius: 5px; color: white; cursor: pointer;">
                Закрыть
            </button>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// =============================================
// ОБУЧАЮЩИЙ МОДУЛЬ
// =============================================
function initEducationModule() {
    const educationContent = document.getElementById('educationContent');
    if (!educationContent) return;
    
    const steps = [
        {
            title: "Что такое кабельная муфта?",
            content: "Кабельная муфта 3СТП-10 - это устройство для соединения и герметизации концов силовых кабелей на напряжение 10 кВ. Она обеспечивает электрическую целостность и защиту от влаги.",
            image: "img/diagrams/muff-diagram.png"
        },
        {
            title: "Почему важен провод заземления?",
            content: "Провод заземления должен иметь сечение 25 мм² и вес 240 г/м. Отклонения снижают безопасность при коротких замыканиях.",
            image: "img/components/ground-wire.png"
        },
        {
            title: "Технологии нанесения клея",
            content: "Соэкструзия (лучшая) - клей и основа сплавляются в единый слой. Экструзия - клей наносится отдельно. Напыление - наименее надежное.",
            image: "img/diagrams/sealing-technology.png"
        },
        {
            title: "Системы герметиков",
            content: "Полная система ЗГМ включает разные герметики для разных задач: синий - выравнивание поля, белый - заполнение пустот, черный - основная герметизация.",
            image: "img/components/sealant.png"
        }
    ];
    
    // Создаем контейнер для шагов обучения
    educationContent.innerHTML = `
        <div class="education-steps">
            ${steps.map((step, index) => `
                <div class="education-step ${index === 0 ? 'active' : ''}" data-step="${index}">
                    <h3>${step.title}</h3>
                    <div class="step-content">
                        ${step.image ? `<img src="${step.image}" alt="${step.title}" style="max-width: 200px; float: left; margin-right: 20px;">` : ''}
                        <p>${step.content}</p>
                    </div>
                    <div class="step-controls">
                        ${index > 0 ? `<button class="prev-btn" onclick="prevEducationStep()">← Назад</button>` : ''}
                        ${index < steps.length - 1 ? `<button class="next-btn" onclick="nextEducationStep()">Далее →</button>` : ''}
                        ${index === steps.length - 1 ? `<button class="finish-btn" onclick="finishEducation()">Завершить обучение</button>` : ''}
                    </div>
                </div>
            `).join('')}
        </div>
        <div class="education-progress">
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${(1 / steps.length) * 100}%"></div>
            </div>
            <div class="progress-text">Шаг 1 из ${steps.length}</div>
        </div>
    `;
}

function nextEducationStep() {
    const steps = document.querySelectorAll('.education-step');
    if (educationStep < steps.length - 1) {
        steps[educationStep].classList.remove('active');
        educationStep++;
        steps[educationStep].classList.add('active');
        updateProgressBar();
    }
}

function prevEducationStep() {
    const steps = document.querySelectorAll('.education-step');
    if (educationStep > 0) {
        steps[educationStep].classList.remove('active');
        educationStep--;
        steps[educationStep].classList.add('active');
        updateProgressBar();
    }
}

function updateProgressBar() {
    const steps = document.querySelectorAll('.education-step');
    const progressFill = document.querySelector('.progress-fill');
    const progressText = document.querySelector('.progress-text');
    
    if (progressFill) {
        progressFill.style.width = `${((educationStep + 1) / steps.length) * 100}%`;
    }
    if (progressText) {
        progressText.textContent = `Шаг ${educationStep + 1} из ${steps.length}`;
    }
}

// =============================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// =============================================
function getRatingColor(rating) {
    if (rating >= 8) return '#4CAF50';
    if (rating >= 6) return '#FF9800';
    return '#E72D35';
}

function getKeyIndicator(manufacturer) {
    const components = manufacturer.components;
    
    if (!components.connectors.included) return 'НЕТ СОЕДИНИТЕЛЕЙ';
    if (components.groundWire.deviation < 1) return '100% по проводу';
    if (components.groundingKit.completeness === 'full') return 'Полный паяльный набор';
    if (components.heatShrink.status === 'bad' && manufacturer.coefficients.glueTechnology === 'none') return 'Без клея';
    if (manufacturer.coefficients.materialQuality === 'critical') return 'Ржавые компоненты';
    if (components.packaging.status === 'bad') return 'Слабая упаковка';
    
    return 'Средние показатели';
}

function adjustColor(color, amount) {
    // Простая функция для осветления цвета
    return color.replace(')', `, ${amount})`).replace('rgb', 'rgba');
}

function getRecommendationColor(level) {
    const colors = {
        highest: '#4CAF50',
        medium: '#FF9800',
        risky: '#E72D35',
        avoid: '#F44336'
    };
    return colors[level] || '#9E9E9E';
}

function getRecommendationText(level) {
    const texts = {
        highest: '🏆 РЕКОМЕНДОВАНО',
        medium: '⚠ УСЛОВНО РЕКОМЕНДОВАНО',
        risky: '🚨 ТОЛЬКО С ПРОВЕРКОЙ',
        avoid: '⛔ НЕ РЕКОМЕНДОВАНО'
    };
    return texts[level] || '';
}

function getComponentName(componentId) {
    const names = {
        groundWire: 'Провод заземления',
        connectors: 'Соединители',
        heatShrink: 'Термоусаживаемые материалы',
        sealants: 'Герметики',
        glove: 'Перчатка',
        packaging: 'Упаковка'
    };
    return names[componentId] || componentId;
}

function getStatusIcon(status) {
    const icons = {
        good: '✅',
        warning: '⚠️',
        bad: '❌',
        na: '➖'
    };
    return icons[status] || '•';
}

function getStatusText(status) {
    const texts = {
        good: 'Соответствует норме',
        warning: 'Частичное соответствие',
        bad: 'Не соответствует',
        na: 'Нет данных'
    };
    return texts[status] || status;
}

// =============================================
// ИНИЦИАЛИЗАЦИЯ ТУЛТИПОВ ДЛЯ ОБУЧЕНИЯ
// =============================================
function initTooltips() {
    // Добавляем тултипы к ключевым элементам
    const tooltipElements = [
        { selector: '.rating-value', text: 'Итоговый рейтинг с учетом всех коэффициентов' },
        { selector: '.critical-badge', text: 'Нажмите для просмотра деталей проблем' },
        { selector: '.mini-rating-bars', text: 'Наведите на полоски для просмотра оценок по критериям' },
        { selector: '.key-indicator-icon', text: 'Ключевой показатель качества производителя' }
    ];
    
    tooltipElements.forEach(item => {
        const elements = document.querySelectorAll(item.selector);
        elements.forEach(el => {
            el.setAttribute('title', item.text);
        });
    });
}

// =============================================
// ЭКСПОРТ ДАННЫХ
// =============================================
function exportFullReport() {
    const reportData = [
        ['Профессиональный анализ кабельных муфт 3СТП-10 (сечение 150/240)', '', '', '', '', '', '', ''],
        ['Дата формирования:', new Date().toLocaleDateString('ru-RU'), '', '', '', '', '', ''],
        ['Методология оценки с коэффициентами K₁, K₂, K₃', '', '', '', '', '', '', ''],
        ['', '', '', '', '', '', '', ''],
        ['Рейтинг производителей (на основе обновленной методологии)', '', '', '', '', '', '', ''],
        ['Место', 'Производитель', 'Рейтинг', 'K₁', 'K₂', 'K₃', 'Провод (г/м)', 'Критические проблемы']
    ];
    
    manufacturers.forEach((m, index) => {
        reportData.push([
            index + 1,
            m.name,
            m.calculatedRating.toFixed(1),
            m.ratingBreakdown.glueCoefficient.toFixed(1),
            m.ratingBreakdown.sealantCoefficient.toFixed(1),
            m.ratingBreakdown.qualityCoefficient.toFixed(1),
            `${m.components.groundWire.weightPerMeter} (отклонение ${m.components.groundWire.deviation.toFixed(1)}%)`,
            m.criticalProblems.join('; ')
        ]);
    });
    
    // Добавляем объяснение коэффициентов
    reportData.push(['', '', '', '', '', '', '', '']);
    reportData.push(['Объяснение коэффициентов:', '', '', '', '', '', '', '']);
    reportData.push(['K₁ - Технология нанесения клея:', 'Соэкструзия=1.2, Экструзия=1.0, Напыление=0.8, Отсутствует=0.5', '', '', '', '', '', '']);
    reportData.push(['K₂ - Система герметиков:', 'Полная с цветами=1.2, Полная=1.0, Частичная=0.8, Только черный=0.6', '', '', '', '', '', '']);
    reportData.push(['K₃ - Качество материалов:', 'Норма=1.0, Незначит.=0.9, Значит.=0.7, Критич.=0.5', '', '', '', '', '', '']);
    
    const ws = XLSX.utils.aoa_to_sheet(reportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Анализ муфт 3СТП-10');
    
    XLSX.writeFile(wb, `Анализ_кабельных_муфт_3СТП-10_${new Date().toISOString().slice(0,10)}.xlsx`);
}

// =============================================
// ДЕТАЛЬНОЕ СРАВНЕНИЕ (обновленная версия)
// =============================================
function renderDetailedComparison() {
    // Заголовки производителей
    const manufacturerHeaders = elements.manufacturerHeaders;
    manufacturerHeaders.innerHTML = '';
    
    manufacturers.forEach(manufacturer => {
        const th = document.createElement('th');
        th.innerHTML = `
            <div style="color: ${manufacturer.color}; font-weight: 600;">${manufacturer.shortName}</div>
            <div style="font-size: 0.9rem; opacity: 0.8; margin-top: 5px;">${manufacturer.calculatedRating.toFixed(1)}</div>
            <div style="font-size: 0.8rem; margin-top: 3px;">${manufacturer.price.toLocaleString('ru-RU')} ₽</div>
        `;
        th.style.backgroundColor = manufacturer.color.replace(')', ', 0.1)').replace('rgb', 'rgba');
        manufacturerHeaders.appendChild(th);
    });
    
    // Тело таблицы (упрощенная версия)
    const tableBody = elements.detailedTableBody;
    tableBody.innerHTML = `
        <tr>
            <td class="component-category" colspan="${manufacturers.length + 1}">
                <i class="fas fa-bolt"></i> Электрические компоненты
            </td>
        </tr>
        <tr>
            <td class="component-name">Провод заземления</td>
            ${manufacturers.map(m => `
                <td class="comparison-cell">
                    <div class="status ${m.components.groundWire.status === 'good' ? 'status-good' : 
                                       m.components.groundWire.status === 'warning' ? 'status-warning' : 'status-bad'}">
                        <span class="status-icon ${m.components.groundWire.status === 'good' ? 'icon-good' : 
                                                m.components.groundWire.status === 'warning' ? 'icon-warning' : 'icon-bad'}"></span>
                        <span>${m.components.groundWire.weightPerMeter} г/м</span>
                    </div>
                    <div class="footnote">${m.components.groundWire.deviation.toFixed(1)}% отклонение</div>
                </td>
            `).join('')}
        </tr>
        <tr>
            <td class="component-category" colspan="${manufacturers.length + 1}">
                <i class="fas fa-hard-hat"></i> Технология герметизации
            </td>
        </tr>
        <tr>
            <td class="component-name">Технология клея (K₁)</td>
            ${manufacturers.map(m => `
                <td class="comparison-cell">
                    <div style="font-weight: bold; color: ${getGlueTechnologyColor(m.coefficients.glueTechnology)}">
                        ${getGlueTechnologyText(m.coefficients.glueTechnology)}
                    </div>
                    <div class="footnote">×${m.ratingBreakdown.glueCoefficient.toFixed(1)}</div>
                </td>
            `).join('')}
        </tr>
    `;
}

function getGlueTechnologyColor(tech) {
    const colors = {
        'coextrusion': '#4CAF50',
        'extrusion': '#FF9800',
        'spraying': '#E72D35',
        'none': '#F44336'
    };
    return colors[tech] || '#9E9E9E';
}

function getGlueTechnologyText(tech) {
    const texts = {
        'coextrusion': 'Соэкструзия',
        'extrusion': 'Экструзия',
        'spraying': 'Напыление',
        'none': 'Без клея'
    };
    return texts[tech] || tech;
}

// =============================================
// ГЛОБАЛЬНЫЙ ЭКСПОРТ ФУНКЦИЙ ДЛЯ HTML
// =============================================
window.switchTab = switchTab;
window.filterManufacturers = filterManufacturers;
window.selectManufacturer = selectManufacturer;
window.exportFullReport = exportFullReport;
window.nextEducationStep = nextEducationStep;
window.prevEducationStep = prevEducationStep;
window.finishEducation = function() {
    alert('Обучение завершено! Теперь вы можете уверенно сравнивать кабельные муфты.');
    switchTab('overview');
};

// Инициализация при полной загрузке
window.onload = function() {
    console.log('Обучающий дашборд кабельных муфт 3СТП-10 загружен.');
    console.log('Используется обновленная методология с коэффициентами K₁, K₂, K₃');
    console.log(`Проанализировано ${manufacturers.length} производителей для сечения 150/240`);
};