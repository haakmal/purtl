const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const yaml = require('../assets/yaml-lite.js');
const core = require('../assets/portal-core.js');
const fromRoot = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');

for (const file of ['examples/teaching-resources.yaml', 'examples/studio-resources.yaml']) {
  test(`fallback YAML parser loads ${file}`, () => {
    const parsed = yaml.parse(fromRoot(file));
    assert.ok(Array.isArray(parsed.sections));
    assert.ok(parsed.sections.length >= 2);
    const config = core.normaliseConfig(parsed, 'https://example.org/purtl/index.html');
    assert.ok(config.sections.length >= 2);
    assert.ok(core.linkCount(config.sections) > 0);
    assert.deepEqual(config.warnings, []);
  });
}

test('sample: list, grid, text and pinning coexist without duplicated entries', () => {
  const config = core.normaliseConfig(yaml.parse(fromRoot('examples/teaching-resources.yaml')), 'https://example.org/purtl/');
  assert.equal(config.sections[0].layout, 'list');
  assert.equal(config.sections[1].layout, 'grid');
  assert.equal(config.pinned.length, 3);
  assert.ok(config.sections[0].items.some(item => item.type === 'text'));
  assert.equal(config.sections[0].items.filter(item => item.title === 'Moodle').length, 1);
  assert.equal(core.linkCount(config.sections), 11);
});

test('filters return matches, section-title matches and no duplicates', () => {
  const config = core.normaliseConfig(yaml.parse(fromRoot('examples/teaching-resources.yaml')));
  const map = core.filterSections(config.sections, 'map playground');
  assert.equal(map.length, 1);
  assert.equal(map[0].items.filter(item => item.type === 'link').length, 1);
  const teaching = core.filterSections(config.sections, 'Teaching and administration');
  assert.equal(teaching.length, 1);
  assert.ok(teaching[0].items.length > 1);
  assert.equal(core.filterSections(config.sections, 'no-such-resource').length, 0);
});

test('unsafe URL schemes are rejected', () => {
  for (const link of ['javascript:alert(1)', 'data:text/html,abc', 'file:///etc/passwd', 'vbscript:msgbox(1)']) {
    assert.equal(core.safeUrl(link, 'https://example.org/'), null);
  }
  assert.ok(core.safeUrl('/other/tool/', 'https://example.org/purtl/'));
  assert.ok(core.safeUrl('https://www.w3.org/', 'https://example.org/'));
  assert.ok(core.safeUrl('mailto:tutor@example.org', 'https://example.org/'));
});

test('disabled section, disabled link and untrusted URL do not render', () => {
  const config = core.normaliseConfig({ sections: [
    { title:'Hidden', enabled:false, items:[{title:'Hidden', url:'https://example.org'}] },
    { title:'Shown', items:[
      {title:'Not enabled',url:'https://example.org',enabled:false},
      {title:'Unsafe',url:'javascript:alert(1)',pinned:true},
      {title:'Safe',url:'https://example.org',pinned:true}
    ] }
  ] });
  assert.equal(config.sections.length, 1);
  assert.equal(core.linkCount(config.sections), 1);
  assert.equal(config.pinned.length, 1);
  assert.equal(config.warnings.length, 1);
});

test('period supports manual terms, semesters and dated automatic schedules', () => {
  const date = new Date(2027, 7, 8);
  assert.equal(core.periodLabel({ enabled:true,mode:'manual',system:'terms',year:2027,current:3 }, date), '2027 · TERM 3');
  assert.equal(core.periodLabel({ enabled:true,mode:'manual',system:'semesters',year:2027,current:2 }, date), '2027 · SEM 2');
  assert.equal(core.periodLabel({ enabled:false },date), '');
  const auto = { enabled: true, mode: 'automatic', system:'semesters', year: 2027, schedule: [
    { current:1,start:'2027-02-01',end:'2027-06-30' },
    { current:2,start:'2027-07-01',end:'2027-11-20' }
  ] };
  assert.equal(core.periodLabel(auto,date), '2027 · SEM 2');
  assert.equal(core.periodLabel(auto,new Date(2027,11,8)), '2027');
});

