(function () {
  'use strict';
  const core = window.PurtlCore;
  const state = { config: null, query: '' };
  const byId = id => document.getElementById(id);
  const node = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = String(text);
    return el;
  };
  const icon = (name, className = 'item-icon') => {
    const el = node('i', className);
    const value = /^[a-z][a-z\d-]*$/.test(name || '') ? name : 'link';
    const available = window.lucide && window.lucide.icons;
    const registryName = value.split('-').map(v => v.charAt(0).toUpperCase() + v.slice(1)).join('');
    el.dataset.lucide = available && !available[registryName] ? 'link' : value;
    el.setAttribute('aria-hidden', 'true');
    return el;
  };
  const addText = (parent, tag, cls, value) => {
    if (!value) return null;
    const el = node(tag, cls, value);
    parent.append(el);
    return el;
  };
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      try { window.lucide.createIcons({ icons: window.lucide.icons }); } catch (error) { console.warn('Icon rendering failed:', error); }
    }
  }
  function resourceAnchor(item, className) {
    const el = node('a', className);
    el.href = item.url;
    if (item.newTab) {
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    }
    el.setAttribute('aria-label', item.title + (item.newTab ? ' (opens in a new tab)' : ''));
    return el;
  }
  function renderQuickItem(item) {
    const anchor = resourceAnchor(item, 'quick-link');
    const top = node('div', 'quick-link-top');
    top.append(icon(item.icon), icon('arrow-up-right', 'link-arrow'));
    anchor.append(top);
    addText(anchor, 'span', 'quick-link-title', item.title);
    addText(anchor, 'span', 'quick-link-desc', item.description);
    return anchor;
  }
  function renderLinkItem(item, layout) {
    if (layout === 'grid') {
      const anchor = resourceAnchor(item, 'link-grid-item');
      const top = node('div', 'link-grid-top');
      top.append(icon(item.icon), icon('arrow-up-right', 'link-arrow'));
      anchor.append(top);
      addText(anchor, 'span', 'link-title', item.title);
      addText(anchor, 'span', 'link-desc', item.description);
      return anchor;
    }
    const anchor = resourceAnchor(item, 'link-list-item');
    anchor.append(icon(item.icon));
    const body = node('span', 'link-body');
    addText(body, 'span', 'link-title', item.title);
    addText(body, 'span', 'link-desc', item.description);
    anchor.append(body, icon('arrow-up-right', 'link-arrow'));
    return anchor;
  }
  function renderTextItem(item) {
    const container = node('div', 'text-block');
    addText(container, 'h3', '', item.heading);
    addText(container, 'p', '', item.content);
    return container;
  }
  function renderSection(section, number) {
    const root = node('section', 'portal-section');
    root.id = section.id;
    root.setAttribute('aria-labelledby', `${section.id}-title`);
    const heading = node('div', 'section-heading');
    const copy = node('div', 'section-heading-copy');
    addText(copy, 'div', 'section-kicker', `SECTION ${String(number).padStart(2, '0')}`);
    const title = addText(copy, 'h2', '', section.title);
    title.id = `${section.id}-title`;
    addText(copy, 'p', 'section-description', section.description);
    heading.append(copy);
    const count = section.items.filter(item => item.type === 'link').length;
    addText(heading, 'div', 'section-detail', `${count} ${count === 1 ? 'RESOURCE' : 'RESOURCES'}`);
    root.append(heading);
    const content = node('div', `section-layout-${section.layout}`);
    for (const item of section.items) content.append(item.type === 'text' ? renderTextItem(item) : renderLinkItem(item, section.layout));
    root.append(content);
    return root;
  }
  function renderNavigation(sections, pinnedVisible) {
    const nav = byId('contents-nav');
    nav.replaceChildren();
    if (pinnedVisible) {
      const pinnedLink = node('a', '', state.config.quick.title);
      pinnedLink.href = '#quick-access';
      nav.append(pinnedLink);
    }
    for (const section of sections) {
      const link = node('a');
      link.href = `#${section.id}`;
      link.append(node('span', '', section.title));
      link.append(node('span', 'nav-count', section.items.filter(i => i.type === 'link').length));
      nav.append(link);
    }
  }
  function renderResults() {
    const config = state.config;
    if (!config) return;
    const searching = !!state.query.trim();
    const visible = core.filterSections(config.sections, state.query);
    const quickVisible = config.quick.enabled && config.pinned.length > 0 && !searching;
    const quickRoot = byId('quick-access');
    quickRoot.hidden = !quickVisible;
    if (quickVisible) {
      byId('quick-access-title').textContent = config.quick.title;
      byId('quick-access-eyebrow').textContent = config.quick.eyebrow;
      byId('quick-access-eyebrow').hidden = !config.quick.eyebrow;
      byId('pinned-count').textContent = `${config.pinned.length} PINNED`;
      const container = byId('pinned-items');
      container.replaceChildren(...config.pinned.map(renderQuickItem));
    }
    const container = byId('sections');
    container.replaceChildren(...visible.map((section, index) => renderSection(section, index + 1)));
    renderNavigation(visible, quickVisible);
    const count = core.linkCount(visible);
    byId('contents-meta').textContent = `${count} ${count === 1 ? 'RESOURCE' : 'RESOURCES'}${searching ? ' FOUND' : ' IN THIS PORTAL'}`;
    byId('empty-state').hidden = visible.length > 0;
    refreshIcons();
  }
  function setSearch(query) {
    state.query = query;
    byId('resource-search').value = query;
    renderResults();
  }
  function showMessage(text) {
    const el = byId('message');
    el.textContent = text;
    el.hidden = false;
  }
  function init(config) {
    state.config = config;
    document.title = `${config.portal.title} — Purtl`;
    byId('portal-title').textContent = config.portal.title;
    byId('portal-description').textContent = config.portal.description;
    byId('portal-eyebrow').textContent = config.portal.eyebrow;
    byId('portal-eyebrow').hidden = !config.portal.eyebrow;
    byId('topbar-caption').textContent = config.portal.caption;
    byId('topbar-caption').hidden = !config.portal.caption;
    const period = core.periodLabel(config.portal.period);
    byId('period-badge').textContent = period;
    byId('period-badge').hidden = !period;
    byId('footer-copy').textContent = config.portal.footer;
    byId('footer-copy').hidden = !config.portal.footer;
    byId('search-wrap').hidden = !config.settings.search;
    byId('workspace').hidden = false;
    renderResults();
    if (config.warnings.length) {
      showMessage('Some entries were skipped or adjusted:\n' + config.warnings.map(w => '• ' + w).join('\n'));
      console.warn('Purtl configuration warnings:', config.warnings);
    }
  }
  async function load() {
    try {
      const response = await fetch('portal.yaml', { cache: 'no-store' });
      if (!response.ok) throw new Error(`Could not load portal.yaml (HTTP ${response.status}).`);
      const source = await response.text();
      const parser = window.jsyaml && typeof window.jsyaml.load === 'function' ? window.jsyaml.load : window.PurtlYamlLite.parse;
      const raw = parser(source);
      init(core.normaliseConfig(raw, window.location.href));
    } catch (error) {
      byId('portal-title').textContent = 'Unable to load portal';
      byId('portal-description').textContent = 'Check the portal configuration and reload the page.';
      const help = window.location.protocol === 'file:' ? '\nRun a local web server instead of opening index.html directly. See README.md.' : '\nCheck portal.yaml and the browser console for details.';
      showMessage((error && error.message ? error.message : 'An unexpected error occurred.') + help);
      console.error('Purtl failed to initialise:', error);
    }
  }
  byId('resource-search').addEventListener('input', event => setSearch(event.target.value));
  byId('clear-search').addEventListener('click', () => { setSearch(''); byId('resource-search').focus(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && document.activeElement === byId('resource-search')) {
      if (state.query) setSearch(''); else byId('resource-search').blur();
    }
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || !state.config || !state.config.settings.search) return;
    const active = document.activeElement;
    if (active && (['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName) || active.isContentEditable)) return;
    event.preventDefault();
    byId('resource-search').focus();
  });
  load();
})();
