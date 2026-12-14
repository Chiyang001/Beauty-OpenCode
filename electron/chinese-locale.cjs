const acorn = require('acorn');
const translations = require('../assets/chinese-locale.json');

const keyOf = property => property.key?.name ?? property.key?.value;
const valueOf = node => node?.type === 'Literal' ? node.value
  : node?.type === 'TemplateLiteral' && !node.expressions.length ? node.quasis[0].value.cooked : undefined;

function localeObjects(source, extraOverrides, ast) {
  const found = [];
  function visit(node) {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'ObjectExpression') {
      const properties = node.properties.filter(p => p.type === 'Property');
      const keys = new Set(properties.map(keyOf));
      const kind = keys.has('ui.sessionReview.title') ? 'ui' : keys.has('settings.appearance.description') ? 'app'
        : extraOverrides && properties.some(p => Object.hasOwn(extraOverrides, keyOf(p))) ? 'plugin' : undefined;
      if (kind) found.push({kind, node, properties, values: Object.fromEntries(properties.map(p => [keyOf(p), valueOf(p.value)]))});
    }
    for (const [key, child] of Object.entries(node)) {
      if (key === 'start' || key === 'end') continue;
      if (Array.isArray(child)) child.forEach(visit);
      else if (child && typeof child === 'object') visit(child);
    }
  }
  visit(ast ?? acorn.parse(source, {ecmaVersion: 'latest', sourceType: 'module'}));
  return found;
}

function localizeChinese(source, extraOverrides) {
  const locales = localeObjects(source, extraOverrides), changes = [], seen = new Set();
  for (const {kind, node, properties} of locales) {
    if (seen.has(kind)) throw Error('中文语言包无法唯一识别：' + kind);
    seen.add(kind);
    const pending = {...(kind === 'plugin' ? extraOverrides : translations[kind])};
    for (const property of properties) {
      const key = keyOf(property), next = pending[key];
      if (next === undefined) continue;
      delete pending[key];
      const current = valueOf(property.value);
      // Keep upstream Chinese wording; fill untranslated strings and missing keys.
      if (typeof current === 'string' && current !== next && !/\p{Script=Han}/u.test(current))
        changes.push([property.value.start, property.value.end, JSON.stringify(next)]);
    }
    const additions = Object.entries(pending);
    if (additions.length) changes.push([node.start + 1, node.start + 1,
      additions.map(([key, value]) => JSON.stringify(key) + ':' + JSON.stringify(value)).join(',') + (properties.length ? ',' : '')]);
  }
  for (const [start, end, value] of changes.sort((a, b) => b[0] - a[0]))
    source = source.slice(0, start) + value + source.slice(end);
  return source;
}

function pluginObjects(source, ast) {
  const variables = new Map(), descriptors = [];
  function visit(node) {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'VariableDeclarator' && node.id.type === 'Identifier') variables.set(node.id.name, node.init);
    if (node.type === 'ObjectExpression' && node.properties.some(p => keyOf(p) === 'en')) descriptors.push(node);
    for (const [key, child] of Object.entries(node)) {
      if (key === 'start' || key === 'end') continue;
      if (Array.isArray(child)) child.forEach(visit);
      else if (child && typeof child === 'object') visit(child);
    }
  }
  visit(ast ?? acorn.parse(source, {ecmaVersion: 'latest', sourceType: 'module'}));
  return descriptors.flatMap(node => {
    let english = node.properties.find(p => keyOf(p) === 'en')?.value;
    if (english?.type === 'Identifier') english = variables.get(english.name);
    if (english?.type !== 'ObjectExpression') return [];
    const values = Object.fromEntries(english.properties.map(p => [keyOf(p), valueOf(p.value)]));
    const translation = translations.plugins.find(entry => entry.keys.every(key => typeof values[key] === 'string'));
    if (!translation) return [];
    // Keep older dictionaries in the tool, but inject only keys used by this build.
    const zh = Object.fromEntries(Object.entries(translation.zh).filter(([key]) => Object.hasOwn(values,key)));
    return [{node, english: values, translation: {...translation, zh}}];
  });
}

