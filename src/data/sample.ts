// Sample data shown in the prototype. Every figure comes from the design mockups;
// the UI labels it "datos de ejemplo" where the design does. Screens never import
// this file: they read it through the repositories (src/data/repositories).

import type {
  Campaign,
  CampaignHarvest,
  Farm,
  FarmDocument,
  Share,
  Supply,
  Tree,
  Work,
  WorkWeek,
} from '../domain/types';

const COLLADO = '81f47867-36c2-4805-a90c-f9f04ed57be4';
const SOLANA = 'c31e427b-71ec-4e2e-94cd-d9d2918c1404';
const NORTE = 'af15e72f-6542-4ae2-b883-688361f9db00';
const POZO = 'fd93da70-4b18-47dd-8e2e-ac4c874db786';
const ERA_ALTA = '07c33b89-5c50-46c5-9e15-10f9adcadda6';
const CAMPAIGN = '20fe9e9b-f57c-4c62-80c7-499112a330cb';

export type SampleData = {
  campaign: Campaign;
  farms: Farm[];
  trees: Tree[];
  works: Work[];
  workWeek: WorkWeek;
  supplies: Supply[];
  harvest: CampaignHarvest;
  shares: Share[];
  documents: FarmDocument[];
};

export const sampleData: SampleData = {
  campaign: { id: CAMPAIGN, startYear: 2026 },

  farms: [
    {
      id: COLLADO,
      name: 'El Collado',
      parcels: [
        {
          id: NORTE,
          farmId: COLLADO,
          name: 'Parcela Norte',
          areaM2: 24_000,
          treeCount: 310,
          variety: 'Picual',
          irrigation: 'dry',
        },
        {
          id: POZO,
          farmId: COLLADO,
          name: 'Parcela del Pozo',
          areaM2: 18_000,
          treeCount: 220,
          variety: 'Arbequina',
          irrigation: 'irrigated',
        },
      ],
      treeStatusCounts: { productive: 480, young: 30, sick: 20 },
    },
    {
      id: SOLANA,
      name: 'La Solana',
      parcels: [{ id: ERA_ALTA, farmId: SOLANA, name: 'Era Alta', areaM2: 31_000, treeCount: 400 }],
    },
  ],

  trees: [
    {
      id: 'db4f1f4f-dd9b-40a9-a2de-cbd4c40a2344',
      farmId: COLLADO,
      parcelId: NORTE,
      number: 12,
      row: 3,
      status: 'productive',
      plantedYear: 1998,
      trunkCm: 62,
      code: 'PN-F3-12',
      history: [
        {
          id: '9321cd49-e1d2-41e6-8a1b-13614e7f34c3',
          title: 'Recolección',
          date: '2026-11-12',
          kind: 'harvest',
          kg: 22,
          note: 'árbol testigo',
        },
        {
          id: 'cf1c39ff-4cc1-41f3-9374-47306eff71c9',
          title: 'Tratamiento cobre',
          date: '2026-09-20',
          kind: 'treatment',
          note: 'Heredado de la parcela',
        },
        {
          id: 'bbb97210-83f0-4c42-b217-63693cbacd39',
          title: 'Poda de mantenimiento',
          date: '2026-02-15',
          kind: 'pruning',
          note: 'Heredado de la fila 3',
        },
        {
          id: '84aaef53-5786-41d3-8887-4442c92cd5a1',
          title: 'Incidencia: repilo leve',
          date: '2025-03-03',
          kind: 'incident',
          note: 'Individual · con 2 fotos',
        },
      ],
    },
    {
      id: '1d449589-0ecb-4bc0-939c-f145a989f530',
      farmId: COLLADO,
      parcelId: NORTE,
      number: 13,
      row: 3,
      status: 'productive',
    },
    {
      id: 'e8edd373-0afe-438d-8de5-daafbbb0b55f',
      farmId: COLLADO,
      parcelId: NORTE,
      number: 14,
      row: 3,
      status: 'sick',
    },
    { id: '04f648ce-2775-4fac-8733-8b764137decf', farmId: COLLADO, parcelId: POZO, number: 3, row: 1, status: 'young' },
    {
      id: '9a13666c-f2b0-44a7-aa18-b66ff35ee14d',
      farmId: COLLADO,
      parcelId: POZO,
      number: 4,
      row: 1,
      status: 'productive',
    },
  ],

  works: [
    {
      id: '31af2f42-92c8-447d-a79e-340474f62f33',
      title: 'Poda',
      type: 'pruning',
      date: '2026-12-07',
      scope: { farmId: COLLADO, parcelId: NORTE, rows: { from: 1, to: 8 } },
      costCents: 18_000,
    },
    {
      id: '3932975f-23c6-48f3-bb28-a42c393fd158',
      title: 'Abonado',
      type: 'fertilizing',
      date: '2026-11-29',
      scope: { farmId: COLLADO, parcelId: POZO },
      costCents: 7_200,
    },
    {
      id: 'ed62ea9d-6477-4bff-b773-77ba384ab439',
      title: 'Tratamiento cobre',
      type: 'treatment',
      date: '2026-09-20',
      scope: { farmId: COLLADO, parcelId: NORTE },
      costCents: 9_500,
    },
    {
      id: 'e90c52a7-f4f1-43e7-b4d2-b61f2efe0f8c',
      title: 'Poda de mantenimiento',
      type: 'pruning',
      date: '2026-02-15',
      scope: { farmId: COLLADO, parcelId: NORTE, rows: { from: 3, to: 3 } },
      costCents: 6_000,
    },
  ],

  workWeek: {
    start: '2026-12-01',
    end: '2026-12-07',
    logs: [
      {
        id: '2aea1f62-a6d2-4f04-8e5c-2acc54831d88',
        worker: 'Jornalero A',
        date: '2026-12-07',
        hours: 8,
        amountCents: 9_600,
        workType: 'pruning',
        scope: { farmId: COLLADO, parcelId: NORTE, rows: { from: 1, to: 8 } },
      },
      {
        id: 'cbfac710-72cc-4984-bc35-9e6402388316',
        worker: 'Jornalero A',
        date: '2026-12-03',
        hours: 6,
        amountCents: 7_200,
        workType: 'fertilizing',
        scope: { farmId: COLLADO, parcelId: POZO },
      },
      {
        id: 'a26e37cd-4361-423b-b19f-8550b6c99252',
        worker: 'Jornalero B',
        date: '2026-12-02',
        hours: 8,
        amountCents: 9_600,
        workType: 'pruning',
        scope: { farmId: SOLANA, parcelId: ERA_ALTA },
      },
    ],
  },

  supplies: [
    {
      id: '169aed44-f7f7-430f-8c95-64f34c4c4c35',
      name: 'Cobre oxicloruro',
      unit: 'kg',
      stock: 12,
      minimum: 10,
      capacity: 20,
      expires: '2028-03',
    },
    {
      id: '8363f0e7-abc7-4b0e-8c8b-c207eeced225',
      name: 'Abono NPK 15-15-15',
      unit: 'kg',
      stock: 400,
      minimum: 200,
      capacity: 500,
    },
    {
      id: 'e8e5e09d-a5b7-4592-af36-17311338cf3e',
      name: 'Gasoil agrícola',
      unit: 'L',
      stock: 80,
      minimum: 100,
      capacity: 270,
    },
  ],

  harvest: {
    campaignId: CAMPAIGN,
    oilLitres: 3_600,
    parcels: [
      {
        id: '74cd894f-67fa-4ef4-a302-a90ac7e23419',
        campaignId: CAMPAIGN,
        parcelId: NORTE,
        harvestKg: 7_200,
        incomeCents: 383_500,
        expenseCents: 150_000,
      },
      {
        id: 'b693d066-7513-488b-95cd-32411244792d',
        campaignId: CAMPAIGN,
        parcelId: POZO,
        harvestKg: 4_600,
        incomeCents: 245_000,
        expenseCents: 120_000,
      },
      {
        id: '74263250-3886-4694-96ce-d138efb5422c',
        campaignId: CAMPAIGN,
        parcelId: ERA_ALTA,
        harvestKg: 6_600,
        incomeCents: 351_500,
        expenseCents: 150_000,
      },
    ],
  },

  shares: [
    { id: 'c2fd74da-366e-47ac-a676-580df31dc26b', campaignId: CAMPAIGN, member: 'Alberto', percent: 40 },
    { id: '6c5b562c-afdb-40a5-b2b0-bd9e076c376a', campaignId: CAMPAIGN, member: 'Familiar B', percent: 35 },
    { id: 'd05deb16-f305-40d6-a108-d9f7c883d45a', campaignId: CAMPAIGN, member: 'Familiar C', percent: 25 },
  ],

  documents: [
    {
      id: '4a47db50-acc9-4b57-8ed4-d4b46a6d7d28',
      name: 'Seguro agrario 2026',
      expires: '2027-01-31',
      scope: {},
      file: 'pdf',
    },
    {
      id: 'f4c5d14d-0f90-4dc2-a461-3ea5b066061b',
      name: 'Arrendamiento Era Alta',
      expires: '2028-06-30',
      scope: { farmId: SOLANA },
      file: 'pdf',
    },
    {
      id: '806ecbdf-d29e-495d-b1f3-c475f9972c3a',
      name: 'Escritura Parcela Norte',
      expires: null,
      scope: { farmId: COLLADO, parcelId: NORTE },
      file: 'photo',
    },
  ],
};
