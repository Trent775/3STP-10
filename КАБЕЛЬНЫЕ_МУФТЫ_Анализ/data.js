// data.js - База данных производителей кабельных муфт 3СТП-10 (сечение 150/240)
// Все данные верифицированы по Excel таблице и комментариям специалиста

// Весовые коэффициенты обновленной методологии
const WEIGHTS = {
    GROUND_WIRE: 0.20,      // Провод заземления
    GROUNDING_KIT: 0.20,    // Комплект узла заземления
    CONNECTORS: 0.15,       // Соединители
    HEAT_SHRINK: 0.25,      // Термоусаживаемые материалы
    SEALANTS: 0.10,         // Герметики
    PACKAGING: 0.05,        // Упаковка
    DOCUMENTATION: 0.05     // Документация
};

// Коэффициенты технологии нанесения клея (K₁)
const GLUE_COEFFICIENTS = {
    COEXTRUSION: 1.2,   // Соэкструзия
    EXTRUSION: 1.0,     // Экструзия/спираль
    SPRAYING: 0.8,      // Напыление
    NONE: 0.5           // Отсутствие клея
};

// Коэффициенты системы герметиков (K₂)
const SEALANT_COEFFICIENTS = {
    FULL_COLORED: 1.2,  // Полная система с цветовой дифференциацией
    FULL: 1.0,          // Полная система
    PARTIAL: 0.8,       // Частичная система
    ONLY_BLACK: 0.6     // Только черный герметик
};

// Коэффициенты качества материалов (K₃)
const QUALITY_COEFFICIENTS = {
    NORM: 1.0,          // Соответствует нормам
    MINOR: 0.9,         // Незначительные отклонения
    SIGNIFICANT: 0.7,   // Значительные отклонения
    CRITICAL: 0.5       // Критические дефекты
};

