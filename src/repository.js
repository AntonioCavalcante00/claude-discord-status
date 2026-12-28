// Copyright (C) 2026 Antonio Cavalcante
// SPDX-License-Identifier: GPL-3.0-or-later

// Confere se um repositório é público abrindo a página dele, sem conta nem
// cookies. É o único acesso da extensão à internet, e só acontece com a opção
// do botão ligada.
const https = require('https');

const CACHE_TIME = 60 * 60 * 1000;
const cache = new Map();

function check(url) {
  return new Promise((resolve) => {
    const request = https.request(url, { method: 'HEAD', timeout: 5000, headers: { 'User-Agent': 'PairCoding' } }, (response) => {
      response.resume();
      resolve(response.statusCode === 200); // privado responde 404 ou pede login
    });
    request.on('timeout', () => request.destroy());
    request.on('error', () => resolve(false));
    request.end();
  });
}

// Responde na hora com o que já sabe. A consulta roda em segundo plano, e o
// botão aparece na atualização seguinte.
function isPublic(url, now = Date.now()) {
  const known = cache.get(url);
  if (!known || now - known.at > CACHE_TIME) {
    const entry = { at: now, value: false };
    cache.set(url, entry);
    check(url).then((value) => { entry.value = value; });
    return false;
  }
  return known.value;
}

module.exports = { isPublic, check };
