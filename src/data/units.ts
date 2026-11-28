export type PrecisionMode = 'auto' | 'fixed2' | 'fixed4' | 'fixed6' | 'scientific';

export interface UnitDef {
  id: string;
  name: string;
  symbol: string;
  system: 'SI / 미터법' | '야드파운드법' | '한국 전통 단위' | '관용 / 국제' | '이진 표기';
  /** Multiplier to convert 1 unit into category base unit (for linear categories) */
  factor?: number;
  /** Custom conversion to category base unit (for affine categories like temperature) */
  toBase?: (val: number) => number;
  /** Custom conversion from category base unit (for affine categories like temperature) */
  fromBase?: (baseVal: number) => number;
  keywords?: string[];
}

export interface UnitCategory {
  id: string;
  name: string;
  shortDesc: string;
  baseUnitId: string;
  defaultFromId: string;
  defaultToId: string;
  defaultValue: string;
  quickValues: number[];
  units: UnitDef[];
}

export const UNIT_CATEGORIES: UnitCategory[] = [
  {
    id: 'length',
    name: '길이',
    shortDesc: '미터법, 야드파운드법 및 전통 척관법 단위 변환',
    baseUnitId: 'm',
    defaultFromId: 'm',
    defaultToId: 'ft',
    defaultValue: '10',
    quickValues: [1, 10, 100, 1000],
    units: [
      { id: 'um', name: '마이크로미터', symbol: 'µm', system: 'SI / 미터법', factor: 1e-6, keywords: ['마이크론', 'micrometer'] },
      { id: 'mm', name: '밀리미터', symbol: 'mm', system: 'SI / 미터법', factor: 0.001, keywords: ['미리', 'millimeter'] },
      { id: 'cm', name: '센티미터', symbol: 'cm', system: 'SI / 미터법', factor: 0.01, keywords: ['센치', 'centimeter'] },
      { id: 'm', name: '미터', symbol: 'm', system: 'SI / 미터법', factor: 1, keywords: ['meter'] },
      { id: 'km', name: '킬로미터', symbol: 'km', system: 'SI / 미터법', factor: 1000, keywords: ['키로', 'kilometer'] },
      { id: 'in', name: '인치', symbol: 'in', system: '야드파운드법', factor: 0.0254, keywords: ['inch'] },
      { id: 'ft', name: '피트', symbol: 'ft', system: '야드파운드법', factor: 0.3048, keywords: ['feet', 'foot'] },
      { id: 'yd', name: '야드', symbol: 'yd', system: '야드파운드법', factor: 0.9144, keywords: ['yard'] },
      { id: 'mi', name: '마일', symbol: 'mi', system: '야드파운드법', factor: 1609.344, keywords: ['mile'] },
      { id: 'nmi', name: '해리', symbol: 'nmi', system: '관용 / 국제', factor: 1852, keywords: ['노티컬마일', 'nautical'] },
      { id: 'ja', name: '자 (척)', symbol: '자', system: '한국 전통 단위', factor: 10 / 33, keywords: ['척', '전통'] },
    ],
  },
  {
    id: 'area',
    name: '넓이',
    shortDesc: '제곱미터, 평형, 헥타르 및 에이커 면적 환산',
    baseUnitId: 'm2',
    defaultFromId: 'pyeong',
    defaultToId: 'm2',
    defaultValue: '32',
    quickValues: [10, 24, 32, 59],
    units: [
      { id: 'mm2', name: '제곱밀리미터', symbol: 'mm²', system: 'SI / 미터법', factor: 1e-6, keywords: ['평방밀리'] },
      { id: 'cm2', name: '제곱센티미터', symbol: 'cm²', system: 'SI / 미터법', factor: 1e-4, keywords: ['평방센티'] },
      { id: 'm2', name: '제곱미터', symbol: 'm²', system: 'SI / 미터법', factor: 1, keywords: ['헤베', '평방미터', 'sqm'] },
      { id: 'pyeong', name: '평', symbol: '평', system: '한국 전통 단위', factor: 400 / 121, keywords: ['아파트', '분양', '전용', 'pyeong'] },
      { id: 'a', name: '아르', symbol: 'a', system: 'SI / 미터법', factor: 100, keywords: ['are'] },
      { id: 'ha', name: '헥타르', symbol: 'ha', system: 'SI / 미터법', factor: 10000, keywords: ['hectare'] },
      { id: 'km2', name: '제곱킬로미터', symbol: 'km²', system: 'SI / 미터법', factor: 1e6, keywords: ['평방킬로'] },
      { id: 'ft2', name: '제곱피트', symbol: 'ft²', system: '야드파운드법', factor: 0.09290304, keywords: ['sqft'] },
      { id: 'yd2', name: '제곱야드', symbol: 'yd²', system: '야드파운드법', factor: 0.83612736, keywords: ['sqyd'] },
      { id: 'ac', name: '에이커', symbol: 'ac', system: '야드파운드법', factor: 4046.8564224, keywords: ['acre'] },
    ],
  },
  {
    id: 'mass',
    name: '무게',
    shortDesc: '그램, 킬로그램, 파운드 및 돈·근·관 질량 환산',
    baseUnitId: 'kg',
    defaultFromId: 'kg',
    defaultToId: 'lb',
    defaultValue: '1',
    quickValues: [1, 5, 10, 50],
    units: [
      { id: 'mg', name: '밀리그램', symbol: 'mg', system: 'SI / 미터법', factor: 1e-6, keywords: ['milligram'] },
      { id: 'g', name: '그램', symbol: 'g', system: 'SI / 미터법', factor: 0.001, keywords: ['gram'] },
      { id: 'kg', name: '킬로그램', symbol: 'kg', system: 'SI / 미터법', factor: 1, keywords: ['키로', 'kilogram'] },
      { id: 't', name: '톤', symbol: 't', system: 'SI / 미터법', factor: 1000, keywords: ['ton', '메트릭톤'] },
      { id: 'oz', name: '온스', symbol: 'oz', system: '야드파운드법', factor: 0.028349523125, keywords: ['ounce'] },
      { id: 'lb', name: '파운드', symbol: 'lb', system: '야드파운드법', factor: 0.45359237, keywords: ['pound', 'lbs'] },
      { id: 'don', name: '돈 (귀금속)', symbol: '돈', system: '한국 전통 단위', factor: 0.00375, keywords: ['금', '반지'] },
      { id: 'nyang', name: '냥', symbol: '냥', system: '한국 전통 단위', factor: 0.0375, keywords: ['한약'] },
      { id: 'geun', name: '근 (600g 기준)', symbol: '근', system: '한국 전통 단위', factor: 0.6, keywords: ['고기', '한근'] },
      { id: 'gwan', name: '관', symbol: '관', system: '한국 전통 단위', factor: 3.75, keywords: ['관'] },
    ],
  },
  {
    id: 'temperature',
    name: '온도',
    shortDesc: '섭씨, 화씨, 켈빈 및 란킨 온도 눈금 변환',
    baseUnitId: 'C',
    defaultFromId: 'C',
    defaultToId: 'F',
    defaultValue: '25',
    quickValues: [0, 20, 36.5, 100],
    units: [
      {
        id: 'C',
        name: '섭씨',
        symbol: '°C',
        system: 'SI / 미터법',
        toBase: (v) => v,
        fromBase: (b) => b,
        keywords: ['celsius', '도'],
      },
      {
        id: 'F',
        name: '화씨',
        symbol: '°F',
        system: '야드파운드법',
        toBase: (v) => ((v - 32) * 5) / 9,
        fromBase: (b) => (b * 9) / 5 + 32,
        keywords: ['fahrenheit'],
      },
      {
        id: 'K',
        name: '켈빈',
        symbol: 'K',
        system: 'SI / 미터법',
        toBase: (v) => v - 273.15,
        fromBase: (b) => b + 273.15,
        keywords: ['kelvin', '절대온도'],
      },
      {
        id: 'R',
        name: '란킨',
        symbol: '°R',
        system: '야드파운드법',
        toBase: (v) => ((v - 491.67) * 5) / 9,
        fromBase: (b) => ((b + 273.15) * 9) / 5,
        keywords: ['rankine'],
      },
    ],
  },
  {
    id: 'volume',
    name: '부피',
    shortDesc: '리터, 밀리리터, 갤런, 컵 및 되·말 용량 환산',
    baseUnitId: 'L',
    defaultFromId: 'L',
    defaultToId: 'gal',
    defaultValue: '1',
    quickValues: [1, 10, 100, 500],
    units: [
      { id: 'ml', name: '밀리리터', symbol: 'mL', system: 'SI / 미터법', factor: 0.001, keywords: ['cc', 'milliliter'] },
      { id: 'L', name: '리터', symbol: 'L', system: 'SI / 미터법', factor: 1, keywords: ['liter'] },
      { id: 'm3', name: '세제곱미터', symbol: 'm³', system: 'SI / 미터법', factor: 1000, keywords: ['루베', '입방미터'] },
      { id: 'tsp', name: '티스푼 (US)', symbol: 'tsp', system: '야드파운드법', factor: 0.00492892159375, keywords: ['요리', '작은술'] },
      { id: 'tbsp', name: '테이블스푼 (US)', symbol: 'tbsp', system: '야드파운드법', factor: 0.01478676478125, keywords: ['큰술', '요리'] },
      { id: 'floz', name: '액량 온스 (US)', symbol: 'fl oz', system: '야드파운드법', factor: 0.0295735295625, keywords: ['온스', '음료'] },
      { id: 'cup', name: '컵 (US)', symbol: 'cup', system: '야드파운드법', factor: 0.2365882365, keywords: ['베이킹'] },
      { id: 'pt', name: '파인트 (US)', symbol: 'pt', system: '야드파운드법', factor: 0.473176473, keywords: ['pint'] },
      { id: 'qt', name: '쿼트 (US)', symbol: 'qt', system: '야드파운드법', factor: 0.946352946, keywords: ['quart'] },
      { id: 'gal', name: '갤런 (US)', symbol: 'gal', system: '야드파운드법', factor: 3.785411784, keywords: ['gallon'] },
      { id: 'doe', name: '되', symbol: '되', system: '한국 전통 단위', factor: 1.803906837, keywords: ['곡물'] },
      { id: 'mal', name: '말', symbol: '말', system: '한국 전통 단위', factor: 18.03906837, keywords: ['곡물'] },
    ],
  },
  {
    id: 'data',
    name: '데이터',
    shortDesc: 'SI 십진 저장용량(MB·GB)과 IEC 이진 용량(MiB·GiB) 변환',
    baseUnitId: 'B',
    defaultFromId: 'GB',
    defaultToId: 'GiB',
    defaultValue: '512',
    quickValues: [1, 128, 512, 1024],
    units: [
      { id: 'bit', name: '비트', symbol: 'bit', system: '관용 / 국제', factor: 0.125, keywords: ['bps'] },
      { id: 'B', name: '바이트', symbol: 'B', system: 'SI / 미터법', factor: 1, keywords: ['byte'] },
      { id: 'KB', name: '킬로바이트', symbol: 'KB', system: 'SI / 미터법', factor: 1e3, keywords: ['kilobyte'] },
      { id: 'MB', name: '메가바이트', symbol: 'MB', system: 'SI / 미터법', factor: 1e6, keywords: ['megabyte'] },
      { id: 'GB', name: '기가바이트', symbol: 'GB', system: 'SI / 미터법', factor: 1e9, keywords: ['gigabyte'] },
      { id: 'TB', name: '테라바이트', symbol: 'TB', system: 'SI / 미터법', factor: 1e12, keywords: ['terabyte'] },
      { id: 'PB', name: '페타바이트', symbol: 'PB', system: 'SI / 미터법', factor: 1e15, keywords: ['petabyte'] },
      { id: 'KiB', name: '키비바이트', symbol: 'KiB', system: '이진 표기', factor: 1024, keywords: ['이진', '1024'] },
      { id: 'MiB', name: '메비바이트', symbol: 'MiB', system: '이진 표기', factor: 1048576, keywords: ['이진'] },
      { id: 'GiB', name: '기비바이트', symbol: 'GiB', system: '이진 표기', factor: 1073741824, keywords: ['이진', '윈도우'] },
      { id: 'TiB', name: '테비바이트', symbol: 'TiB', system: '이진 표기', factor: 1099511627776, keywords: ['이진'] },
    ],
  },
  {
    id: 'speed',
    name: '속도',
    shortDesc: '시속, 초속, 마일, 노트 및 음속 마하 변환',
    baseUnitId: 'mps',
    defaultFromId: 'kmh',
    defaultToId: 'mph',
    defaultValue: '100',
    quickValues: [10, 60, 100, 300],
    units: [
      { id: 'mps', name: '미터 매 초', symbol: 'm/s', system: 'SI / 미터법', factor: 1, keywords: ['초속'] },
      { id: 'kmh', name: '킬로미터 매 시', symbol: 'km/h', system: 'SI / 미터법', factor: 1 / 3.6, keywords: ['시속', 'kph'] },
      { id: 'mph', name: '마일 매 시', symbol: 'mph', system: '야드파운드법', factor: 0.44704, keywords: ['마일'] },
      { id: 'knot', name: '노트', symbol: 'kn', system: '관용 / 국제', factor: 1852 / 3600, keywords: ['항해', '항공'] },
      { id: 'mach', name: '마하 (해면 표준음속)', symbol: 'Mach', system: '관용 / 국제', factor: 340.29, keywords: ['음속'] },
    ],
  },
  {
    id: 'time',
    name: '시간',
    shortDesc: '밀리초부터 초, 분, 시간, 일, 주, 연 단위 변환',
    baseUnitId: 's',
    defaultFromId: 'h',
    defaultToId: 'min',
    defaultValue: '24',
    quickValues: [1, 24, 60, 365],
    units: [
      { id: 'ms', name: '밀리초', symbol: 'ms', system: 'SI / 미터법', factor: 0.001, keywords: ['밀리세컨드'] },
      { id: 's', name: '초', symbol: 's', system: 'SI / 미터법', factor: 1, keywords: ['second', 'sec'] },
      { id: 'min', name: '분', symbol: 'min', system: '관용 / 국제', factor: 60, keywords: ['minute'] },
      { id: 'h', name: '시간', symbol: 'h', system: '관용 / 국제', factor: 3600, keywords: ['hour', 'hr'] },
      { id: 'd', name: '일', symbol: 'd', system: '관용 / 국제', factor: 86400, keywords: ['day'] },
      { id: 'wk', name: '주', symbol: 'wk', system: '관용 / 국제', factor: 604800, keywords: ['week'] },
      { id: 'mo', name: '개월 (평균)', symbol: 'mo', system: '관용 / 국제', factor: 2629746, keywords: ['month', '달'] },
      { id: 'yr', name: '년 (그레고리력)', symbol: 'yr', system: '관용 / 국제', factor: 31556952, keywords: ['year', '연'] },
    ],
  },
  {
    id: 'pressure',
    name: '압력',
    shortDesc: '파스칼, 헥토파스칼, 기압, 바 및 타이어 공기압 PSI 변환',
    baseUnitId: 'Pa',
    defaultFromId: 'psi',
    defaultToId: 'kPa',
    defaultValue: '35',
    quickValues: [1, 32, 100, 1013],
    units: [
      { id: 'Pa', name: '파스칼', symbol: 'Pa', system: 'SI / 미터법', factor: 1, keywords: ['pascal'] },
      { id: 'hPa', name: '헥토파스칼', symbol: 'hPa', system: 'SI / 미터법', factor: 100, keywords: ['기상', '태풍'] },
      { id: 'kPa', name: '킬로파스칼', symbol: 'kPa', system: 'SI / 미터법', factor: 1000, keywords: ['타이어'] },
      { id: 'MPa', name: '메가파스칼', symbol: 'MPa', system: 'SI / 미터법', factor: 1e6, keywords: ['강도'] },
      { id: 'bar', name: '바', symbol: 'bar', system: '관용 / 국제', factor: 1e5, keywords: ['방수'] },
      { id: 'atm', name: '표준 기압', symbol: 'atm', system: '관용 / 국제', factor: 101325, keywords: ['기압'] },
      { id: 'psi', name: '프사이', symbol: 'psi', system: '야드파운드법', factor: 6894.757293168361, keywords: ['타이어', '공기압'] },
      { id: 'mmHg', name: '수은주 밀리미터', symbol: 'mmHg', system: '관용 / 국제', factor: 133.322387415, keywords: ['혈압', 'torr'] },
    ],
  },
  {
    id: 'energy',
    name: '에너지',
    shortDesc: '줄, 칼로리, 킬로칼로리 및 전력량(kWh) 환산',
    baseUnitId: 'J',
    defaultFromId: 'kcal',
    defaultToId: 'kJ',
    defaultValue: '500',
    quickValues: [1, 100, 500, 2000],
    units: [
      { id: 'J', name: '줄', symbol: 'J', system: 'SI / 미터법', factor: 1, keywords: ['joule'] },
      { id: 'kJ', name: '킬로줄', symbol: 'kJ', system: 'SI / 미터법', factor: 1000, keywords: ['kilojoule'] },
      { id: 'cal', name: '칼로리', symbol: 'cal', system: '관용 / 국제', factor: 4.184, keywords: ['열량'] },
      { id: 'kcal', name: '킬로칼로리', symbol: 'kcal', system: '관용 / 국제', factor: 4184, keywords: ['식품', '다이어트'] },
      { id: 'Wh', name: '와트시', symbol: 'Wh', system: 'SI / 미터법', factor: 3600, keywords: ['배터리'] },
      { id: 'kWh', name: '킬로와트시', symbol: 'kWh', system: 'SI / 미터법', factor: 3600000, keywords: ['전기요금', '전력량'] },
      { id: 'BTU', name: '영국 열량 단위', symbol: 'BTU', system: '야드파운드법', factor: 1055.05585262, keywords: ['냉난방'] },
    ],
  },
  {
    id: 'power',
    name: '전력 · 출력',
    shortDesc: '와트, 킬로와트 및 영미·미터 마력(hp, PS) 변환',
    baseUnitId: 'W',
    defaultFromId: 'kW',
    defaultToId: 'PS',
    defaultValue: '150',
    quickValues: [1, 10, 100, 300],
    units: [
      { id: 'W', name: '와트', symbol: 'W', system: 'SI / 미터법', factor: 1, keywords: ['watt'] },
      { id: 'kW', name: '킬로와트', symbol: 'kW', system: 'SI / 미터법', factor: 1000, keywords: ['전기차', '출력'] },
      { id: 'MW', name: '메가와트', symbol: 'MW', system: 'SI / 미터법', factor: 1e6, keywords: ['발전'] },
      { id: 'PS', name: '미터 마력 (PS)', symbol: 'PS', system: 'SI / 미터법', factor: 735.49875, keywords: ['자동차', '마력'] },
      { id: 'hp', name: '영국 마력 (hp)', symbol: 'hp', system: '야드파운드법', factor: 745.6998715822702, keywords: ['horsepower'] },
    ],
  },
  {
    id: 'angle',
    name: '각도',
    shortDesc: '도(°), 라디안(rad), 그래드 및 분각·초각 변환',
    baseUnitId: 'deg',
    defaultFromId: 'deg',
    defaultToId: 'rad',
    defaultValue: '180',
    quickValues: [45, 90, 180, 360],
    units: [
      { id: 'deg', name: '도', symbol: '°', system: '관용 / 국제', factor: 1, keywords: ['degree', '각'] },
      { id: 'rad', name: '라디안', symbol: 'rad', system: 'SI / 미터법', factor: 180 / Math.PI, keywords: ['radian', '호도법'] },
      { id: 'grad', name: '그래드', symbol: 'grad', system: '관용 / 국제', factor: 0.9, keywords: ['gon'] },
      { id: 'arcmin', name: '분각', symbol: '′', system: '관용 / 국제', factor: 1 / 60, keywords: ['arcminute'] },
      { id: 'arcsec', name: '초각', symbol: '″', system: '관용 / 국제', factor: 1 / 3600, keywords: ['arcsecond'] },
    ],
  },
];