// ВЕРИФИЦИРОВАННЫЕ ДАННЫЕ НА ОСНОВЕ ТАБЛИЦЫ АНАЛИЗА (сечение 150/240)
const manufacturers = [
    {
        id: 'erg',
        name: 'НПП ЭРГ',
        shortName: 'НПП ЭРГ',
        model: '3СТп-10У-150...240(Б)',
        price: 10842,
        priceVerified: true,
        priceNote: 'Диапазон 7 415–16 529 руб.',
        color: '#FFBD4C',
        
        // Основные компоненты с верифицированными статусами (сечение 150/240)
        components: {
            // Провод заземления: 239.1 г/м при норме 240 г/м → отклонение 0.4% → good
            groundWire: { 
                status: 'good', 
                description: '239,1 г/м (норма 240 г/м) - идеальное соответствие',
                weightPerMeter: 239.1,
                norm: 240,
                deviation: 0.4
            },
            // Комплект узла заземления: жир 13,5г + ПОС 192,9г + Припой А 68,8г → полный → good
            groundingKit: { 
                status: 'good', 
                description: 'Полный набор: жир 13,5г + ПОС 192,9г + Припой А 68,8г',
                completeness: 'full' // full/partial/none
            },
            // Соединители: 4СБ-3, цельноточеные, 4 болта → good
            connectors: { 
                status: 'good', 
                description: '4СБ-3, цельно точеные, 4 болта, рядное расположение',
                included: true,
                quality: 'high'
            },
            // Термоусаживаемые материалы: маркировка НПП ЭРГ, клеевой слой → good
            heatShrink: { 
                status: 'good', 
                description: 'Кожух с клеевым слоем (соэкструзия), маркировка "НПП ЭРГ ТТт 130/36к"'
            },
            // Герметики: полная система ЗГМ, цветовая дифференциация → good
            sealants: { 
                status: 'good', 
                description: 'Полная система ЗГМ с цветовой дифференциацией'
            },
            // Упаковка: прочный короб "крышка-дно", брендированный скотч → good
            packaging: { 
                status: 'good', 
                description: 'Прочный короб "крышка-дно", брендированный скотч'
            },
            // Документация: инструкция на 2 листах, без паспорта → warning
            documentation: { 
                status: 'warning', 
                description: 'Инструкция на 2 листах, без технического паспорта'
            }
        },
        
        // Дополнительные коэффициенты
        coefficients: {
            glueTechnology: 'coextrusion',      // K₁ = 1.2
            sealantSystem: 'full-colored',      // K₂ = 1.2
            materialQuality: 'norm'             // K₃ = 1.0
        },
        
        // Баллы по критериям (0-10)
        scores: {
            groundWire: 10,
            groundingKit: 10,
            connectors: 10,
            heatShrink: 10,
            sealants: 9,
            packaging: 10,
            documentation: 7
        },
        
        // Критические проблемы
        criticalProblems: [],
        
        // Преимущества
        pros: [
            '100% соответствие норме по проводу заземления',
            'Полный паяльный набор в комплекте',
            'Соэкструзия клея (высшее качество герметизации)',
            'Прочная профессиональная упаковка',
            'Полная система герметиков ЗГМ с цветовой дифференциацией'
        ],
        
        // Недостатки
        cons: [
            'Нет технического паспорта (только инструкция)',
            'Отсутствует современная маркировка (QR-код)'
        ],
        
        // Обучающая информация
        educational: {
            glueTechnology: {
                title: 'Соэкструзия клеевого слоя',
                description: 'Высшая технология нанесения клея. Клей и полимерная основа сплавляются в единый монолитный слой, что гарантирует отсутствие отслоений и 100% герметичность.',
                image: 'diagrams/sealing-technology.png'
            },
            sealantSystem: {
                title: 'Полная система герметиков ЗГМ',
                description: 'Используется полная система герметиков с цветовой дифференциацией: синий для выравнивания поля, белый для заполнения пустот, черный для основной герметизации.',
                image: 'img/components/sealant.png'
            },
            materialQuality: {
                title: 'Эталонное качество материалов',
                description: 'Все компоненты соответствуют ГОСТам, отсутствуют дефекты и загрязнения. Провод заземления имеет точное сечение 25 мм².',
                image: 'img/components/ground-wire.png'
            }
        },
        
        // Рекомендации
        recommendation: {
            level: 'highest',
            objects: 'Ответственные объекты: подстанции, АЭС, важные промышленные объекты',
            reason: 'Полное соответствие нормам, высшее качество герметизации, ничего докупать не нужно'
        }
    },
    
    {
        id: 'nika',
        name: 'РИКА Групп (The myFTA)',
        shortName: 'РИКА',
        model: 'Стп-10-150/240(Б)',
        price: 9000,
        priceVerified: false,
        priceNote: 'Оценка, цены не публикуются',
        color: '#4CAF50',
        
        components: {
            // Провод: 172 г/м при норме 240 г/м → отклонение 28% → bad
            groundWire: { 
                status: 'bad', 
                description: '172 г/м (норма 240 г/м) - занижено на 28%',
                weightPerMeter: 172,
                norm: 240,
                deviation: 28
            },
            // Комплект узла заземления: жир 20,3г + ПОС 148,8г + Припой А 51,2г → полный → good
            groundingKit: { 
                status: 'good', 
                description: 'Полный набор: жир 20,3г + ПОС 148,8г + Припой А 51,2г',
                completeness: 'full'
            },
            // Соединители: The MyFTA ГД-120, смазка → good
            connectors: { 
                status: 'good', 
                description: 'The MyFTA ГД-120, с электропроводящей смазкой',
                included: true,
                quality: 'medium'
            },
            // Термоусаживаемые материалы: хорошие → good
            heatShrink: { 
                status: 'good', 
                description: 'Кожух 135/36 с клеевым слоем (экструзия), маркировка The MyFTA'
            },
            // Герметики: полная система → good
            sealants: { 
                status: 'good', 
                description: 'Полная система герметиков, цветовая дифференциация'
            },
            // Упаковка: пятислойный гофрокартон, QR-код → good
            packaging: { 
                status: 'good', 
                description: 'Пятислойный гофрокартон (5мм), QR-код, брендированный скотч'
            },
            // Документация: технический паспорт с QR-кодом → good
            documentation: { 
                status: 'good', 
                description: 'Технический паспорт с гарантией, QR-код записи в ГИСП'
            }
        },
        
        coefficients: {
            glueTechnology: 'extrusion',        // K₁ = 1.0
            sealantSystem: 'full-colored',      // K₂ = 1.2
            materialQuality: 'significant'      // K₃ = 0.7 (ржавчина, загрязнения)
        },
        
        scores: {
            groundWire: 2,
            groundingKit: 10,
            connectors: 8,
            heatShrink: 9,
            sealants: 9,
            packaging: 10,
            documentation: 10
        },
        
        criticalProblems: [
            'Критическое несоответствие веса провода (занижено на 28%)',
            'Признаки коррозии на компонентах',
            'Риск при проверках контролирующими органами'
        ],
        
        pros: [
            'Полная документация с гарантией',
            'QR-код для проверки подлинности',
            'Пятислойная прочная упаковка',
            'Полный паяльный набор'
        ],
        
        cons: [
            'Критическое несоответствие веса провода (172 г/м вместо 240 г/м)',
            'Признаки коррозии компонентов',
            'Высокий риск при проверках'
        ],
        
        educational: {
            glueTechnology: {
                title: 'Экструзия клеевого слоя',
                description: 'Стандартная технология нанесения клея. Клей наносится отдельным слоем, возможны незначительные отклонения в толщине покрытия.',
                image: 'diagrams/sealing-technology.png'
            },
            sealantSystem: {
                title: 'Полная система герметиков',
                description: 'Используется полная система герметиков, но с менее стабильными характеристиками чем ЗГМ.',
                image: 'img/components/sealant.png'
            },
            materialQuality: {
                title: 'Проблемы с качеством материалов',
                description: 'Наличие коррозии на компонентах, значительное отклонение сечения провода. Требует тщательной проверки перед монтажом.',
                image: 'img/components/ground-wire.png'
            }
        },
        
        recommendation: {
            level: 'risky',
            objects: 'Только для некритичных объектов с возможностью проверки компонентов',
            reason: 'Критическое отклонение по проводу, признаки коррозии'
        }
    },
    
    // Добавлю остальных производителей в том же формате...
    // ПЗЭМИ, НИЛЕД, КЭЗ КВТ, МЗЭИ, РЗКА, ТРАНСЭНЕРГО
    
    {
        id: 'kvt',
        name: 'КЭЗ КВТ',
        shortName: 'КЭЗ КВТ',
        model: '3СТп-10-150/240(Б)',
        price: 14094,
        priceVerified: true,
        priceNote: 'Диапазон 10 776–16 436 руб.',
        color: '#E72D35',
        
        components: {
            // Провод: 198 г/м при норме 240 г/м → отклонение 17.5% → bad
            groundWire: { 
                status: 'bad', 
                description: '198 г/м (норма 240 г/м) - занижено на 17.5%',
                weightPerMeter: 198,
                norm: 240,
                deviation: 17.5
            },
            // Комплект узла заземления: жир 10,9г + ПОС 100,3г + Припой А 30,9г (мало) → warning
            groundingKit: { 
                status: 'warning', 
                description: 'Неполный набор: жир 10,9г + ПОС 100,3г + Припой А 30,9г (в 2 раза меньше ЭРГ)',
                completeness: 'partial'
            },
            // Соединители: из трубы с запрессованной перегородкой → bad
            connectors: { 
                status: 'bad', 
                description: 'Из трубы с запрессованной перегородкой, низкое качество',
                included: true,
                quality: 'low'
            },
            // Термоусаживаемые материалы: без маркировки, без клея → bad
            heatShrink: { 
                status: 'bad', 
                description: 'Трубка без маркировки, без клея (критическое нарушение)'
            },
            // Герметики: только черный, без системы → bad
            sealants: { 
                status: 'bad', 
                description: 'Только чёрный герметик, без системы'
            },
            // Упаковка: простой короб, легко рвется → bad
            packaging: { 
                status: 'bad', 
                description: 'Гофрокороб простой 4-хклапанный, легко рвётся'
            },
            // Документация: инструкция на 4 страницах → good
            documentation: { 
                status: 'good', 
                description: 'Инструкция на 4 страницах, ссылка на устаревший ГОСТ'
            }
        },
        
        coefficients: {
            glueTechnology: 'none',             // K₁ = 0.5 (отсутствие клея)
            sealantSystem: 'only-black',        // K₂ = 0.6
            materialQuality: 'critical'         // K₃ = 0.5
        },
        
        scores: {
            groundWire: 3,
            groundingKit: 4,
            connectors: 2,
            heatShrink: 1,
            sealants: 2,
            packaging: 3,
            documentation: 6
        },
        
        criticalProblems: [
            'Отсутствие клея на внешнем кожухе (нарушение герметичности)',
            'Герметик в виде пластин вместо ленты',
            'Низкое качество соединителей',
            'Загрязненные компоненты',
            'Отсутствие маркировки на термоусадке'
        ],
        
        pros: [
            'Низкая цена',
            'Доступность на рынке'
        ],
        
        cons: [
            'Отсутствие клея на кожухе (критично для герметичности)',
            'Герметик в виде пластин (неудобно монтировать)',
            'Низкое качество всех компонентов',
            'Значительное отклонение по весу провода'
        ],
        
        educational: {
            glueTechnology: {
                title: 'Отсутствие клеевого слоя',
                description: 'КРИТИЧЕСКОЕ НАРУШЕНИЕ. Внешний кожух не имеет клеевого слоя, что делает невозможным обеспечение герметичности муфты. Не соответствует требованиям для подземной прокладки.',
                image: 'diagrams/sealing-technology.png'
            },
            sealantSystem: {
                title: 'Примитивная система герметиков',
                description: 'Только черный герметик в виде пластин вместо ленты. Отсутствует система герметизации, нет цветовой дифференциации.',
                image: 'img/components/sealant.png'
            },
            materialQuality: {
                title: 'Критически низкое качество',
                description: 'Все компоненты имеют низкое качество: провод заниженного сечения, соединители из трубы, загрязненные материалы.',
                image: 'img/components/ground-wire.png'
            }
        },
        
        recommendation: {
            level: 'avoid',
            objects: 'Не рекомендуется для использования',
            reason: 'Критические нарушения герметичности и безопасности'
        }
    }
];