function pluginChanges(plugins) {
  const changes = [];
  for (const {node, translation} of plugins) {
    if (node.properties.some(p => keyOf(p) === 'zh')) continue;
    changes.push([node.start + 1, node.start + 1, 'zh:' + JSON.stringify(translation.zh) + ',']);
  }
  return changes;
}
function localizePluginChinese(source) {
  for (const [position, , value] of pluginChanges(pluginObjects(source)).sort((a, b) => b[0] - a[0]))
    source = source.slice(0, position) + value + source.slice(position);
  return source;
}

function pluginLocaleFiles(source, plugins = pluginObjects(source)) {
  const files = new Map();
  for (const {node, translation} of plugins) {
    const chinese = node.properties.find(p => keyOf(p) === 'zh')?.value;
    function visit(node) {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'ImportExpression') {
        const path = valueOf(node.source);
        if (/^\.\/zh-[^/]+\.js$/.test(path)) files.set(path.slice(2), translation.zh);
      }
      for (const child of Object.values(node)) {
        if (Array.isArray(child)) child.forEach(visit);
        else if (child && typeof child === 'object') visit(child);
      }
    }
    visit(chinese);
  }
  return files;
}

function commandCatalogLocalization(source, parsed, plugins = pluginObjects(source, parsed.ast)) {
  const contexts = parsed.nodes.filter(({node}) => node.type === 'VariableDeclarator' && node.id.type === 'ObjectPattern' && node.init?.type === 'CallExpression');
  const context = name => contexts.find(({node}) => node.init.arguments[0]?.properties?.some(p => keyOf(p) === 'name' && valueOf(p.value) === name))?.node;
  const command = context('Command'), language = context('Language');
  if (!command || !language) return {changes: [], runtime: ''};
  const init = command.init.arguments[0].properties.find(p => keyOf(p) === 'init')?.value;
  const returned = init?.body?.body?.find(n => n.type === 'ReturnStatement')?.argument;
  const catalog = returned?.properties?.find(p => keyOf(p) === 'catalog' && p.kind === 'get');
  if (!catalog) return {changes: [], runtime: ''}; // Older versions have no persisted catalog.
  const memoName = catalog.value.body.body.find(n => n.type === 'ReturnStatement')?.argument?.callee?.name;
  const declarations = init.body.body.flatMap(n => n.type === 'VariableDeclaration' ? n.declarations : []);
  const memo = declarations.find(n => n.id.name === memoName)?.init?.arguments?.[0]?.body;
  const entry = memo?.arguments?.[0]?.body;
  const spread = entry?.properties?.find(p => p.type === 'SpreadElement')?.argument;
  const useLanguage = language.id.properties.find(p => keyOf(p) === 'use')?.value?.name;
  const lang = declarations.find(n => n.init?.callee?.name === useLanguage)?.id?.name;
  if (entry?.type !== 'ObjectExpression' || spread?.type !== 'Identifier' || !lang) throw Error('快捷键目录语言挂载点不匹配');
  const labels = {
    'Focus browser address': '聚焦浏览器地址栏',
    'Select an element in the browser page': '选择网页中的元素',
  };
  const english = localeObjects(source, undefined, parsed.ast).find(locale => locale.kind === 'app')?.values || {};
  for (const [key, chinese] of Object.entries(translations.app))
    if (key.startsWith('command.') && typeof english[key] === 'string') labels[english[key]] = chinese;
  for (const {english, translation} of plugins)
    for (const [key, chinese] of Object.entries(translation.zh)) if (key.startsWith('command.')) labels[english[key]] = chinese;
  const data = spread.name;
  return {
    changes: [[entry.end - 1, entry.end - 1, `,title:beautyChineseCatalogText(${data}.title,${lang}.locale()),description:beautyChineseCatalogText(${data}.description,${lang}.locale())`]],
    runtime: `\nfunction beautyChineseCatalogText(text,locale){if(locale!=='zh'||typeof text!=='string')return text;const labels=${JSON.stringify(labels)};return Object.hasOwn(labels,text)?labels[text]:text;}\n`,
  };
}

module.exports = {localizeChinese, localizePluginChinese, localeObjects, pluginObjects, pluginChanges, pluginLocaleFiles, commandCatalogLocalization, translations};
