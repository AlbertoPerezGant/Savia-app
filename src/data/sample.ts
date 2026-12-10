// Sample data shown in the PoC. Every figure here comes from the design mockups
// and is labelled "datos de ejemplo" in the UI where the design does so.

export const CAMPAIGN = 'Campaña 2026/27';

export type Parcel = {
  id: string;
  name: string;
  area: string;
  trees: number;
  variety?: string;
  irrigation?: string;
};

export type Farm = {
  id: string;
  name: string;
  area: string;
  trees: number;
  parcels: Parcel[];
};

export const farms: Farm[] = [
  {
    id: 'el-collado',
    name: 'El Collado',
    area: '4,2 ha',
    trees: 530,
    parcels: [
      { id: 'norte', name: 'Parcela Norte', area: '2,4 ha', trees: 310, variety: 'Picual', irrigation: 'Secano' },
      { id: 'pozo', name: 'Parcela del Pozo', area: '1,8 ha', trees: 220, variety: 'Arbequina', irrigation: 'Riego' },
    ],
  },
  {
    id: 'la-solana',
    name: 'La Solana',
    area: '3,1 ha',
    trees: 400,
    parcels: [{ id: 'era-alta', name: 'Era Alta', area: '3,1 ha', trees: 400 }],
  },
];

export const findFarm = (id: string | undefined) => farms.find((f) => f.id === id);

export const parcelLabel = (n: number) => `${n} ${n === 1 ? 'parcela' : 'parcelas'}`;

export type TreeStatus = 'productive' | 'young' | 'sick';

export const treeStatusLabel: Record<TreeStatus, string> = {
  productive: 'Productivo',
  young: 'Joven',
  sick: 'Enfermo',
};

export type TreeEvent = {
  title: string;
  date: string;
  detail: string;
  kind: 'harvest' | 'treatment' | 'pruning' | 'incident';
};

export type Tree = {
  id: string;
  farmId: string;
  parcelId: string;
  number: number;
  row: number;
  status: TreeStatus;
  planted?: string;
  trunk?: string;
  code?: string;
  history?: TreeEvent[];
};

export const trees: Tree[] = [
  {
    id: 'pn-12',
    farmId: 'el-collado',
    parcelId: 'norte',
    number: 12,
    row: 3,
    status: 'productive',
    planted: '1998',
    trunk: '62 cm',
    code: 'PN-F3-12',
    history: [
      { title: 'Recolección', date: '12/11/2026', detail: '22 kg · árbol testigo', kind: 'harvest' },
      { title: 'Tratamiento cobre', date: '20/09/2026', detail: 'Heredado de la parcela', kind: 'treatment' },
      { title: 'Poda de mantenimiento', date: '15/02/2026', detail: 'Heredado de la fila 3', kind: 'pruning' },
      { title: 'Incidencia: repilo leve', date: '03/03/2025', detail: 'Individual · con 2 fotos', kind: 'incident' },
    ],
  },
  { id: 'pn-13', farmId: 'el-collado', parcelId: 'norte', number: 13, row: 3, status: 'productive' },
  { id: 'pn-14', farmId: 'el-collado', parcelId: 'norte', number: 14, row: 3, status: 'sick' },
  { id: 'pp-3', farmId: 'el-collado', parcelId: 'pozo', number: 3, row: 1, status: 'young' },
  { id: 'pp-4', farmId: 'el-collado', parcelId: 'pozo', number: 4, row: 1, status: 'productive' },
];

export const treeSummary: Record<string, string> = {
  'el-collado': '530 olivos · 480 productivos · 30 jóvenes · 20 enfermos (datos de ejemplo)',
};

export type WorkType = 'Poda' | 'Abonado' | 'Tratamiento' | 'Riego' | 'Recolección';

export const workTypes: WorkType[] = ['Poda', 'Abonado', 'Tratamiento', 'Riego', 'Recolección'];

export type Work = {
  title: string;
  type: WorkType;
  date: string;
  farmId: string;
  scope: string;
  cost: string;
};

