// Copyright (C) 2026 Antonio Cavalcante
// SPDX-License-Identifier: GPL-3.0-or-later

// Gera o .vsix (um zip com manifesto) sem instalar dependências. Usa o `zip`
// do macOS/Linux. Para publicar no Marketplace, use a ferramenta oficial vsce.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const pkg = require('../package.json');
const nls = require('../package.nls.json');
const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'vsix-'));
for (const item of ['package.json', 'package.nls.json', 'package.nls.pt-br.json', 'src', 'media', 'README.md', 'README.pt-BR.md', 'PRIVACIDADE.md', 'PRIVACY.md', 'TERMS.md', 'TERMOS.md', 'CONTRIBUTING.md', 'CONTRIBUTING.pt-BR.md', 'LICENSE']) {
  fs.cpSync(path.join(root, item), path.join(stage, 'extension', item), { recursive: true });
}
fs.writeFileSync(path.join(stage, '[Content_Types].xml'), `<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="json" ContentType="application/json"/><Default Extension="js" ContentType="application/javascript"/>
<Default Extension="md" ContentType="text/markdown"/><Default Extension="png" ContentType="image/png"/><Default Extension="gif" ContentType="image/gif"/>
<Default Extension="vsixmanifest" ContentType="text/xml"/><Override PartName="/extension/LICENSE" ContentType="text/plain"/>
</Types>`);
fs.writeFileSync(path.join(stage, 'extension.vsixmanifest'), `<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011">
<Metadata>
<Identity Language="en-US" Id="${pkg.name}" Version="${pkg.version}" Publisher="${pkg.publisher}"/>
<DisplayName>${pkg.displayName}</DisplayName>
<Description xml:space="preserve">${nls.description}</Description>
<Properties><Property Id="Microsoft.VisualStudio.Code.Engine" Value="${pkg.engines.vscode}"/>
<Property Id="Microsoft.VisualStudio.Code.ExtensionKind" Value="ui"/></Properties>
<Icon>extension/${pkg.icon}</Icon>
</Metadata>
<Installation><InstallationTarget Id="Microsoft.VisualStudio.Code"/></Installation>
<Dependencies/>
<Assets><Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true"/>
<Asset Type="Microsoft.VisualStudio.Services.Content.Details" Path="extension/README.md" Addressable="true"/>
<Asset Type="Microsoft.VisualStudio.Services.Icons.Default" Path="extension/${pkg.icon}" Addressable="true"/></Assets>
</PackageManifest>`);
const out = path.join(root, `${pkg.name}-${pkg.version}.vsix`);
fs.rmSync(out, { force: true });
execFileSync('zip', ['-qr', out, '.'], { cwd: stage });
fs.rmSync(stage, { recursive: true, force: true });
console.log(out);
