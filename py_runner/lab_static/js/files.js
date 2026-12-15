/* Notebook file browser, navigation + recursive search. */
import { api } from './api.js';

var notebook = /\.ipynb$/i;
function isNotebook(name) { return notebook.test(name); }

/* Data file (csv, py, txt…): visible for reference, not openable. */
function markDataFile(li, name) {
  li.className = 'file-data';
  li.title = 'Data file — readable by your code, not a notebook';
  li.onclick = function () {
    var hint = document.createElement('span');
    hint.className = 'file-hint';
    hint.textContent = " (use in code: '" + name + "')";
    li.appendChild(hint);
    setTimeout(function () { hint.remove(); }, 2500);
  };
}

/* List one directory: subdirs for navigation, all files (notebooks openable). */
export async function refreshFiles(ul, dir, currentPath, onOpen, onEnterDir) {
  var list = await api('GET', '/files?path=' + encodeURIComponent(dir || ''));
  ul.innerHTML = '';
  if (dir) {
    var up = document.createElement('li');
    up.textContent = '⬆ ..';
    up.onclick = function () {
      var parts = dir.split('/');
      parts.pop();
      onEnterDir(parts.join('/'));
    };
    ul.appendChild(up);
  }
  (list.dirs || []).forEach(function (d) {
    var li = document.createElement('li');
    li.textContent = '📁 ' + d.name;
    li.onclick = function () { onEnterDir(d.path); };
    ul.appendChild(li);
  });
  (list.files || []).forEach(function (f) {
    var li = document.createElement('li');
    var name = f.split('/').pop();
    if (isNotebook(name)) {
      li.textContent = '📓 ' + name;
      if (f === currentPath) li.className = 'active';
      li.onclick = function () { onOpen(f); };
    } else {
      li.textContent = '📄 ' + name;
      markDataFile(li, name);
    }
    ul.appendChild(li);
  });
  return list.path;
}

/* Recursive filename search across the whole root (all file types). */
export function searchNotebooks(q) {
  return api('GET', '/search?q=' + encodeURIComponent(q));
}

export function renderSearchResults(ul, results, truncated, onOpen) {
  ul.innerHTML = '';
  if (!results.length) {
    var li = document.createElement('li');
    li.textContent = 'No matches';
    ul.appendChild(li);
    return;
  }
  results.forEach(function (f) {
    var item = document.createElement('li');
    if (isNotebook(f)) {
      item.textContent = '📓 ' + f;
      item.onclick = function () { onOpen(f); };
    } else {
      item.textContent = '📄 ' + f;
      markDataFile(item, f.split('/').pop());
    }
    ul.appendChild(item);
  });
  if (truncated) {
    var more = document.createElement('li');
    more.textContent = '…showing first ' + results.length;
    ul.appendChild(more);
  }
}

export function fetchNotebook(path) {
  return api('GET', '/file?path=' + encodeURIComponent(path));
}

export function saveNotebook(path, nb) {
  var clean = JSON.parse(JSON.stringify(nb, function (k, v) {
    return k.charAt(0) === '_' ? undefined : v;
  }));
  return api('PUT', '/file?path=' + encodeURIComponent(path), clean);
}