export const works: Work[] = [
  { title: 'Poda', type: 'Poda', date: '07/12/2026', farmId: 'el-collado', scope: 'Parcela Norte, filas 1 a 8', cost: '180 €' },
  { title: 'Abonado', type: 'Abonado', date: '29/11/2026', farmId: 'el-collado', scope: 'Parcela del Pozo, toda', cost: '72 €' },
  { title: 'Tratamiento cobre', type: 'Tratamiento', date: '20/09/2026', farmId: 'el-collado', scope: 'Parcela Norte, toda', cost: '95 €' },
  { title: 'Poda de mantenimiento', type: 'Poda', date: '15/02/2026', farmId: 'el-collado', scope: 'Parcela Norte, fila 3', cost: '60 €' },
];

export const recentWorks = [
  { title: 'Poda', date: '07/12/2026', where: 'El Collado · Parcela Norte, filas 1 a 8' },
  { title: 'Abonado', date: '29/11/2026', where: 'El Collado · Parcela del Pozo' },
];

export const workReports = {
  period: 'Semana del 1 al 7 de diciembre · ejemplo',
  entries: [
    { worker: 'Jornalero A', hours: '8 h · 96 €', detail: 'Poda · El Collado · Parcela Norte, filas 1 a 8' },
    { worker: 'Jornalero A', hours: '6 h · 72 €', detail: 'Abonado · El Collado · Parcela del Pozo' },
    { worker: 'Jornalero B', hours: '8 h · 96 €', detail: 'Poda · La Solana · Era Alta' },
  ],
  total: '22 h · 264 €',
};

export type Supply = { name: string; stock: string; detail: string; level: number; low?: boolean };

export const supplies: Supply[] = [
  { name: 'Cobre oxicloruro', stock: '12 kg', detail: 'Mínimo 10 kg · caduca 03/2028', level: 60 },
  { name: 'Abono NPK 15-15-15', stock: '400 kg', detail: 'Mínimo 200 kg', level: 80 },
  { name: 'Gasoil agrícola', stock: '80 L', detail: 'Mínimo 100 L', level: 30, low: true },
];

/** Series colours used for the three parcels across charts. */
export const seriesColors = ['var(--olive-600)', 'var(--olive-500)', 'var(--amber-500)'];

export const dashboard = {
  olives: '18.400 kg',
  oil: '3.600 L',
  production: [
    { label: 'Parcela Norte · El Collado', farmId: 'el-collado', value: '7.200 kg', pct: 78 },
    { label: 'Parcela del Pozo · El Collado', farmId: 'el-collado', value: '4.600 kg', pct: 50 },
    { label: 'Era Alta · La Solana', farmId: 'la-solana', value: '6.600 kg', pct: 72 },
  ],
  expenses: '4.200 €',
  income: '9.800 €',
  margin: '5.600 €',
};

export const profitability = {
  average: '767 €/ha',
  averageDetail: 'Margen 5.600 € sobre 7,3 ha',
  parcels: [
    { farm: 'El Collado', parcel: 'Parcela Norte', perHa: '973 €/ha', pct: 100, detail: 'Ingresos 3.835 € · Gastos 1.500 € · Coste 0,21 €/kg' },
    { farm: 'El Collado', parcel: 'Parcela del Pozo', perHa: '694 €/ha', pct: 71, detail: 'Ingresos 2.450 € · Gastos 1.200 € · Coste 0,26 €/kg' },
    { farm: 'La Solana', parcel: 'Era Alta', perHa: '650 €/ha', pct: 67, detail: 'Ingresos 3.515 € · Gastos 1.500 € · Coste 0,23 €/kg' },
  ],
};

export const familyShare = {
  total: '5.600 €',
  members: [
    { name: 'Alberto', share: '40 % · 2.240 €', pct: 40 },
    { name: 'Familiar B', share: '35 % · 1.960 €', pct: 35 },
    { name: 'Familiar C', share: '25 % · 1.400 €', pct: 25 },
  ],
};

export const documents = [
  { name: 'Seguro agrario 2026', expiry: 'Vence 31/01/2027', expiringSoon: true, detail: 'Todas las fincas · PDF' },
  { name: 'Arrendamiento Era Alta', expiry: 'Vence 30/06/2028', detail: 'La Solana · PDF' },
  { name: 'Escritura Parcela Norte', expiry: 'Sin vencimiento', detail: 'El Collado · Parcela Norte · foto' },
];

export const treeBadgeTone: Record<TreeStatus, 'ok' | 'young' | 'sick'> = {
  productive: 'ok',
  young: 'young',
  sick: 'sick',
};
