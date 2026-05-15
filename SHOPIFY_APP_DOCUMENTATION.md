# Shopify App Documentation

## 1. Project Overview

This project is a Shopify embedded app with a Theme App Extension that adds a custom 3D product viewer to Shopify storefront pages.

The app is built to show a 360 jewelry/product viewer inside a Shopify section block and allow merchant-controlled settings such as:
- model selection from Shopify product media
- metal color switching
- separate metal and diamond HDR/environment maps
- camera and framing adjustments
- custom background image/color
- mobile-specific layout behavior

The storefront part of the feature is delivered through a Shopify Theme App Extension. The admin/app shell is built with Shopify's Remix app stack.

## 2. Main Technology Stack

### Shopify Platform
- Shopify embedded app
- Shopify Theme App Extension
- Shopify product media (`model` media type)
- Shopify Liquid block schema for merchant settings
- Shopify CLI for development and deployment

### App Framework
- Remix
- React
- TypeScript
- Vite
- Shopify App Bridge
- Shopify Polaris
- Prisma for session/data infrastructure in the app shell

### 3D Viewer Layer
- Custom bundled WebGI viewer runtime in `extensions/webgi-theme-extension/assets/webgi-viewer.js`
- WebGL rendering through the viewer runtime
- DRACO decoder support through `extensions/webgi-theme-extension/assets/draco_decoder.js`
- HDR/environment-based lighting for realistic metal and diamond rendering

### Frontend Styling / Markup
- Liquid for Shopify block markup and schema
- CSS for layout, responsive behavior, and overlay controls
- Vanilla JavaScript config handoff from Liquid into the viewer runtime

## 3. Important Project Files

### Root App Files
- `package.json`: scripts, dependencies, CLI commands
- `shopify.app.toml`: Shopify app registration/config
- `app/`: embedded app routes and admin UI
- `prisma/`: app database/session support

### Theme Extension Files
- `extensions/webgi-theme-extension/shopify.extension.toml`
  - registers the theme extension with Shopify
- `extensions/webgi-theme-extension/blocks/webgi_product_viewer.liquid`
  - main storefront block
  - renders viewer HTML
  - defines Shopify settings schema
  - passes config from Liquid to JavaScript
- `extensions/webgi-theme-extension/assets/webgi-viewer.js`
  - main viewer logic
  - loads model/environment
  - configures camera/materials/plugins
  - handles interaction and runtime changes
- `extensions/webgi-theme-extension/assets/webgi-shopify.css`
  - block styling
  - responsive layout
  - viewer overlays like metal color controls
- `extensions/webgi-theme-extension/assets/draco_decoder.js`
  - supports compressed mesh decoding when needed

## 4. How the Shopify App Was Created

### Step 1: Create the Shopify App Base
The app uses the Shopify Remix app template structure.

Key indicators:
- embedded app configuration in `shopify.app.toml`
- Remix/Vite stack in `package.json`
- Shopify App Bridge and Polaris dependencies

Typical development command:
```bash
npm run dev
```

This runs:
```bash
shopify app dev
```

That command:
- starts the local Shopify app
- tunnels the local environment when needed
- serves the embedded app
- builds and previews theme app extension changes

### Step 2: Create a Theme App Extension
A Theme App Extension was added under:
```text
extensions/webgi-theme-extension
```

This is the part that injects the 3D viewer block into Shopify themes.

The extension is registered in:
```text
extensions/webgi-theme-extension/shopify.extension.toml
```

Type:
```toml
type = "theme"
```

### Step 3: Create a Custom Liquid Block
The block file:
```text
extensions/webgi-theme-extension/blocks/webgi_product_viewer.liquid
```
was used to:
- read the selected Shopify product
- find the first 3D model from Shopify product media
- output the viewer container and canvas
- expose merchant-configurable settings in the Shopify editor
- load the viewer JS and CSS assets

