/* Purtl's zero-dependency fallback parser for the simple YAML subset documented in README.
   When js-yaml is available, the app uses it instead. No support for anchors, tags,
   flow collections, or advanced YAML constructs. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.PurtlYamlLite = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null), function () {
  'use strict';
  function parse(source) {
    if (typeof source !== 'string') throw new Error('YAML input must be text.');
    const lines = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n');
    let index = 0;

    function indentOf(raw) {
      if (/^ *\t/.test(raw)) throw new Error('Use spaces rather than tabs for YAML indentation (line ' + (index + 1) + ').');
      return (raw.match(/^ */) || [''])[0].length;
    }
    function significantAt(i) {
      return i < lines.length && !!lines[i].trim() && !lines[i].trimStart().startsWith('#');
    }
    function skipEmpty() { while (index < lines.length && !significantAt(index)) index++; }
    function cleanComment(value) {
      let quote = ''; let escaped = false;
      for (let i = 0; i < value.length; i++) {
        const c = value[i];
        if (escaped) { escaped = false; continue; }
        if (quote === '"' && c === '\\') { escaped = true; continue; }
        if (quote && c === quote) { quote = ''; continue; }
        if (!quote && (c === '"' || c === "'")) { quote = c; continue; }
        if (!quote && c === '#' && (i === 0 || /\s/.test(value[i - 1]))) return value.slice(0, i).trimEnd();
      }
      return value.trimEnd();
    }
    function scalar(input) {
      const value = cleanComment(input.trim());
      if (!value || value === '~' || value === 'null') return null;
      if (value === 'true') return true;
      if (value === 'false') return false;
      if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value)) return Number(value);
      if (value[0] === '"') {
        try { return JSON.parse(value); }
        catch { throw new Error('Invalid quoted string on line ' + index + '.'); }
      }
      if (value[0] === "'") {
        if (!value.endsWith("'")) throw new Error('Unclosed quoted string on line ' + index + '.');
        return value.slice(1, -1).replace(/''/g, "'");
      }
      if (value.startsWith('[') || value.startsWith('{') || value.startsWith('&') || value.startsWith('*') || value.startsWith('!')) {
        throw new Error('This YAML feature requires the full js-yaml parser. Use basic indented YAML or connect to the internet.');
      }
      return value;
    }
    function pair(text) {
      const match = /^([^:#]+?):(?:\s+|$)(.*)$/.exec(text);
      return match ? [match[1].trim(), match[2]] : null;
    }
    function blockScalar(parentIndent, style) {
      const content = []; let minIndent = Infinity;
      while (index < lines.length) {
        const line = lines[index];
        const currIndent = indentOf(line);
        if (line.trim() && currIndent <= parentIndent) break;
        if (line.trim()) minIndent = Math.min(minIndent, currIndent);
        content.push(line);
        index++;
      }
      if (!Number.isFinite(minIndent)) return '';
      while (content.length && !content[content.length - 1].trim()) content.pop();
      const clean = content.map(line => line.trim() ? line.slice(minIndent) : '');
      if (style === '|') return clean.join('\n');
      return clean.join('\n').replace(/([^\n])\n([^\n])/g, '$1 $2');
    }
    function valueAfter(value, keyIndent) {
      const trimmed = cleanComment(value.trim());
      if (trimmed === '>' || trimmed === '|') return blockScalar(keyIndent, trimmed);
      if (trimmed) return scalar(trimmed);
      skipEmpty();
      if (index < lines.length && indentOf(lines[index]) > keyIndent) return parseBlock(indentOf(lines[index]));
      return null;
    }
    function mapEntries(indent, result) {
      while (true) {
        skipEmpty();
        if (index >= lines.length || indentOf(lines[index]) < indent) break;
        if (indentOf(lines[index]) !== indent) throw new Error('Unexpected indentation on YAML line ' + (index + 1) + '.');
        const text = lines[index].slice(indent);
        if (text.startsWith('- ')) break;
        const entry = pair(text);
        if (!entry) throw new Error('Expected a YAML key and value on line ' + (index + 1) + '.');
        if (Object.prototype.hasOwnProperty.call(result, entry[0])) throw new Error('Duplicate YAML key: ' + entry[0] + ' (line ' + (index + 1) + ').');
        index++;
        result[entry[0]] = valueAfter(entry[1], indent);
      }
      return result;
    }
    function sequence(indent) {
      const result = [];
      while (true) {
        skipEmpty();
        if (index >= lines.length || indentOf(lines[index]) < indent) break;
        if (indentOf(lines[index]) !== indent) throw new Error('Unexpected indentation on YAML line ' + (index + 1) + '.');
        const text = lines[index].slice(indent);
        if (!text.startsWith('- ')) break;
        index++;
        const first = text.slice(2);
        const initialPair = pair(first);
        if (initialPair) {
          const object = {};
          object[initialPair[0]] = valueAfter(initialPair[1], indent + 2);
          result.push(mapEntries(indent + 2, object));
        } else if (!first.trim()) {
          skipEmpty();
          result.push(index < lines.length && indentOf(lines[index]) > indent ? parseBlock(indentOf(lines[index])) : null);
        } else {
          result.push(scalar(first));
        }
      }
      return result;
    }
    function parseBlock(indent) {
      skipEmpty();
      if (index >= lines.length) return null;
      if (indentOf(lines[index]) !== indent) throw new Error('Invalid YAML indentation on line ' + (index + 1) + '.');
      return lines[index].slice(indent).startsWith('- ') ? sequence(indent) : mapEntries(indent, {});
    }
    skipEmpty();
    if (index >= lines.length) return {};
    const result = parseBlock(indentOf(lines[index]));
    skipEmpty();
    if (index < lines.length) throw new Error('Unexpected YAML content on line ' + (index + 1) + '.');
    return result;
  }
  return { parse };
});