test('YAML parsing supports comments, double and single quoted strings, folded text and nested mappings', () => {
  const config = yaml.parse(`\nportal:\n  title: 'It''s Purtl' # trailing\n  period:\n    year: 2027\nsections:\n  - title: "Tools: and references"\n    layout: grid\n    items:\n      - type: text\n        content: >\n          Hello there\n          from here\n      - type: link\n        title: Link\n        url: "https://example.org/a#fragment"\n        pinned: true\n`);
  assert.equal(config.portal.title, "It's Purtl");
  assert.equal(config.sections[0].items[0].content, 'Hello there from here');
  assert.equal(config.sections[0].items[1].url, 'https://example.org/a#fragment');
});

test('browser script renders the example portal and filters through its search control', async () => {
  const vm = require('node:vm');
  class Element {
    constructor(tag = 'div') {
      this.tagName = tag.toUpperCase(); this.children = []; this.dataset = {}; this.attributes = {};
      this.listeners = {}; this.textContent = ''; this.className = ''; this.hidden = false;
    }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = [...children]; }
    setAttribute(name, value) { this.attributes[name] = value; }
    addEventListener(type, listener) { this.listeners[type] = listener; }
    focus() {}
  }
  const ids = [...fromRoot('index.html').matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  const elements = Object.fromEntries(ids.map(id => [id, new Element()]));
  const colours = {};
  const document = {
    title: '',
    documentElement: { style: { setProperty: (key, value) => { colours[key] = value; } } },
    getElementById: id => { assert.ok(elements[id], `Missing DOM ID ${id}`); return elements[id]; },
    createElement: tag => new Element(tag),
    addEventListener: () => {},
    activeElement: null
  };
  const browser = {
    window: { PurtlCore: core, PurtlYamlLite: yaml, location: { href: 'http://localhost:8000/', protocol: 'http:' } },
    document, console,
    fetch: async () => ({ ok:true, text:async() => fromRoot('examples/teaching-resources.yaml') })
  };
  vm.runInNewContext(fromRoot('assets/portal.js'), browser);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(elements['portal-title'].textContent, 'Teaching resources');
  assert.equal(colours['--primary'], '#4f46e5');
  assert.equal(colours['--accent'], '#0f766e');
  assert.equal(elements['workspace'].hidden, false);
  assert.equal(elements['quick-access'].hidden, false);
  assert.equal(elements['pinned-items'].children.length, 3);
  assert.equal(elements['sections'].children.length, 3);
  elements['resource-search'].listeners.input({ target: { value: 'map' } });
  assert.equal(elements['quick-access'].hidden, true);
  assert.equal(elements['sections'].children.length, 1);
  assert.equal(elements['sections'].children[0].id, 'playgrounds');
});


