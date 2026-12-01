/* Pure configuration handling and filtering; safe to test without a browser. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.PurtlCore = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null), function () {
  'use strict';
  const isObject = value => value && typeof value === 'object' && !Array.isArray(value);
  const asString = value => value === undefined || value === null ? '' : String(value).trim();
  const isEnabled = value => value !== false;
  const safeId = value => asString(value).toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'section';

  function safeUrl(rawUrl, baseUrl) {
    const raw = asString(rawUrl);
    if (!raw || /[\u0000-\u001f\u007f]/.test(raw) || /^\\/.test(raw)) return null;
    try {
      const url = new URL(raw, baseUrl || 'https://example.org/');
      if (!['https:', 'http:', 'mailto:'].includes(url.protocol)) return null;
      return { href: raw, external: /^https?:\/\//i.test(raw) || raw.startsWith('//') };
    } catch { return null; }
  }

  function normaliseConfig(raw, baseUrl) {
    if (!isObject(raw)) throw new Error('portal.yaml must contain a YAML mapping at the top level.');
    const portal = isObject(raw.portal) ? raw.portal : {};
    const quick = isObject(raw.quick_access) ? raw.quick_access : {};
    const settings = isObject(raw.settings) ? raw.settings : {};
    if (!Array.isArray(raw.sections)) throw new Error('portal.yaml must contain a sections: list.');
    const warnings = [];
    const used = new Set(['quick-access', 'main', 'sections', 'workspace']);
    const sections = [];

    raw.sections.forEach((section, sIndex) => {
      if (!isObject(section) || !isEnabled(section.enabled)) return;
      let id = safeId(section.id || section.title || `section-${sIndex + 1}`);
      if (used.has(id)) { warnings.push(`Duplicate section id '${id}'; a suffix was added.`); id += `-${sIndex + 1}`; }
      used.add(id);
      const layout = section.layout === 'grid' ? 'grid' : 'list';
      if (section.layout && !['grid', 'list'].includes(section.layout)) warnings.push(`Section '${id}': unsupported layout; using list.`);
      const items = [];
      const sourceItems = Array.isArray(section.items) ? section.items : [];
      sourceItems.forEach((item, iIndex) => {
        if (!isObject(item) || !isEnabled(item.enabled)) return;
        const type = asString(item.type || 'link');
        if (type === 'text') {
          if (asString(item.content) || asString(item.heading)) {
            items.push({ type: 'text', heading: asString(item.heading), content: asString(item.content) });
          }
          return;
        }
        if (type !== 'link') { warnings.push(`Section '${id}' item ${iIndex + 1}: unknown type '${type}'.`); return; }
        const title = asString(item.title);
        const link = safeUrl(item.url, baseUrl);
        if (!title || !link) { warnings.push(`Section '${id}' item ${iIndex + 1}: missing title or safe URL; link skipped.`); return; }
        items.push({
          type: 'link', title, description: asString(item.description), icon: asString(item.icon || 'link'),
          url: link.href, external: link.external, newTab: typeof item.new_tab === 'boolean' ? item.new_tab : link.external,
          pinned: item.pinned === true, tags: Array.isArray(item.tags) ? item.tags.map(asString) : [],
          sourceSection: id
        });
      });
      sections.push({ id, title: asString(section.title) || `Section ${sIndex + 1}`, description: asString(section.description), layout, items });
    });
    const pinned = sections.flatMap(section => section.items.filter(item => item.type === 'link' && item.pinned));
    return {
      portal: {
        title: asString(portal.title) || 'Resource portal',
        description: asString(portal.description),
        eyebrow: asString(portal.eyebrow),
        caption: asString(portal.caption),
        footer: asString(portal.footer),
        period: isObject(portal.period) ? portal.period : null
      },
      quick: { enabled: isEnabled(quick.enabled), title: asString(quick.title) || 'Quick access', eyebrow: asString(quick.eyebrow) },
      settings: { search: isEnabled(settings.search) },
      sections, pinned, warnings
    };
  }

  function periodLabel(period, date = new Date()) {
    if (!period || period.enabled === false) return '';
    const system = asString(period.system || 'terms').toLowerCase();
    const prefix = system === 'terms' || system === 'term' ? 'TERM' : system === 'semesters' || system === 'semester' ? 'SEM' : asString(period.prefix || 'PERIOD').toUpperCase();
    const year = period.year === 'auto' || period.year === undefined ? date.getFullYear() : asString(period.year);
    let current = asString(period.current);
    let customLabel = '';
    if (period.mode === 'automatic') {
      const today = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
      const schedule = Array.isArray(period.schedule) ? period.schedule : [];
      const match = schedule.find(item => isObject(item) && /^\d{4}-\d{2}-\d{2}$/.test(asString(item.start)) && /^\d{4}-\d{2}-\d{2}$/.test(asString(item.end)) && today >= item.start && today <= item.end);
      current = match ? asString(match.current) : '';
      customLabel = match ? asString(match.label) : '';
    }
    const suffix = customLabel || (current ? `${prefix} ${current}` : '');
    return [year, suffix].filter(Boolean).join(' · ');
  }

  function filterSections(sections, query) {
    const needle = asString(query).toLocaleLowerCase();
    if (!needle) return sections;
    return sections.map(section => {
      const sectionMatch = (section.title + ' ' + section.description).toLocaleLowerCase().includes(needle);
      const items = section.items.filter(item => {
        if (sectionMatch) return true;
        if (item.type !== 'link') return false;
        return [item.title, item.description, ...item.tags].join(' ').toLocaleLowerCase().includes(needle);
      });
      return { ...section, items };
    }).filter(section => section.items.some(item => item.type === 'link'));
  }

  function linkCount(sections) { return sections.reduce((sum, section) => sum + section.items.filter(item => item.type === 'link').length, 0); }
  return { normaliseConfig, periodLabel, filterSections, linkCount, safeUrl };
});