export function convertUnitValue(
  value: number,
  fromUnit: UnitDef,
  toUnit: UnitDef
): number {
  if (!Number.isFinite(value)) return NaN;
  if (fromUnit.id === toUnit.id) return value;

  // Affine conversion (e.g. temperature)
  if (fromUnit.toBase && toUnit.fromBase) {
    const base = fromUnit.toBase(value);
    return toUnit.fromBase(base);
  }

  // Linear factor conversion
  if (fromUnit.factor !== undefined && toUnit.factor !== undefined) {
    const base = value * fromUnit.factor;
    return base / toUnit.factor;
  }

  return NaN;
}

/**
 * Eliminates IEEE-754 floating-point noise like 0.30000000000000004
 */
export function cleanFloat(value: number): number {
  if (!Number.isFinite(value) || value === 0) return 0;
  const cleaned = Number(value.toPrecision(12));
  return Object.is(cleaned, -0) ? 0 : cleaned;
}

export function formatNumberForDisplay(
  value: number,
  precision: PrecisionMode = 'auto'
): string {
  if (!Number.isFinite(value)) return '—';
  const num = cleanFloat(value);
  if (num === 0) return '0';

  if (precision === 'scientific') {
    return num.toExponential(4).replace('e+', 'e');
  }

  if (precision === 'fixed2' || precision === 'fixed4' || precision === 'fixed6') {
    const digits = precision === 'fixed2' ? 2 : precision === 'fixed4' ? 4 : 6;
    if (Math.abs(num) >= 1e14) {
      return num.toExponential(digits).replace('e+', 'e');
    }
    return num.toLocaleString('ko-KR', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  }

  // Auto mode
  const abs = Math.abs(num);
  if (abs >= 1e12 || (abs > 0 && abs < 1e-6)) {
    return num.toExponential(6).replace(/\.?0+e/, 'e').replace('e+', 'e');
  }

  const maxFrac = abs >= 1000 ? 4 : abs >= 1 ? 6 : 8;
  return num.toLocaleString('ko-KR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxFrac,
  });
}