test('theme colours have safe defaults, accept valid hex, and reject CSS injections', () => {
  const blank = core.normaliseConfig({ sections: [] });
  assert.equal(blank.theme.primary, '#4f46e5');
  assert.equal(blank.theme.accent, '#0f766e');
  const custom = core.normaliseConfig({ theme: { primary: '#7af', accent: '#F0E' }, sections: [] });
  assert.equal(custom.theme.primary, '#77aaff');
  assert.equal(custom.theme.accent, '#ff00ee');
  assert.ok(/^#[0-9a-f]{6}$/.test(custom.theme.primaryInk));
  assert.ok(/^#[0-9a-f]{6}$/.test(custom.theme.accentInk));
  assert.notEqual(custom.theme.primary, custom.theme.primaryInk, 'Pale primary uses legible icon/text ink');
  const injection = core.normaliseConfig({ theme: { primary: 'red; background: url(bad)', accent: 'var(--unsafe)' }, sections: [] });
  assert.equal(injection.theme.primary, '#4f46e5');
  assert.equal(injection.theme.accent, '#0f766e');
  assert.equal(injection.warnings.length, 2);
});

test('wide layout has no sidebar or generated section eyebrows', () => {
  const html = fromRoot('index.html');
  const renderer = fromRoot('assets/portal.js');
  assert.doesNotMatch(html, /<aside\b|contents-nav|contents-meta/i);
  assert.doesNotMatch(renderer, /SECTION \$\{|section-detail|renderNavigation/);
  assert.match(fromRoot('assets/styles.css'), /\.section-layout-list\s*\{\s*display: grid;/);
});


test('search occupies the global header, not the optional title area', () => {
  const html = fromRoot('index.html');
  const header = html.split('<header class="topbar">')[1].split('</header>')[0];
  const titleArea = html.split('<div class="intro" id="intro">')[1].split('<div id="message"')[0];
  const css = fromRoot('assets/styles.css');
  assert.match(header, /id="search-wrap"/);
  assert.match(header, /id="resource-search"/);
  assert.doesNotMatch(titleArea, /resource-search|search-wrap/);
  assert.match(css, /\.search-wrap\s*\{[^}]*flex:\s*1 1 760px;/);
  const mobile = css.split('@media (max-width: 760px) {')[1].split('@media (max-width: 520px) {')[0];
  assert.match(mobile, /\.search-wrap\s*\{[^}]*flex:\s*1 0 100%/);
  assert.doesNotMatch(css, /intro--search-only/);
});

test('portal.yaml remains parseable independently of example fixture', () => {
  const parsed = yaml.parse(fromRoot('portal.yaml'));
  assert.ok(Array.isArray(parsed.sections));
  assert.ok(core.normaliseConfig(parsed).theme.primary);
});

test('title area and footer have independent YAML defaults and switches', () => {
  const basic = core.normaliseConfig({ sections: [] });
  assert.equal(basic.portal.titleAreaEnabled, true);
  assert.equal(basic.portal.footer.enabled, true);
  assert.equal(basic.portal.footer.showCredit, true);
  assert.equal(basic.portal.footer.text, '');
  assert.deepEqual(basic.portal.footer.links, []);

  const hiddenTitle = core.normaliseConfig({ portal: {
    title_area: { enabled: false },
    footer: { enabled: true, text: 'Hello', show_credit: false }
  }, sections: [] });
  assert.equal(hiddenTitle.portal.titleAreaEnabled, false);
  assert.equal(hiddenTitle.portal.footer.enabled, true);
  assert.equal(hiddenTitle.portal.footer.text, 'Hello');
  assert.equal(hiddenTitle.portal.footer.showCredit, false);

  const hiddenFooter = core.normaliseConfig({ portal: {
    title_area: { enabled: true }, footer: { enabled: false }
  }, sections: [] });
  assert.equal(hiddenFooter.portal.titleAreaEnabled, true);
  assert.equal(hiddenFooter.portal.footer.enabled, false);
  assert.equal(core.normaliseConfig({ portal: { title_area: false, footer: false }, sections: [] }).portal.footer.enabled, false);
});

test('legacy footer text continues to render as enabled footer copy', () => {
  const config = core.normaliseConfig({ portal: { footer: 'Old footer text' }, sections: [] });
  assert.equal(config.portal.footer.enabled, true);
  assert.equal(config.portal.footer.text, 'Old footer text');
  assert.equal(config.portal.footer.links.length, 0);
});

test('footer links validate safe URLs, disabled entries, and tab behaviour', () => {
  const config = core.normaliseConfig({ portal: { footer: { links: [
    { title: 'External', url: 'https://example.org/' },
    { title: 'Relative', url: './docs/' },
    { title: 'Mail', url: 'mailto:a@example.org' },
    { title: 'Same tab', url: 'https://example.org/help', new_tab: false },
    { title: 'Hidden', url: 'https://example.org', enabled: false },
    { title: 'Dangerous', url: 'javascript:alert(1)' },
    { title: 'Missing URL' }
  ] } }, sections: [] }, 'https://example.org/purtl/');
  assert.equal(config.portal.footer.links.length, 4);
  assert.equal(config.portal.footer.links[0].newTab, true);
  assert.equal(config.portal.footer.links[1].newTab, false);
  assert.equal(config.portal.footer.links[2].newTab, false);
  assert.equal(config.portal.footer.links[3].newTab, false);
  assert.equal(config.warnings.length, 2);
});

test('DOM rendering keeps search when title area is hidden and hides footer separately', async () => {
  const vm = require('node:vm');
  class Element {
    constructor(tag = 'div') {
      this.tagName = tag.toUpperCase(); this.children = []; this.dataset = {}; this.attributes = {};
      this.listeners = {}; this.textContent = ''; this.className = ''; this.hidden = false;
    }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = [...children]; }
    setAttribute(name, value) { this.attributes[name] = value; }
    addEventListener(type, listener) { this.listeners[type] = listener; }
    focus() {}
  }
  async function render(fixture) {
    const ids = [...fromRoot('index.html').matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    const elements = Object.fromEntries(ids.map(id => [id, new Element()]));
    const document = {
      title: '',
      documentElement: { style: { setProperty: () => {} } },
      getElementById: id => { assert.ok(elements[id], `Missing DOM ID ${id}`); return elements[id]; },
      createElement: tag => new Element(tag),
      addEventListener: () => {},
      activeElement: null
    };
    vm.runInNewContext(fromRoot('assets/portal.js'), {
      window: { PurtlCore: core, PurtlYamlLite: yaml, location: { href: 'http://localhost:8000/', protocol: 'http:' } },
      document, console, fetch: async () => ({ ok: true, text: async () => fixture })
    });
    await new Promise(resolve => setImmediate(resolve));
    return elements;
  }

  const studio = await render(fromRoot('examples/studio-resources.yaml'));
  assert.equal(studio['intro-copy'].hidden, true);
  assert.equal(studio['intro'].hidden, true, 'No empty intro or search-only spacer');
  assert.match(studio['page-shell'].className, /page-shell--no-intro/);
  assert.equal(studio['search-wrap'].hidden, false);
  assert.equal(studio['footer'].hidden, false);
  assert.equal(studio['footer-mark'].hidden, true);
  assert.equal(studio['footer-links'].hidden, false);
  assert.equal(studio['footer-links'].children.length, 2);
  assert.equal(studio['footer-links'].children[0].target, '_blank');
  assert.equal(studio['footer-links'].children[0].rel, 'noopener noreferrer');
  assert.equal(studio['footer-links'].children[1].target, undefined);

  const hiddenFooterConfig = `portal:\n  title_area:\n    enabled: true\n  footer:\n    enabled: false\nsettings:\n  search: true\nsections: []\n`;
  // Inline [] is not supported in the fallback parser; use an empty top-level sequence instead.
  const withoutFooter = await render(hiddenFooterConfig.replace('sections: []', 'sections:\n  - title: Sample\n    items:\n      - title: Link\n        url: https://example.org'));
  assert.equal(withoutFooter['intro-copy'].hidden, false);
  assert.equal(withoutFooter['footer'].hidden, true);
  assert.equal(withoutFooter['search-wrap'].hidden, false);
  assert.match(withoutFooter['page-shell'].className, /page-shell--no-footer/);

  const noIntroOrSearch = await render(`portal:\n  title_area:\n    enabled: false\n  footer:\n    enabled: false\nsettings:\n  search: false\nsections:\n  - title: Sample\n    items:\n      - title: Link\n        url: https://example.org`);
  assert.equal(noIntroOrSearch['intro'].hidden, true);
  assert.equal(noIntroOrSearch['search-wrap'].hidden, true);
  assert.equal(noIntroOrSearch['footer'].hidden, true);
  assert.match(noIntroOrSearch['page-shell'].className, /page-shell--no-intro/);
});

test('public documentation links in README resolve to actual files', () => {
  const readme = fromRoot('README.md');
  for (const match of readme.matchAll(/\]\((docs\/[^)]+\.md|CONTRIBUTING\.md|CHANGELOG\.md|LICENSE)\)/g)) {
    assert.ok(fs.existsSync(path.join(__dirname, '..', match[1])), `Missing documented file ${match[1]}`);
  }
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'docs', 'configuration.md')));
  assert.match(fromRoot('docs/configuration.md'), /footer\.links/);
});