### Step 4: Connect Shopify Media to the Viewer
The block reads the first product model with Liquid and passes its source URL into the runtime config:
- product model URL
- DRACO decoder path
- environment map URLs
- material values
- camera offsets and rotations
- background settings
- metal color preset values

That config is assigned onto `window.WEBGI_VIEWER_CONFIG`, which is then consumed by `webgi-viewer.js`.

## 5. Theme Block Architecture

The storefront viewer flow works like this:

1. Shopify product page renders the app block.
2. Liquid finds the first available `model` media item.
3. Liquid renders the viewer frame, canvas, background layer, loader, and metal switcher UI.
4. Liquid writes viewer settings into `window.WEBGI_VIEWER_CONFIG`.
5. `webgi-viewer.js` reads that config and initializes the viewer.
6. The viewer loads:
   - model
   - metal HDR
   - diamond HDR
   - camera/framing values
   - material tuning
7. CSS controls the final layout for desktop and mobile.

## 6. Techniques Used in the Viewer

### 6.1 Liquid-to-JavaScript Config Bridge
A major technique used in this app is passing Shopify block settings from Liquid into JavaScript.

Used for:
- environment URLs
- background URL
- metal presets
- camera settings
- material parameters

Why this approach was used:
- Shopify merchants can control the viewer without editing code
- the viewer runtime stays generic
- all configuration is centralized in block settings

### 6.2 Product Media Driven Model Loading
Instead of hardcoding GLB URLs, the block reads the Shopify product's `model` media.

This makes the block reusable across products because:
- each product can have its own model
- merchants upload models through Shopify product media
- the block automatically pulls the correct model URL

### 6.3 Separate Metal and Diamond Environment Mapping
The viewer was customized to support two different environment inputs:
- metal environment map
- diamond environment map

Purpose:
- metals and diamonds reflect light differently
- jewelry rendering usually needs different lighting behavior for reflective metals and transparent/brilliant stones

Technique used:
- load the main scene/metal HDR
- load the diamond HDR separately
- apply diamond HDR specifically to meshes treated as stones
- allow metal to use the scene environment normally

### 6.4 Material Classification Logic
Because GLB files do not always have perfect naming, heuristic material detection was used.

The runtime checks things like:
- mesh name
- material name
- transmission-like properties
- IOR-like properties
- object size thresholds

This helps decide whether a mesh should be treated as:
- metal
- diamond/stone

### 6.5 Runtime Metal Color Switching
Metal color selection is controlled through buttons rendered by Liquid and styled by CSS.

Technique used:
- Liquid outputs preset color values
- button click updates `window.WEBGI_VIEWER_CONFIG.metal.color`
- button click calls a runtime setter function exposed by the viewer bundle
- the model updates without page reload

This was implemented for presets like:
- Rose
- Yellow
- Silver

### 6.6 Camera and Framing Controls
Additional block settings were added for:
- model rotation X
- model rotation Y
- camera X offset
- camera Y offset
- camera Z offset
- top/bottom framing offsets
- center shift values

Why:
- jewelry products need fine framing control
- different rings/models sit differently in the frame
- merchant-side control reduces code changes for each product

### 6.7 Image-Only Background Layer
A separate background image layer was used behind the canvas.

Technique:
- create a dedicated HTML layer for the background image
- keep the WebGL canvas transparent above it
- avoid relying only on the scene background

Reason:
- easier visual control in Shopify
- supports merchant-defined image backgrounds
- allows better styling than forcing everything through the 3D scene

### 6.8 Mobile-Specific Responsive CSS
The project includes separate mobile tuning for:
- viewer height
- viewer spacing
- overlay sizing
- metal switcher position

This was necessary because the jewelry viewer UI interacts closely with the rendered product and can easily overlap important areas on small screens.

## 7. Tools Used During Development

### Core Tools
- Shopify CLI
- Node.js
- npm
- Remix
- Vite
- Prisma
- Git
- PowerShell on Windows

### Shopify Commands Used
Typical commands for this app:

