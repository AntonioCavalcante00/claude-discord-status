// Copyright (C) 2026 Antonio Cavalcante
// SPDX-License-Identifier: GPL-3.0-or-later

// Textos da extensão em vários idiomas. As descrições das configurações
// e dos comandos ficam em package.nls.json e package.nls.pt-br.json.
const TEXTS = {
  pt: {
    name: 'Português (Brasil)', menuLanguage: 'Idioma', auto: 'Automático (idioma do VS Code)',
    off: 'desligado', notConnected: 'não conectado', searching: 'procurando o Discord',
    active: 'no Discord', idle: 'ocioso', on: 'ligado',
    askTitle: 'Conectar ao Claude Code?',
    askDetail: 'A extensão vai adicionar hooks em ~/.claude/settings.json (com cópia de segurança). ' +
      'Ela anota neste computador só o estado, o nome do arquivo, o nome da pasta do projeto, o endereço do repositório e horários. ' +
      'Nunca código, comandos ou conversas. Os nomes só aparecem no Discord se você ativar.',
    askButton: 'Conectar',
    connected: 'Conectado. Abra uma sessão nova do Claude Code.',
    connectFailed: 'Não foi possível conectar',
    removed: 'Desconectado. Os dados locais foram apagados.',
    removeFailed: 'Não foi possível remover',
    menuConnect: 'Conectar ao Claude Code', menuStatus: 'Status no Discord',
    menuFile: 'Mostrar nome do arquivo', menuProject: 'Mostrar nome do projeto',
    menuIdle: 'Mostrar quando ocioso',
    menuRepository: 'Mostrar botão do repositório', repositoryButton: 'Ver repositório',
    project: 'Projeto',
    // [com nome do arquivo, sem nome do arquivo]
    verbs: {
      writing: ['Claude está editando', 'Claude está escrevendo código'],
      reading: ['Claude está lendo', 'Claude está analisando o código'],
      terminal: [null, 'Claude está rodando um comando'],
      thinking: [null, 'Claude está pensando'],
      waiting: [null, 'Claude está esperando resposta'],
      web: [null, 'Claude está pesquisando na web'],
      testing: [null, 'Claude está rodando os testes'],
      git: [null, 'Claude está salvando no Git'],
      team: [null, 'Claude está trabalhando em equipe'],
      permission: [null, 'Claude precisa de permissão'],
      done: [null, 'Claude terminou a tarefa'],
      sleeping: [null, 'Claude está dormindo'],
      mcp: [null, 'Claude está usando ferramentas MCP'],
    },
  },
  en: {
    name: 'English', menuLanguage: 'Language', auto: 'Automatic (VS Code language)',
    off: 'off', notConnected: 'not connected', searching: 'looking for Discord',
    active: 'on Discord', idle: 'idle', on: 'on',
    askTitle: 'Connect to Claude Code?',
    askDetail: 'The extension will add hooks to ~/.claude/settings.json (keeping a backup). ' +
      'On this computer it records only the state, file name, project folder name, repository address and times. ' +
      'Never code, commands or conversations. Names appear on Discord only if you turn them on.',
    askButton: 'Connect',
    connected: 'Connected. Start a new Claude Code session.',
    connectFailed: 'Could not connect',
    removed: 'Disconnected. Local data was deleted.',
    removeFailed: 'Could not remove',
    menuConnect: 'Connect to Claude Code', menuStatus: 'Discord status',
    menuFile: 'Show file name', menuProject: 'Show project name',
    menuIdle: 'Show when idle',
    menuRepository: 'Show repository button', repositoryButton: 'View repository',
    project: 'Project',
    verbs: {
      writing: ['Claude is editing', 'Claude is writing code'],
      reading: ['Claude is reading', 'Claude is analyzing the code'],
      terminal: [null, 'Claude is running a command'],
      thinking: [null, 'Claude is thinking'],
      waiting: [null, 'Claude is waiting for a reply'],
      web: [null, 'Claude is searching the web'],
      testing: [null, 'Claude is running the tests'],
      git: [null, 'Claude is saving to Git'],
      team: [null, 'Claude is working as a team'],
      permission: [null, 'Claude needs permission'],
      done: [null, 'Claude finished the task'],
      sleeping: [null, 'Claude is sleeping'],
      mcp: [null, 'Claude is using MCP tools'],
    },
  },
  es: {
    name: 'Español', menuLanguage: 'Idioma', auto: 'Automático (idioma de VS Code)',
    off: 'desactivado', notConnected: 'no conectado', searching: 'buscando Discord',
    active: 'en Discord', idle: 'inactivo', on: 'activado',
    askTitle: '¿Conectar con Claude Code?',
    askDetail: 'La extensión añadirá hooks a ~/.claude/settings.json (con copia de seguridad). ' +
      'En este equipo solo anota el estado, el nombre del archivo, el nombre de la carpeta del proyecto, la dirección del repositorio y horarios. ' +
      'Nunca código, comandos ni conversaciones. Los nombres solo aparecen en Discord si los activas.',
    askButton: 'Conectar',
    connected: 'Conectado. Abre una sesión nueva de Claude Code.',
    connectFailed: 'No se pudo conectar',
    removed: 'Desconectado. Se borraron los datos locales.',
    removeFailed: 'No se pudo desconectar',
    menuConnect: 'Conectar con Claude Code', menuStatus: 'Estado en Discord',
    menuFile: 'Mostrar nombre del archivo', menuProject: 'Mostrar nombre del proyecto',
    menuIdle: 'Mostrar cuando esté inactivo',
    menuRepository: 'Mostrar botón del repositorio', repositoryButton: 'Ver repositorio',
    project: 'Proyecto',
    verbs: {
      writing: ['Claude está editando', 'Claude está escribiendo código'],
      reading: ['Claude está leyendo', 'Claude está analizando el código'],
      terminal: [null, 'Claude está ejecutando un comando'],
      thinking: [null, 'Claude está pensando'],
      waiting: [null, 'Claude está esperando respuesta'],
      web: [null, 'Claude está buscando en la web'],
      testing: [null, 'Claude está ejecutando las pruebas'],
      git: [null, 'Claude está guardando en Git'],
      team: [null, 'Claude está trabajando en equipo'],
      permission: [null, 'Claude necesita permiso'],
      done: [null, 'Claude terminó la tarea'],
      sleeping: [null, 'Claude está durmiendo'],
      mcp: [null, 'Claude está usando herramientas MCP'],
    },
  },
  fr: {
    name: 'Français', menuLanguage: 'Langue', auto: 'Automatique (langue de VS Code)',
    off: 'désactivé', notConnected: 'non connecté', searching: 'recherche de Discord',
    active: 'sur Discord', idle: 'inactif', on: 'activé',
    askTitle: 'Se connecter à Claude Code ?',
    askDetail: "L'extension va ajouter des hooks à ~/.claude/settings.json (avec une copie de sauvegarde). " +
      "Sur cet ordinateur, elle note seulement l'état, le nom du fichier, le nom du dossier du projet, l'adresse du dépôt et les horaires. " +
      "Jamais de code, de commandes ni de conversations. Les noms n'apparaissent sur Discord que si vous les activez.",
    askButton: 'Connecter',
    connected: 'Connecté. Ouvrez une nouvelle session Claude Code.',
    connectFailed: 'Connexion impossible',
    removed: 'Déconnecté. Les données locales ont été supprimées.',
    removeFailed: 'Déconnexion impossible',
    menuConnect: 'Se connecter à Claude Code', menuStatus: 'Statut Discord',
    menuFile: 'Afficher le nom du fichier', menuProject: 'Afficher le nom du projet',
    menuIdle: 'Afficher en cas d’inactivité',
    menuRepository: 'Afficher le bouton du dépôt', repositoryButton: 'Voir le dépôt',
    project: 'Projet',
    verbs: {
      writing: ['Claude modifie', 'Claude écrit du code'],
      reading: ['Claude lit', 'Claude analyse le code'],
      terminal: [null, 'Claude exécute une commande'],
      thinking: [null, 'Claude réfléchit'],
      waiting: [null, 'Claude attend une réponse'],
      web: [null, 'Claude cherche sur le web'],
      testing: [null, 'Claude lance les tests'],
      git: [null, 'Claude enregistre dans Git'],
      team: [null, 'Claude travaille en équipe'],
      permission: [null, 'Claude a besoin d’une autorisation'],
      done: [null, 'Claude a terminé la tâche'],
      sleeping: [null, 'Claude dort'],
      mcp: [null, 'Claude utilise des outils MCP'],
    },
  },
  de: {
    name: 'Deutsch', menuLanguage: 'Sprache', auto: 'Automatisch (Sprache von VS Code)',
    off: 'aus', notConnected: 'nicht verbunden', searching: 'Discord wird gesucht',
    active: 'auf Discord', idle: 'inaktiv', on: 'an',
    askTitle: 'Mit Claude Code verbinden?',
    askDetail: 'Die Erweiterung fügt Hooks zu ~/.claude/settings.json hinzu (mit Sicherungskopie). ' +
      'Auf diesem Computer speichert sie nur Status, Dateiname, Name des Projektordners, Adresse des Repositorys und Zeiten. ' +
      'Niemals Code, Befehle oder Unterhaltungen. Namen erscheinen nur auf Discord, wenn du sie einschaltest.',
    askButton: 'Verbinden',
    connected: 'Verbunden. Starte eine neue Claude-Code-Sitzung.',
    connectFailed: 'Verbindung nicht möglich',
    removed: 'Getrennt. Die lokalen Daten wurden gelöscht.',
    removeFailed: 'Trennen nicht möglich',
    menuConnect: 'Mit Claude Code verbinden', menuStatus: 'Discord-Status',
    menuFile: 'Dateinamen anzeigen', menuProject: 'Projektnamen anzeigen',
    menuIdle: 'Bei Inaktivität anzeigen',
    menuRepository: 'Repository-Button anzeigen', repositoryButton: 'Repository ansehen',
    project: 'Projekt',
    verbs: {
      writing: ['Claude bearbeitet', 'Claude schreibt Code'],
      reading: ['Claude liest', 'Claude analysiert den Code'],
      terminal: [null, 'Claude führt einen Befehl aus'],
      thinking: [null, 'Claude denkt nach'],
      waiting: [null, 'Claude wartet auf eine Antwort'],
      web: [null, 'Claude sucht im Web'],
      testing: [null, 'Claude führt die Tests aus'],
      git: [null, 'Claude speichert in Git'],
      team: [null, 'Claude arbeitet im Team'],
      permission: [null, 'Claude braucht eine Freigabe'],
      done: [null, 'Claude ist mit der Aufgabe fertig'],
      sleeping: [null, 'Claude schläft'],
      mcp: [null, 'Claude nutzt MCP-Werkzeuge'],
    },
  },
};

// "auto" segue o idioma do editor, ou inglês se ele não estiver aqui.
function pickLanguage(setting, editorLanguage = '') {
  if (TEXTS[setting]) return setting;
  const code = editorLanguage.toLowerCase().split('-')[0];
  return TEXTS[code] ? code : 'en';
}

module.exports = { TEXTS, pickLanguage };