test('header label defaults to purtl and can be configured independently of the title area', () => {
  const fallback = core.normaliseConfig({ sections: [] });
  assert.equal(fallback.portal.headerTitle, 'purtl');
  assert.equal(core.normaliseConfig({ portal: { header: { title: '' } }, sections: [] }).portal.headerTitle, 'purtl');
  const custom = core.normaliseConfig({ portal: {
    title: 'Curated links', header: { title: 'My Library' }, title_area: { enabled: false }
  }, sections: [] });
  assert.equal(custom.portal.headerTitle, 'My Library');
  assert.equal(custom.portal.title, 'Curated links');
  assert.equal(custom.portal.titleAreaEnabled, false);
});

test('header wordmark uses YAML name and accessible label without taking search out of header', async () => {
  const vm = require('node:vm');
  class Element {
    constructor(tag = 'div') {
      this.tagName = tag.toUpperCase(); this.children = []; this.dataset = {}; this.attributes = {};
      this.listeners = {}; this.textContent = ''; this.className = ''; this.hidden = false;
    }
    append(...items) { this.children.push(...items); }
    replaceChildren(...items) { this.children = items; }
    setAttribute(key, val) { this.attributes[key] = val; }
    addEventListener(key, fn) { this.listeners[key] = fn; }
    focus() {}
  }
  async function render(yml) {
    const ids = [...fromRoot('index.html').matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    const elements = Object.fromEntries(ids.map(id => [id, new Element()]));
    const document = {
      title: '', documentElement: { style: { setProperty() {} } },
      getElementById: id => { assert.ok(elements[id], `Missing DOM ID ${id}`); return elements[id]; },
      createElement: tag => new Element(tag), addEventListener() {}, activeElement: null
    };
    vm.runInNewContext(fromRoot('assets/portal.js'), {
      window: { PurtlCore: core, PurtlYamlLite: yaml, location: { href: 'http://localhost:8000/', protocol: 'http:' } },
      document, console, fetch: async () => ({ ok: true, text: async () => yml })
    });
    await new Promise(resolve => setImmediate(resolve));
    return { elements, document };
  }

  const custom = await render('portal:\n  header:\n    title: "Research Index"\n  title: "Resources"\n  title_area:\n    enabled: false\nsections:\n  - title: Links\n    items:\n      - title: Example\n        url: https://example.org');
  assert.equal(custom.elements['header-title'].textContent, 'Research Index');
  assert.equal(custom.elements['header-wordmark'].attributes['aria-label'], 'Research Index home');
  assert.equal(custom.elements['header-wordmark'].title, 'Research Index');
  assert.equal(custom.elements['header-dot'].hidden, true);
  assert.equal(custom.elements['intro'].hidden, true);
  assert.equal(custom.elements['search-wrap'].hidden, false);
  assert.equal(custom.document.title, 'Research Index');

  const original = await render('sections:\n  - title: Links\n    items:\n      - title: Example\n        url: https://example.org');
  assert.equal(original.elements['header-title'].textContent, 'purtl');
  assert.equal(original.elements['header-dot'].hidden, false);
  assert.equal(original.elements['header-wordmark'].attributes['aria-label'], 'purtl home');
});