```bash
npm run dev
npm run build
npm run deploy
shopify app dev
shopify app deploy
```

### Development Technique
The implementation work mainly involved:
- editing Liquid block schema and markup
- editing CSS for layout and responsiveness
- editing the compiled/bundled viewer runtime for viewer behavior
- testing through Shopify app preview/theme preview

## 8. Features Implemented in This Viewer

The current viewer implementation includes:
- Shopify product model loading from media
- background image support
- transparent canvas over custom background layer
- metal color switcher
- separate metal and diamond HDR inputs
- camera rotation/offset settings
- mobile layout customization
- loader and inline error messaging
- viewer-focused presentation for jewelry products

## 9. Performance and Quality Considerations

Several viewer quality and compatibility tradeoffs were addressed during implementation.

### Mobile Rendering Quality
The viewer was tuned to improve sharpness on mobile by adjusting display scaling.

### Heavy WebGL Context Risk
The viewer uses a GPU-heavy initialization path. On lower-powered devices, WebGL context creation can fail.

Important reasons include:
- high canvas size
- antialiasing
- depth/G-buffer usage
- mobile GPU limits

### Responsive Overlay Control
The metal switcher had to be adjusted several times because overlays can cover the ring on smaller screens.

## 10. Known Implementation Notes

### Global Element IDs
Some current viewer markup uses global IDs like:
- `webgi-canvas`
- `loader`
- `frontend-error`

If multiple viewer blocks are rendered on the same page, those IDs can create conflicts. A stronger production approach is to make these IDs block-specific.

### Compiled Viewer Bundle Editing
A significant part of the viewer behavior is inside the bundled file:
```text
extensions/webgi-theme-extension/assets/webgi-viewer.js
```

This works, but long term the better approach is:
- keep the original viewer source unbundled in the repo
- make changes there
- regenerate the final Shopify asset bundle from source

That would make maintenance safer and easier.

## 11. Recommended Production Improvements

For a stronger production-ready version, I recommend:
- make all DOM IDs block-specific
- keep a source version of the viewer instead of editing only the bundle
- add deterministic mesh/material naming in GLB exports
- create explicit diamond mesh naming such as `Main_Diamond`, `Side_Diamond_1`, etc.
- add preset camera modes instead of only numeric offsets
- add variant sync between Shopify product options and metal presets
- reduce WebGL startup cost on weaker mobile devices
- add a documented asset pipeline for rebuilding the viewer bundle

## 12. Development Workflow Summary

The practical workflow used for this Shopify app is:

1. Run the Shopify app locally with `shopify app dev`.
2. Open the theme app extension preview in Shopify.
3. Edit Liquid block markup/settings.
4. Edit CSS for viewer layout and mobile behavior.
5. Edit the viewer runtime for materials, lighting, backgrounds, and interaction.
6. Reload the Shopify preview and validate the result.
7. Deploy the extension/app when stable.

## 13. Short Technical Summary

In simple terms, this app was created by combining:
- Shopify embedded app infrastructure
- a Theme App Extension block
- Liquid for merchant-configurable block rendering
- a bundled WebGI/WebGL viewer for the 3D scene
- CSS for responsive presentation
- runtime JavaScript for materials, camera, HDR, and interaction logic

This is a custom Shopify 3D jewelry viewer implementation rather than a standard off-the-shelf theme widget.

## 14. File Reference Summary

Main files to review:
- `package.json`
- `shopify.app.toml`
- `extensions/webgi-theme-extension/shopify.extension.toml`
- `extensions/webgi-theme-extension/blocks/webgi_product_viewer.liquid`
- `extensions/webgi-theme-extension/assets/webgi-shopify.css`
- `extensions/webgi-theme-extension/assets/webgi-viewer.js`

## 15. Final Note

If this documentation is going to be shared with a client or team, the next useful additions would be:
- installation steps for a new machine
- deployment steps for production
- a merchant user guide for the Shopify editor settings
- a GLB preparation guide for jewelry models