export function formatRawInput(value: number): string {
  if (!Number.isFinite(value)) return '';
  const num = cleanFloat(value);
  if (num === 0) return '0';
  if (Math.abs(num) >= 1e14 || (Math.abs(num) > 0 && Math.abs(num) < 1e-8)) {
    return String(num);
  }
  // Avoid scientific notation for reasonable numbers
  return String(Number(num.toPrecision(10)));
}

export function getFormulaDescription(
  category: UnitCategory,
  fromUnit: UnitDef,
  toUnit: UnitDef
): { primary: string; secondary?: string } {
  if (fromUnit.id === toUnit.id) {
    return {
      primary: `1 ${fromUnit.symbol} = 1 ${toUnit.symbol}`,
      secondary: '동일 단위 간 1:1 대응',
    };
  }

  if (category.id === 'temperature') {
    const key = `${fromUnit.id}->${toUnit.id}`;
    const map: Record<string, string> = {
      'C->F': '(°C × 9 / 5) + 32 = °F',
      'F->C': '(°F − 32) × 5 / 9 = °C',
      'C->K': '°C + 273.15 = K',
      'K->C': 'K − 273.15 = °C',
      'F->K': '(°F − 32) × 5 / 9 + 273.15 = K',
      'K->F': '(K − 273.15) × 9 / 5 + 32 = °F',
      'C->R': '(°C + 273.15) × 9 / 5 = °R',
      'R->C': '(°R − 491.67) × 5 / 9 = °C',
      'F->R': '°F + 459.67 = °R',
      'R->F': '°R − 459.67 = °F',
      'K->R': 'K × 9 / 5 = °R',
      'R->K': '°R × 5 / 9 = K',
    };
    return {
      primary: map[key] || `${fromUnit.name} → ${toUnit.name} 눈금 보정`,
      secondary: '선형 오프셋 변환 공식',
    };
  }

  const ratio = convertUnitValue(1, fromUnit, toUnit);
  const inverse = convertUnitValue(1, toUnit, fromUnit);

  return {
    primary: `1 ${fromUnit.symbol} = ${formatNumberForDisplay(ratio, 'auto')} ${toUnit.symbol}`,
    secondary: `1 ${toUnit.symbol} = ${formatNumberForDisplay(inverse, 'auto')} ${fromUnit.symbol}`,
  };
}
