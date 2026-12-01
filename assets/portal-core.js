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

  // Theme accepts only hexadecimal colours, preventing arbitrary CSS injection.
  function hexColour(value) {
    const raw = asString(value);
    if (!/^#[a-f0-9]{3}(?:[a-f0-9]{3})?$/i.test(raw)) return null;
    const digits = raw.slice(1).toLowerCase();
    return '#' + (digits.length === 3 ? [...digits].map(ch => ch + ch).join('') : digits);
  }
  function accessibleInk(colour) {
    let channels = [1, 3, 5].map(index => parseInt(colour.slice(index, index + 2), 16));
    function contrast(values) {
      const luminance = values.map(n => {
        const v = n / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      }).reduce((sum, n, i) => sum + n * [0.2126, 0.7152, 0.0722][i], 0);
      return 1.05 / (luminance + 0.05);
    }
    // A light custom swatch can still be used for tints, while its text stays legible.
    while (contrast(channels) < 4.5) channels = channels.map(value => Math.floor(value * 0.85));
    return '#' + channels.map(value => value.toString(16).padStart(2, '0')).join('');
  }
  function normaliseTheme(raw, warnings = []) {
    const theme = isObject(raw) ? raw : {};
    function colour(field, fallback) {
      if (theme[field] === undefined) return fallback;
      const valid = hexColour(theme[field]);
      if (valid) return valid;
      warnings.push(`Theme '${field}' must be a 3- or 6-digit hex colour; using default.`);
      return fallback;
    }
    const primary = colour('primary', '#4f46e5');
    const accent = colour('accent', '#0f766e');
    return { primary, accent, primaryInk: accessibleInk(primary), accentInk: accessibleInk(accent) };
  }

  function normaliseConfig(raw, baseUrl) {
    if (!isObject(raw)) throw new Error('portal.yaml must contain a YAML mapping at the top level.');
    const portal = isObject(raw.portal) ? raw.portal : {};
    const quick = isObject(raw.quick_access) ? raw.quick_access : {};
    const settings = isObject(raw.settings) ? raw.settings : {};
    if (!Array.isArray(raw.sections)) throw new Error('portal.yaml must contain a sections: list.');
    const warnings = [];
    const used = new Set(['quick-access', 'main', 'sections', 'workspace']);
    const theme = normaliseTheme(raw.theme, warnings);
    const sections = [];
    const titleArea = isObject(portal.title_area) ? portal.title_area : {};
    const header = isObject(portal.header) ? portal.header : {};
    // The old footer text form remains valid for existing installations.
    const footerSource = isObject(portal.footer) ? portal.footer : { text: portal.footer };
    const footerLinks = [];
    if (Array.isArray(footerSource.links)) {
      footerSource.links.forEach((item, index) => {
        if (!isObject(item) || !isEnabled(item.enabled)) return;
        const title = asString(item.title);
        const link = safeUrl(item.url, baseUrl);
        if (!title || !link) {
          warnings.push(`Footer link ${index + 1}: missing title or safe URL; link skipped.`);
          return;
        }
        footerLinks.push({
          title, url: link.href, external: link.external,
          newTab: typeof item.new_tab === 'boolean' ? item.new_tab : link.external
        });
      });
    }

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
        headerTitle: asString(header.title) || 'purtl',
        description: asString(portal.description),
        eyebrow: asString(portal.eyebrow),
        caption: asString(portal.caption),
        titleAreaEnabled: typeof portal.title_area === 'boolean' ? portal.title_area : isEnabled(titleArea.enabled),
        footer: {
          enabled: typeof portal.footer === 'boolean' ? portal.footer : isEnabled(footerSource.enabled),
          text: asString(footerSource.text),
          links: footerLinks,
          showCredit: isEnabled(footerSource.show_credit)
        },
        period: isObject(portal.period) ? portal.period : null
      },
      quick: { enabled: isEnabled(quick.enabled), title: asString(quick.title) || 'Quick access', eyebrow: asString(quick.eyebrow) },
      settings: { search: isEnabled(settings.search) },
      theme, sections, pinned, warnings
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
  return { normaliseConfig, normaliseTheme, periodLabel, filterSections, linkCount, safeUrl };
});