// Функции для работы с коэффициентами
function getGlueCoefficient(technology) {
    return GLUE_COEFFICIENTS[technology.toUpperCase()] || 1.0;
}

function getSealantCoefficient(system) {
    return SEALANT_COEFFICIENTS[system.toUpperCase().replace('-', '_')] || 1.0;
}

function getQualityCoefficient(quality) {
    return QUALITY_COEFFICIENTS[quality.toUpperCase()] || 1.0;
}

// Функция расчета итогового рейтинга с коэффициентами
function calculateTotalRating(manufacturer) {
    const scores = manufacturer.scores;
    const coeffs = manufacturer.coefficients;
    
    // Взвешенная сумма
    const weightedSum = 
        scores.groundWire * WEIGHTS.GROUND_WIRE +
        scores.groundingKit * WEIGHTS.GROUNDING_KIT +
        scores.connectors * WEIGHTS.CONNECTORS +
        scores.heatShrink * WEIGHTS.HEAT_SHRINK +
        scores.sealants * WEIGHTS.SEALANTS +
        scores.packaging * WEIGHTS.PACKAGING +
        scores.documentation * WEIGHTS.DOCUMENTATION;
    
    // Применение коэффициентов
    const k1 = getGlueCoefficient(coeffs.glueTechnology);
    const k2 = getSealantCoefficient(coeffs.sealantSystem);
    const k3 = getQualityCoefficient(coeffs.materialQuality);
    
    // Средний коэффициент
    const avgCoefficient = (k1 + k2 + k3) / 3;
    
    // Итоговый рейтинг (0-10)
    return Math.min(10, weightedSum * avgCoefficient);
}

// Расчет рейтингов для всех производителей
manufacturers.forEach(m => {
    m.calculatedRating = calculateTotalRating(m);
    m.ratingBreakdown = {
        baseScore: calculateTotalRating(m) / ((getGlueCoefficient(m.coefficients.glueTechnology) + 
                 getSealantCoefficient(m.coefficients.sealantSystem) + 
                 getQualityCoefficient(m.coefficients.materialQuality)) / 3),
        glueCoefficient: getGlueCoefficient(m.coefficients.glueTechnology),
        sealantCoefficient: getSealantCoefficient(m.coefficients.sealantSystem),
        qualityCoefficient: getQualityCoefficient(m.coefficients.materialQuality)
    };
});

// Сортировка по рейтингу
manufacturers.sort((a, b) => b.calculatedRating - a.calculatedRating);

// Экспорт данных
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        manufacturers,
        WEIGHTS,
        GLUE_COEFFICIENTS,
        SEALANT_COEFFICIENTS,
        QUALITY_COEFFICIENTS,
        calculateTotalRating
    };
}