import test from 'node:test';
import assert from 'node:assert/strict';
import { MOCK_NOTICIAS } from '../data/mockNoticias';
import {
  FILTRO_INICIAL,
  computeCategoriaDistribucion,
  computeFuentesStats,
  computeKpis,
  computeSentimientoStats,
  describeActiveFilters,
  filterNoticias,
  getAlertasCriticas,
  hasActiveFilters,
} from './monitorAnalytics';

test('mock dataset has 14 articles with accurate KPI metrics', () => {
  const kpis = computeKpis(MOCK_NOTICIAS);
  assert.equal(kpis.total, 14);
  assert.equal(kpis.mencionesDirectas, 10);
  assert.equal(kpis.hoy, 8);
  assert.equal(kpis.recientes, 12);
  assert.equal(kpis.alertas, 3);
  assert.equal(kpis.fuentesActivas, 6);
});

test('sentiment stats sum strictly to 100% and match counts', () => {
  const stats = computeSentimientoStats(MOCK_NOTICIAS);
  assert.equal(stats.total, 14);
  assert.equal(stats.positivo.count, 7);
  assert.equal(stats.neutral.count, 4);
  assert.equal(stats.negativo.count, 3);
  assert.equal(stats.positivo.pct + stats.neutral.pct + stats.negativo.pct, 100);
  assert.equal(stats.positivo.pct, 50);
  assert.equal(stats.neutral.pct, 29);
  assert.equal(stats.negativo.pct, 21);
});

test('filterNoticias handles quick filters, source, category, and accent-insensitive search', () => {
  const alertsOnly = filterNoticias(MOCK_NOTICIAS, { ...FILTRO_INICIAL, rapido: 'alertas' });
  assert.equal(alertsOnly.length, 3);
  assert.ok(alertsOnly.every((n) => n.es_alerta));

  const todayOnly = filterNoticias(MOCK_NOTICIAS, { ...FILTRO_INICIAL, rapido: 'hoy' });
  assert.equal(todayOnly.length, 8);

  const recentOnly = filterNoticias(MOCK_NOTICIAS, { ...FILTRO_INICIAL, rapido: 'recientes' });
  assert.equal(recentOnly.length, 12);

  const directOnly = filterNoticias(MOCK_NOTICIAS, { ...FILTRO_INICIAL, rapido: 'menciones' });
  assert.equal(directOnly.length, 10);

  // Accent-insensitive search ("licitacion" matches "licitación")
  const searchLicitacion = filterNoticias(MOCK_NOTICIAS, {
    ...FILTRO_INICIAL,
    busqueda: 'licitacion',
  });
  assert.equal(searchLicitacion.length, 2);

  // Combined filter
  const combined = filterNoticias(MOCK_NOTICIAS, {
    ...FILTRO_INICIAL,
    fuente: 'El Heraldo',
    categoria: 'Obra Pública',
  });
  assert.equal(combined.length, 1);
  assert.equal(combined[0].id, 'not-002');
});

test('category and source distributions aggregate all 14 articles', () => {
  const categories = computeCategoriaDistribucion(MOCK_NOTICIAS);
  assert.equal(categories.length, 6);
  assert.equal(
    categories.reduce((sum, item) => sum + item.count, 0),
    14
  );
  assert.equal(categories[0].categoria, 'Obra Pública');
  assert.equal(categories[0].count, 4);

  const sources = computeFuentesStats(MOCK_NOTICIAS);
  assert.equal(sources.length, 6);
  assert.equal(
    sources.reduce((sum, item) => sum + item.count, 0),
    14
  );
});

test('active filter descriptions and critical alerts extraction work accurately', () => {
  assert.equal(hasActiveFilters(FILTRO_INICIAL), false);
  assert.deepEqual(describeActiveFilters(FILTRO_INICIAL), []);

  const customFilter = {
    ...FILTRO_INICIAL,
    rapido: 'alertas' as const,
    fuente: 'El Diario' as const,
    busqueda: 'LED',
  };
  assert.equal(hasActiveFilters(customFilter), true);
  assert.deepEqual(describeActiveFilters(customFilter), [
    'Alertas Críticas',
    'Fuente: El Diario',
    'Búsqueda: "LED"',
  ]);

  const alerts = getAlertasCriticas(MOCK_NOTICIAS);
  assert.equal(alerts.length, 3);
  assert.equal(alerts[0].id, 'not-001');
});
