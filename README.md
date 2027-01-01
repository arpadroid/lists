# README - **_`@arpadroid/lists`_**

![version](https://img.shields.io/badge/version-1.1.3-lightblue)
![node version](https://img.shields.io/badge/node-%3E%3D22.22.0-lightyellow)
![npm version](https://img.shields.io/badge/npm-%3E%3D10.9.3-pink)

> **_Links:_** 🌐 [Repository](https://github.com/arpadroid/lists) | 📝 [Changelog](CHANGELOG.md) | 🐛 [Issues](https://github.com/arpadroid/lists/issues) | 📋 [Custom Elements](custom-elements.json) | 🤝 [Contributing](#contributing)

Web components for rendering searchable, paginated, data-backed lists and editable tag lists. The package ships a browser ESM bundle, TypeScript declarations, themes, translations, and a custom-elements manifest.

<details class="toc">
<summary><strong>📑 Table Of Contents</strong></summary>

- [Features](#-features)
- [Installation](#installation)
- [Quick Start](#-quick-start)
- [Public API](#-public-api)
- [Module Format and Types](#-module-format-and-types)
- [Development](#-development)
- [Contributing](#contributing)
- [License](#-license)

</details>

## ✨ Features

📋 **List Components** - `List`, `ListItem`, `TagList`, and `TagItem` classes and custom elements<br>
🔎 **Data-backed Lists** - Connect list state to Arpadroid resources for search, pagination, and filtering<br>
🏷️ **Editable Tags** - Add and remove tag items with observer-based delete events<br>
🧩 **Declarative Rendering** - Use HTML custom elements or instantiate the exported classes<br>
🎨 **Packaged Themes** - Import the default, dark, or mobile production CSS<br>
🔧 **Typed API** - Resolve TypeScript configuration and component types through the package root

<div id="installation"></div>

## 📦 Installation

```bash
npm install @arpadroid/lists
```

Node.js 22.22 or newer and npm 10.9.3 or newer are supported for package installation and development. The runtime bundle is intended for browsers with Custom Elements and DOM APIs.

The peer packages required by the public type declarations are `@arpadroid/resources`, `@arpadroid/tools`, and `@arpadroid/ui`.

## 🚀 Quick Start

Importing the root module registers `arpa-list`, `list-item`, `tag-list`, and `tag-item` with the browser's custom-element registry:

```javascript
import '@arpadroid/lists';

const list = document.createElement('arpa-list');
list.id = 'example-list';
list.setConfig({
    id: 'example-list',
    items: [
        { id: 'one', title: 'First item' },
        { id: 'two', title: 'Second item' }
    ]
});

document.body.append(list);
```

The exported classes are available from the same entry point:

```javascript
import { List, ListItem, TagList, TagItem } from '@arpadroid/lists';

customElements.get('arpa-list'); // List
customElements.get('list-item'); // ListItem
customElements.get('tag-list'); // TagList
customElements.get('tag-item'); // TagItem
```

Import a packaged theme through the documented subpath export:

```javascript
import '@arpadroid/lists/themes/default/default.min.css';
```

Bundlers must support CSS package imports for theme files.

## 📖 Public API

### Root Exports

- `List` - Main list component, registered as `arpa-list`
- `ListItem` - List row or card component, registered as `list-item`
- `TagList` - Tag collection component, registered as `tag-list`
- `TagItem` - Individual editable tag component, registered as `tag-item`
- `ListConfigType` - List configuration type
- `ListItemConfigType` - List item configuration type
- `ListItemImageSizeType` - Image size dimensions type
- `ListItemImageTypes` - Supported image-size names
- `TagItemConfigType` - Tag item configuration type

### Custom Element Registration

The root ESM import has intentional registration side effects. Existing registrations are preserved, so importing the module more than once does not redefine an element.

### Assets and Metadata

- Themes: `@arpadroid/lists/themes/default/default.min.css`, `dark.min.css`, or `mobile.min.css`
- Custom Elements Manifest: `custom-elements.json` in the installed package
- Build configuration: `@arpadroid/lists/arpadroid.config`

The config subpath is intended for Arpadroid build tooling; application consumers normally use only the package root and theme subpaths.

## 🎯 Module Format and Types

The package is ESM-only (`"type": "module"`). JavaScript is provided by the bundled root entry, while TypeScript resolves declarations through the `exports` map.

```typescript
import { List, type ListConfigType } from '@arpadroid/lists';

const config: ListConfigType = {
    id: 'typed-list',
    itemsPerPage: 25,
    items: [{ id: 'item-1', title: 'Typed item' }]
};

const list = new List(config);
```

No CommonJS entry or Node.js server-side DOM shim is provided. The production entry is expected to run in a browser or browser-like environment.

## 🧑‍💻 Development

```bash
npm ci
npm run clean
npm install --dry-run=false
npm run build
npm run check:types
npm run lint
npm test
```

The `clean` command removes installed dependencies and the lockfile. Reinstall before running any subsequent gate. `prepublishOnly` performs that reinstall and then runs build, type-check, lint, and test gates against the release environment.

<div id="contributing"></div>

## 🤝 Contributing

Open an [issue](https://github.com/arpadroid/lists/issues/new) describing a proposed change before starting significant implementation work. Pull requests should include focused tests and update the public contract when exports or custom elements change.

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.
