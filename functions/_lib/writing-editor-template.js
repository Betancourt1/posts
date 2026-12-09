import { projectEditorMarkup, projectEditorScript, projectEditorStyles } from "./project-editor.js";
import { postEditorController } from "./post-editor-controller.js";
import { technicalEditorMarkup, technicalEditorScript, technicalEditorStyles, technicalInsertMarkup } from "./technical-editor-tools.js";

function iconSvg(paths) {
  return `<svg class="button-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${paths}</svg>`;
}

const ICONS = Object.freeze({
  back: iconSvg(`<path d="M18 6 6 18" /><path d="m6 6 12 12" />`),
  undo: iconSvg(`<path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5A5.5 5.5 0 0 1 14.5 20H11" />`),
  redo: iconSvg(`<path d="m15 14 5-5-5-5" /><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13" />`),
  bold: iconSvg(`<path d="M6 4h8a4 4 0 0 1 0 8H6z" /><path d="M6 12h9a4 4 0 0 1 0 8H6z" />`),
  italic: iconSvg(`<path d="M19 4h-9" /><path d="M14 20H5" /><path d="m15 4-6 16" />`),
  strike: iconSvg(`<path d="M16 4H9a3 3 0 0 0-2.83 4" /><path d="M14 12a4 4 0 0 1 0 8H6" /><path d="M4 12h16" />`),
  code: iconSvg(`<path d="m18 16 4-4-4-4" /><path d="m6 8-4 4 4 4" /><path d="m14.5 4-5 16" />`),
  link: iconSvg(`<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />`),
  heading: iconSvg(`<path d="M4 12h8" /><path d="M4 18V6" /><path d="M12 18V6" /><path d="M17 12a2 2 0 1 1 4 0c0 3-4 3-4 6h4" />`),
  quote: iconSvg(`<path d="M16 3a2 2 0 0 0-2 2v6h6V5a2 2 0 0 0-2-2z" /><path d="M8 3a2 2 0 0 0-2 2v6h6V5a2 2 0 0 0-2-2z" /><path d="M12 11c0 4-2 7-6 8" /><path d="M20 11c0 4-2 7-6 8" />`),
  list: iconSvg(`<path d="M8 6h13" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M3 6h.01" /><path d="M3 12h.01" /><path d="M3 18h.01" />`),
  orderedList: iconSvg(`<path d="M10 6h11" /><path d="M10 12h11" /><path d="M10 18h11" /><path d="M4 6h1v4" /><path d="M4 10h2" /><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />`),
  image: iconSvg(`<rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />`),
  insert: iconSvg(`<rect x="3" y="3" width="18" height="18" rx="2" /><path d="M12 7v10M7 12h10" />`),
  markdown: iconSvg(`<path d="M3 17V7l4 5 4-5v10M15 11v6m-3-3 3 3 3-3" />`),
  more: iconSvg(`<circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" />`),
  settings: iconSvg(`<path d="M9.7 4.1a2.3 2.3 0 0 1 4.6 0 2.3 2.3 0 0 0 3.3 1.9 2.3 2.3 0 0 1 2.3 4 2.3 2.3 0 0 0 0 3.8 2.3 2.3 0 0 1-2.3 4 2.3 2.3 0 0 0-3.3 1.9 2.3 2.3 0 0 1-4.6 0 2.3 2.3 0 0 0-3.3-1.9 2.3 2.3 0 0 1-2.3-4 2.3 2.3 0 0 0 0-3.8 2.3 2.3 0 0 1 2.3-4 2.3 2.3 0 0 0 3.3-1.9" /><circle cx="12" cy="12" r="3" />`),
  trash: iconSvg(`<path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" />`),
  copy: iconSvg(`<rect width="14" height="14" x="8" y="8" rx="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />`),
  pencil: iconSvg(`<path d="M4 20h4L18.5 9.5a2.8 2.8 0 0 0-4-4L4 16v4" /><path d="m13.5 6.5 4 4" />`),
  eye: iconSvg(`<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12" /><circle cx="12" cy="12" r="3" />`),
  eyeOff: iconSvg(`<path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-2.2 3.1M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7a9.8 9.8 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /><path d="m3 3 18 18" />`),
  chevron: iconSvg(`<path d="m6 9 6 6 6-6" />`),
  columns: iconSvg(`<rect x="3" y="4" width="18" height="16" rx="2" /><path d="M12 4v16" />`),
  retry: iconSvg(`<path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 5v6h-6" />`),
});

const VIEW_ICONS = Object.freeze({ render: ICONS.pencil, markdown: ICONS.markdown, preview: ICONS.eye });

export function writingEditorHtml({ siteOrigin = "", assetOrigin = "", apiBase = "/api", editorController = postEditorController } = {}) {
  const SITE_ORIGIN = String(siteOrigin || "https://fbetancourt.work").replace(/\/+$/, "");
  const ASSET_ORIGIN = String(assetOrigin || SITE_ORIGIN).replace(/\/+$/, "");
  const EDITOR_CORE_URL = `${String(apiBase || "/api").replace(/\/+$/, "").replace(/\/api$/, "")}/editor-core`;
  function siteAssetUrl(assetPath) {
    return `${ASSET_ORIGIN}/${String(assetPath).replace(/^\/+/, "")}`;
  }
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Editor · betancourt</title>
  <link rel="apple-touch-icon" href="${siteAssetUrl("favicon-32.png")}" />
  <link rel="icon" type="image/png" sizes="32x32" href="${siteAssetUrl("favicon-32.png")}" />
  <link rel="icon" type="image/png" sizes="16x16" href="${siteAssetUrl("favicon-16.png")}" />
  <link rel="manifest" href="${siteAssetUrl("site.webmanifest")}" />
  <style>
    :root {
      color-scheme: dark;
      --bg: #050506;
      --panel: #0c0d10;
      --panel-2: #111318;
      --ink: #f2f3f4;
      --muted: #8d949e;
      --line: #23272f;
      --accent: #4ecca3;
      --danger: #ff6b6b;
      --field: #08090b;
      --editor-font: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
      --editor-title-size: 2rem;
      --editor-subtitle-size: 1rem;
      --editor-body-size: 1rem;
      --writer-width: 48rem;
      --topbar-height: 4.55rem;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      min-height: 100%;
      min-height: 100dvh;
      background: var(--bg);
      color: var(--ink);
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    body {
      display: grid;
      grid-template-rows: auto 1fr;
    }
    body.is-grayscale > * {
      filter: grayscale(100%);
    }
    body[data-editor-size="medium"] {
      --editor-title-size: 2.25rem;
      --editor-subtitle-size: 1.1rem;
      --editor-body-size: 1.12rem;
    }
    body[data-editor-size="large"] {
      --editor-title-size: 2.45rem;
      --editor-subtitle-size: 1.25rem;
      --editor-body-size: 1.32rem;
    }
    .topbar {
      height: 3.5rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 0 1.25rem;
      border-bottom: 1px solid var(--line);
      background: rgba(5, 5, 6, 0.95);
      position: sticky;
      top: 0;
      z-index: 32;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-width: 0;
    }
    .brand strong {
      font-size: 0.92rem;
      letter-spacing: 0.02em;
    }
    .editor-brand {
      display: grid;
      gap: 0.05rem;
      min-width: 0;
      font-family: var(--editor-font);
      line-height: 1.05;
    }
    .editor-identity {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-width: 0;
    }
    .editor-brand strong {
      color: var(--accent);
      font-size: 1rem;
      letter-spacing: 0.02em;
    }
    .editor-brand small {
      color: var(--muted);
      font-size: 0.67rem;
      font-weight: 400;
    }
    .status {
      color: var(--muted);
      font-size: 0.78rem;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .top-actions {
      display: flex;
      align-items: center;
      gap: 0.55rem;
    }
    .mobile-settings-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 2.35rem;
      padding: 0 0.65rem;
      font-size: 1.1rem;
      letter-spacing: 0.06em;
    }
    button {
      border: 1px solid var(--line);
      border-radius: 0.4rem;
      background: var(--panel-2);
      color: var(--ink);
      cursor: pointer;
      font: inherit;
      min-height: 2.35rem;
      padding: 0.4rem 0.72rem;
      transition: border-color 0.18s ease, color 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
    }
    button:hover {
      border-color: var(--accent);
      color: var(--accent);
    }
    button:active {
      transform: scale(0.96);
    }
    .button-icon {
      width: 1.15rem;
      height: 1.15rem;
      flex: 0 0 auto;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .primary {
      background: var(--accent);
      border-color: var(--accent);
      color: #001b14;
      font-weight: 700;
    }
    .primary:hover {
      color: #001b14;
    }
    .shell {
      min-height: calc(100vh - 3.5rem);
      display: grid;
      grid-template-columns: minmax(0, 1fr) 20rem;
    }
    .writer {
      display: flex;
      justify-content: center;
      padding: 3rem 1.5rem 5rem;
      overflow: auto;
    }
    .paper {
      width: min(var(--writer-width), 100%);
    }
    .markdown-input {
      display: none;
      width: 100%;
      min-height: 64vh;
      border: 0;
      background: transparent;
      color: var(--ink);
      outline: none;
      resize: none;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
      font-size: var(--editor-body-size);
      line-height: 1.65;
      white-space: pre-wrap;
      overflow: hidden;
    }
    .paper.markdown-mode .title-input,
    .paper.markdown-mode .subtitle-input,
    .paper.markdown-mode .body-input {
      display: none;
    }
    .paper.markdown-mode .markdown-input {
      display: block;
    }
    .title-input,
    .body-input {
      width: 100%;
      border: 0;
      background: transparent;
      color: var(--ink);
      outline: none;
      overflow: hidden;
      resize: none;
      font-family: var(--editor-font);
    }
    .title-input {
      min-height: 5rem;
      margin-bottom: 1.25rem;
      font-size: var(--editor-title-size);
      font-weight: 800;
      line-height: 1.02;
      letter-spacing: 0;
    }
    .title-input::placeholder,
    .body-input::placeholder {
      color: #444b55;
    }
    .body-input {
      min-height: 58vh;
      font-size: var(--editor-body-size);
      line-height: 1.75;
    }
    .settings {
      border-left: 1px solid var(--line);
      background: var(--panel);
      padding: 1rem;
      overflow: auto;
      overscroll-behavior: contain;
    }
    .settings-backdrop {
      position: fixed;
      inset: 0;
      z-index: 28;
      border: 0;
      border-radius: 0;
      background: rgba(0, 0, 0, 0.18);
      padding: 0;
      cursor: default;
    }
    .settings-backdrop[hidden] {
      display: none !important;
    }
    html.sheet-open,
    html.sheet-open body {
      overflow: hidden;
    }
    .settings h2 {
      margin: 0;
      font-size: 0.88rem;
    }
    .settings-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 1rem;
    }
    .settings-close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.75rem;
      min-width: 2.75rem;
      min-height: 2.75rem;
      border: 0;
      border-radius: 999px;
      padding: 0;
      background: var(--panel-2);
      color: var(--ink);
      font-size: 1.2rem;
      line-height: 1;
    }
    .field {
      display: grid;
      gap: 0.35rem;
      margin-bottom: 0.85rem;
      color: var(--muted);
      font-size: 0.76rem;
      font-weight: 700;
    }
    .field[hidden],
    .check[hidden] {
      display: none !important;
    }
    .field input,
    .field select {
      width: 100%;
      min-height: 2.35rem;
      border: 1px solid var(--line);
      border-radius: 0.38rem;
      background: var(--field);
      color: var(--ink);
      padding: 0.42rem 0.52rem;
      font: inherit;
      font-size: 0.86rem;
    }
    .field input:focus,
    .field select:focus {
      border-color: var(--accent);
      outline: none;
    }
    .field input[readonly] {
      color: var(--muted);
      cursor: default;
    }
    .slug-field {
      grid-template-columns: minmax(0, 1fr);
    }
    .slug-control {
      display: flex;
      align-items: center;
      gap: 0.35rem;
    }
    .slug-copy {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.2rem;
      min-width: 2.2rem;
      min-height: 2.2rem;
      border: 0;
      background: transparent;
      color: var(--muted);
      padding: 0;
    }
    .slug-copy:hover {
      color: var(--accent);
    }
    .slug-copy[hidden] {
      display: none !important;
    }
    .check {
      display: flex;
      align-items: center;
      gap: 0.45rem;
      margin-bottom: 0.65rem;
      color: var(--ink);
      font-size: 0.84rem;
      cursor: pointer;
    }
    .check input {
      accent-color: var(--accent);
    }
    .arena-section {
      display: grid;
      gap: 0.72rem;
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--line);
    }
    .arena-section[hidden] {
      display: none !important;
    }
    .arena-section-header,
    .arena-details-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }
    .arena-section h3,
    .arena-details h2 {
      margin: 0;
      color: var(--muted);
      font-size: 0.76rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .arena-channel-field {
      display: grid;
      gap: 0.35rem;
      color: var(--muted);
      font-size: 0.76rem;
      font-weight: 700;
    }
    .arena-channel-field[hidden] {
      display: none !important;
    }
    .arena-channel-field select {
      width: 100%;
      min-height: 2.35rem;
      border: 1px solid var(--line);
      border-radius: 0.38rem;
      background: var(--field);
      color: var(--ink);
      padding: 0.42rem 0.52rem;
      font: inherit;
      font-size: 0.86rem;
    }
    .arena-channel-field select:focus {
      border-color: var(--accent);
      outline: none;
    }
    .arena-helper,
    .arena-content-meta,
    .arena-state-message,
    .arena-last-synced,
    .arena-source,
    .arena-preview-meta {
      margin: 0;
      color: var(--muted);
      font-size: 0.74rem;
      line-height: 1.55;
    }
    .arena-status-chip,
    .advanced-arena-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      min-height: 2.2rem;
      padding: 0 0.7rem;
      border: 1px solid var(--line);
      border-radius: 999px;
      background: transparent;
      color: var(--ink);
      font-size: 0.74rem;
      font-weight: 600;
      letter-spacing: 0;
      text-transform: none;
      white-space: nowrap;
    }
    .advanced-arena-badge {
      min-height: 1.6rem;
      padding: 0 0.55rem;
      font-size: 0.68rem;
      color: var(--muted);
    }
    .advanced-arena-badge[hidden] {
      display: none !important;
    }
    .arena-status-chip::before,
    .advanced-arena-badge::before {
      content: "";
      width: 0.45rem;
      height: 0.45rem;
      border-radius: 999px;
      background: #59606a;
    }
    :is(.arena-status-chip, .advanced-arena-badge):is([data-state="pending"], [data-state="syncing"], [data-state="checking"])::before {
      background: #f2c94c;
    }
    :is(.arena-status-chip, .advanced-arena-badge)[data-state="synced"]::before {
      background: var(--accent);
    }
    :is(.arena-status-chip, .advanced-arena-badge):is([data-state="error"], [data-state="unavailable"])::before {
      background: var(--danger);
    }
    .arena-retry,
    .arena-details-retry {
      min-height: 2.2rem;
      border: 0;
      background: transparent;
      color: var(--accent);
      padding: 0;
      font-size: 0.76rem;
      font-weight: 700;
    }
    .arena-retry[hidden],
    .arena-details-retry[hidden] {
      display: none !important;
    }
    .arena-details-backdrop {
      position: fixed;
      inset: 0;
      z-index: 38;
      border: 0;
      border-radius: 0;
      background: rgba(0, 0, 0, 0.62);
      padding: 0;
      cursor: default;
    }
    .arena-details-backdrop[hidden],
    .arena-details[hidden] {
      display: none !important;
    }
    .arena-details {
      position: fixed;
      top: 4.35rem;
      right: 1.2rem;
      bottom: 0.75rem;
      z-index: 40;
      width: min(27rem, calc(100vw - 2.4rem));
      overflow: auto;
      overscroll-behavior: contain;
      border: 1px solid var(--line);
      border-radius: 0.65rem;
      background: var(--panel);
      color: var(--ink);
      padding: 1rem;
      box-shadow: 0 1rem 3rem rgba(0, 0, 0, 0.34);
    }
    .arena-details-close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.5rem;
      min-width: 2.5rem;
      min-height: 2.5rem;
      border: 0;
      border-radius: 999px;
      padding: 0;
      background: var(--panel-2);
      color: var(--ink);
      font-size: 1.15rem;
    }
    .arena-preview {
      display: grid;
      gap: 0.75rem;
      margin-top: 1rem;
      padding: 0.9rem;
      border: 1px solid var(--line);
      border-radius: 0.5rem;
      background: var(--field);
    }
    .arena-preview-type {
      color: var(--muted);
      font-size: 0.75rem;
    }
    .arena-preview h3 {
      color: var(--ink);
      font-size: 0.96rem;
      text-transform: none;
      letter-spacing: 0;
    }
    .arena-preview-excerpt {
      margin: 0;
      color: var(--ink);
      font-family: var(--editor-font);
      font-size: 0.82rem;
      line-height: 1.6;
      white-space: pre-wrap;
    }
    .arena-details-meta {
      display: grid;
      gap: 0.55rem;
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--line);
    }
    .arena-block-link {
      color: var(--accent);
      font-size: 0.78rem;
      text-decoration: none;
    }
    .arena-block-link[hidden] {
      display: none !important;
    }
    .utility {
      display: grid;
      gap: 0.55rem;
      margin-top: 1.25rem;
      padding-top: 1rem;
      border-top: 1px solid var(--line);
    }
    .danger-zone {
      display: grid;
      gap: 0.65rem;
      margin-top: 1.25rem;
      padding-top: 1rem;
      border-top: 1px solid var(--line);
    }
    .danger-zone[hidden] {
      display: none !important;
    }
    .danger-zone h3 {
      margin: 0;
      color: var(--muted);
      font-size: 0.76rem;
      text-transform: uppercase;
      letter-spacing: 0.02em;
    }
    .danger-button,
    .image-delete-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.42rem;
      border-color: var(--danger);
      color: var(--danger);
      background: transparent;
    }
    .danger-button.is-pressed {
      animation: editor-danger-press 220ms ease;
    }
    .danger-button.is-busy {
      cursor: progress;
      opacity: 0.88;
      transform: scale(0.98);
    }
    @keyframes editor-danger-press {
      0% { transform: scale(1); }
      48% { transform: scale(0.97); }
      100% { transform: scale(1); }
    }
    @media (hover: none), (pointer: coarse) {
      .danger-button.is-pressed {
        box-shadow: 0 0 0 0.38rem rgba(255, 107, 107, 0.12);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      button {
        transition: none;
      }
      .danger-button.is-pressed {
        animation: none;
      }
    }
    .image-delete-button {
      min-height: 2rem;
      justify-self: start;
      padding: 0;
      border: 0;
      font-size: 0.78rem;
    }
    .image-delete-button[hidden] {
      display: none !important;
    }
    .photo-fields {
      display: grid;
      gap: 0.85rem;
      margin: 0.35rem 0 0.85rem;
      padding: 0.85rem;
      border: 1px solid var(--line);
      border-radius: 0.5rem;
      background: var(--field);
    }
    .photo-fields[hidden] {
      display: none !important;
    }
    .photo-preview {
      display: none;
      width: 100%;
      max-height: 12rem;
      object-fit: cover;
      border: 1px solid var(--line);
      background: var(--panel-2);
    }
    .photo-preview[src] {
      display: block;
    }
    .path {
      color: var(--muted);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.72rem;
      line-height: 1.5;
      overflow-wrap: anywhere;
    }
    .error {
      color: var(--danger);
    }
    .back-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 0;
      background: transparent;
      color: #333333;
      font-size: 1rem;
      min-width: 2.25rem;
      padding: 0;
    }
    .back-button .button-icon {
      width: 1.3rem;
      height: 1.3rem;
      stroke-width: 2.2;
    }
    .saved-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      max-width: min(32rem, calc(100vw - 8rem));
      min-height: 1.55rem;
      padding: 0 0.6rem;
      border: 1px solid #dedede;
      border-radius: 0.28rem;
      background: #ffffff;
      color: #4d4d4d;
      font-size: 0.78rem;
      font-weight: 700;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .saved-pill::before {
      content: "";
      width: 0.42rem;
      height: 0.42rem;
      border-radius: 999px;
      background: #26c281;
    }
    .saved-pill[data-state="unsaved"]::before {
      background: #f5a623;
    }
    .saved-pill[data-state="saving"]::before {
      background: #8d949e;
    }
    .saved-pill[data-state="loading"]::before {
      background: #8d949e;
    }
    .saved-pill[data-state="error"]::before {
      background: var(--danger);
    }
    .load-retry[hidden] {
      display: none !important;
    }
    .editor-notice {
      position: fixed;
      top: calc(var(--topbar-height) + 0.6rem);
      left: 50%;
      transform: translateX(-50%);
      z-index: 60;
      max-width: min(30rem, calc(100vw - 2rem));
      padding: 0.6rem 0.85rem;
      border: 1px solid var(--line);
      border-radius: 0.45rem;
      background: var(--panel);
      color: var(--ink);
      font-size: 0.8rem;
      line-height: 1.45;
      box-shadow: 0 0.8rem 2rem rgba(0, 0, 0, 0.35);
    }
    .editor-notice[data-kind="error"] {
      border-color: var(--danger);
      color: var(--danger);
    }
    .editor-notice[hidden] {
      display: none !important;
    }
    .draft-restore {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.85rem;
      margin-bottom: 1.1rem;
      padding: 0.65rem 0.8rem;
      border: 1px solid var(--line);
      border-radius: 0.45rem;
      background: var(--panel);
      color: var(--muted);
      font-size: 0.78rem;
    }
    .draft-restore[hidden] {
      display: none !important;
    }
    .draft-restore-accept,
    .draft-restore-discard {
      min-height: 2rem;
      border: 0;
      background: transparent;
      padding: 0 0.2rem;
      font-size: 0.78rem;
      font-weight: 700;
    }
    .draft-restore-accept {
      color: var(--accent);
    }
    .draft-restore-discard {
      color: var(--muted);
    }
    .save-label-mobile {
      display: none;
    }
    .formatbar #format-more,
    .format-label {
      display: none;
    }
    .secondary-format { display: contents; }
    .formatbar :is(button, select, summary):focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
    .formatbar {
      max-width: 100vw;
      height: 4.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 1.5rem;
      border-bottom: 1px solid #eeeeee;
      background: #ffffff;
      overflow-x: auto;
      overflow-y: hidden;
      position: sticky;
      top: var(--topbar-height);
      z-index: 18;
    }
    .formatbar-inner {
      width: min(var(--writer-width), 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.55rem;
      min-width: 0;
    }
    .toolbar-group {
      display: inline-flex;
      align-items: center;
      gap: 0.2rem;
      flex: 0 0 auto;
    }
    .toolbar-group[hidden],
    .formatbar button[hidden],
    .divider[hidden] {
      display: none !important;
    }
    .formatbar button {
      flex: 0 0 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.5rem;
      min-width: 2.5rem;
      border: 0;
      border-radius: 0.35rem;
      background: transparent;
      color: #444444;
      min-height: 2.5rem;
      padding: 0;
      font-size: 1rem;
      font-weight: 700;
    }
    .formatbar button .button-icon {
      width: 1.12rem;
      height: 1.12rem;
      stroke-width: 2.05;
    }
    .formatbar #toolbar-technical {
      width: auto;
      padding: 0 0.65rem;
      font-size: 0.82rem;
    }
    .top-actions button[hidden] {
      display: none !important;
    }
    .formatbar button:hover {
      background: #f5f5f5;
      color: #1d1d1d;
    }
    .formatbar button.is-active {
      background: #eceff3;
      color: #1f7a5a;
    }
    .divider {
      width: 1px;
      height: 2.2rem;
      background: #eeeeee;
      margin: 0 0.15rem;
      flex: 0 0 auto;
    }
    .sidenote-tone-button {
      width: 1.9rem;
      min-width: 1.9rem;
      border-radius: 999px;
      font-size: 0;
    }
    .sidenote-tone-button::after {
      content: "";
      width: 0.7rem;
      height: 0.7rem;
      border-radius: 999px;
      background: currentColor;
    }
    .sidenote-tone-button[data-sidenote-tone="green"] { color: #4ecca3; }
    .sidenote-tone-button[data-sidenote-tone="blue"] { color: #8fb8ff; }
    .sidenote-tone-button[data-sidenote-tone="amber"] { color: #f0c36e; }
    .subtitle-input {
      width: 100%;
      border: 0;
      background: transparent;
      color: #777777;
      outline: none;
      font-family: var(--editor-font);
      font-size: var(--editor-subtitle-size);
      line-height: 1.5;
      margin-bottom: 1.7rem;
    }
    .subtitle-input::placeholder {
      color: #a3a3a3;
    }
    .utility-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.45rem;
      border: 0;
      border-radius: 0.45rem;
      background: #f0f0f0;
      color: #4a4a4a;
      min-height: 2.35rem;
      padding: 0 0.7rem;
      font-weight: 700;
    }
    .utility-button.icon-only {
      width: 2.35rem;
      padding: 0;
    }
    .utility-button .button-icon {
      width: 1rem;
      height: 1rem;
      stroke-width: 2.1;
    }
    button:disabled {
      cursor: default;
      opacity: 0.42;
    }
    button:disabled:hover {
      border-color: var(--line);
      color: inherit;
    }
    .reference-theme {
      --writer-width: 43rem;
      --bg: #f7f8fa;
      --panel: #f7f8fa;
      --panel-2: #eceff3;
      --ink: #16202b;
      --muted: #495562;
      --line: #dde3ea;
      --accent: #1f7a5a;
      --field: #f7f8fa;
    }
    .reference-theme .topbar {
      height: 4.55rem;
      border-bottom: 0;
      background: #f7f8fa;
      padding: 0 1.35rem;
    }
    .reference-theme .brand {
      gap: 0.75rem;
    }
    .reference-theme .brand strong {
      display: block;
    }
    .reference-theme .status {
      display: none;
    }
    .reference-theme .top-actions button {
      min-height: 2.7rem;
      border: 0;
      border-radius: 0.45rem;
      padding: 0 1rem;
      background: #f0f0f0;
      color: #3d3d3d;
      font-weight: 700;
    }
    .reference-theme .top-actions .primary {
      background: #1f7a5a;
      color: #ffffff;
    }
    .reference-theme .shell {
      min-height: calc(100vh - 9.3rem);
      display: block;
      background: #f7f8fa;
    }
    .reference-theme .writer {
      padding: 2.4rem 1.5rem 7rem;
    }
    .reference-theme .paper {
      width: min(var(--writer-width), 100%);
      margin-left: auto;
      margin-right: auto;
    }
    .reference-theme .title-input {
      min-height: 4.4rem;
      margin-bottom: 0.35rem;
      color: #696969;
      font-family: var(--editor-font);
      font-size: var(--editor-title-size);
      font-weight: 800;
      line-height: 1.15;
    }
    .reference-theme .title-input::placeholder {
      color: #7b7b7b;
    }
    .reference-theme .body-input {
      min-height: 45vh;
      color: #16202b;
      font-family: var(--editor-font);
      font-size: var(--editor-body-size);
      line-height: 1.72;
    }
    .reference-theme .body-input::placeholder {
      color: #b7b7b7;
    }
    .reference-theme .settings {
      position: fixed;
      top: 4rem;
      right: 1.2rem;
      bottom: 2.5rem;
      z-index: 30;
      width: min(27rem, calc(100vw - 2.4rem));
      max-height: none;
      border: 1px solid #dde3ea;
      border-radius: 0.65rem;
      box-shadow: 0 1rem 3rem rgba(0, 0, 0, 0.12);
    }
    .reference-theme .settings[hidden] {
      display: none !important;
    }
    .reference-theme .field input,
    .reference-theme .field select {
      border-color: #dde3ea;
      background: #f7f8fa;
      color: #16202b;
    }
    .reference-theme .path {
      color: #777777;
    }
    .reference-theme[data-theme="dark"] {
      --bg: #000000;
      background: #000000;
      color: #cfcfd2;
      --panel: #0b0c0f;
      --panel-2: #111318;
      --ink: #e8e8ea;
      --muted: #8a8f98;
      --line: #1c2025;
      --accent: #4ecca3;
      --field: #07080a;
    }
    .reference-theme[data-theme="dark"] .topbar,
    .reference-theme[data-theme="dark"] .formatbar,
    .reference-theme[data-theme="dark"] .shell {
      background: #000000;
      border-color: #1c2025;
    }
    .reference-theme[data-theme="dark"] .formatbar {
      border-bottom-color: #1c2025;
    }
    .reference-theme[data-theme="dark"] .formatbar button,
    .reference-theme[data-theme="dark"] .back-button {
      color: #cfcfd2;
      background: transparent;
    }
    .reference-theme[data-theme="dark"] .formatbar button:hover {
      color: #e8e8ea;
      background: #0b0c0f;
    }
    .reference-theme[data-theme="dark"] .formatbar button.is-active {
      color: #4ecca3;
      background: #0b0c0f;
    }
    .reference-theme[data-theme="dark"] .mobile-settings-button {
      color: #cfcfd2;
    }
    .reference-theme[data-theme="dark"] .divider {
      background: #1c2025;
    }
    .reference-theme[data-theme="dark"] .saved-pill,
    .reference-theme[data-theme="dark"] .utility-button,
    .reference-theme[data-theme="dark"] .top-actions button {
      border-color: #1c2025;
      background: #111318;
      color: #cfcfd2;
    }
    .reference-theme[data-theme="dark"] .top-actions .primary {
      background: #4ecca3;
      color: #001b14;
    }

    .reference-theme[data-theme="dark"] .title-input {
      color: #f2f2f2;
    }
    .reference-theme[data-theme="dark"] .title-input::placeholder {
      color: #777b82;
    }
    .reference-theme[data-theme="dark"] .subtitle-input,
    .reference-theme[data-theme="dark"] .body-input {
      color: #d8d8dc;
    }
    .reference-theme[data-theme="dark"] .subtitle-input::placeholder,
    .reference-theme[data-theme="dark"] .body-input::placeholder {
      color: #6e747d;
    }
    .reference-theme[data-theme="dark"] .settings {
      border-color: #1c2025;
      background: #0b0d10;
      color: #cfcfd2;
    }
    .publication-section,
    .notebook-channel-section {
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--line);
    }
    .publication-section h3,
    .notebook-channel-section h3 {
      margin: 0 0 0.8rem;
      color: var(--muted);
      font-family: var(--editor-font);
      font-size: 0.72rem;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
    .publication-message,
    .notebook-channel-status {
      margin: 0.75rem 0 0;
      color: var(--muted);
      font-family: var(--editor-font);
      font-size: 0.72rem;
      line-height: 1.55;
    }
    .publication-link,
    .notebook-channel-link {
      color: var(--accent);
      overflow-wrap: anywhere;
    }
    .notebook-channel-action {
      width: 100%;
      min-height: 2.65rem;
      border-color: var(--line);
      background: transparent;
      color: var(--ink);
      font-family: var(--editor-font);
      font-size: 0.76rem;
      font-weight: 700;
    }
    .notebook-channel-section[hidden],
    .publication-link[hidden],
    .notebook-channel-link[hidden] {
      display: none !important;
    }
    .reference-theme[data-theme="dark"] .field input,
    .reference-theme[data-theme="dark"] .field select {
      border-color: #1c2025;
      background: #07080a;
      color: #cfcfd2;
    }
    .reference-theme[data-theme="dark"] .path {
      color: #7b7f88;
    }
    @media (max-width: 900px) {
      .draft-restore {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 0.4rem;
      }
      .draft-restore #draft-restore-text {
        grid-column: 1 / -1;
        line-height: 1.4;
      }
      .draft-restore-accept,
      .draft-restore-discard {
        min-height: 2.75rem;
        border: 1px solid var(--line);
        border-radius: 0.4rem;
        background: var(--panel);
      }
      .reference-theme {
        --editor-font: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      .shell {
        grid-template-columns: 1fr;
      }
      body[data-editor-size="small"] {
        --editor-title-size: 1.75rem;
        --editor-subtitle-size: 0.95rem;
        --editor-body-size: 0.95rem;
      }
      body[data-editor-size="medium"] {
        --editor-title-size: 2rem;
        --editor-subtitle-size: 1rem;
        --editor-body-size: 1.05rem;
      }
      body[data-editor-size="large"] {
        --editor-title-size: 2.25rem;
        --editor-subtitle-size: 1.1rem;
        --editor-body-size: 1.15rem;
      }
      .settings {
        border-left: 0;
        border-top: 1px solid var(--line);
      }
      .writer {
        padding: 2rem 1rem calc(6rem + env(safe-area-inset-bottom));
      }
      .reference-theme .writer {
        min-height: 100dvh;
        padding: calc(var(--topbar-height) + 1rem) 1.5rem calc(8rem + env(safe-area-inset-bottom));
      }
      .formatbar {
        position: fixed;
        inset: auto 0 0 0;
        z-index: 18;
        height: auto;
        justify-content: center;
        padding: 0.4rem 0.5rem calc(0.4rem + env(safe-area-inset-bottom));
        overflow: visible;
        border-top: 1px solid var(--line);
        border-bottom: 0;
      }
      .formatbar::after {
        content: none;
      }
      .formatbar-inner {
        width: 100%;
        max-width: none;
        justify-content: center;
        flex-wrap: wrap;
        gap: 0.15rem;
      }
      .toolbar-group {
        display: contents;
      }
      .formatbar button {
        width: 2.75rem;
        min-width: 2.75rem;
        min-height: 2.75rem;
      }
      .formatbar .divider { display: none; }
      .formatbar #format-more { display: inline-flex; flex-direction: column; gap: 0.1rem; }
      .format-more-label { font-size: 0.75rem; line-height: 1; }
      .secondary-format { display: none; }
      .format-tools-open .secondary-format {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.25rem;
        width: 100%;
        margin-top: 0.4rem;
        padding-top: 0.4rem;
        border-top: 1px solid var(--line);
      }
      .secondary-format button { width: 100%; flex-direction: column; gap: 0.2rem; padding: 0.3rem 0; }
      .secondary-format .format-label { display: block; font-size: 0.75rem; line-height: 1.2; }
      .reference-theme.format-tools-open .writer { padding-bottom: calc(12rem + env(safe-area-inset-bottom)); }
      .topbar,
      .reference-theme .topbar {
        position: fixed;
        inset: 0 0 auto;
        min-height: 6rem;
        height: auto;
        display: grid;
        grid-template-columns: 2.75rem minmax(0, 1fr) 2.75rem 2.75rem auto;
        grid-template-rows: 2.75rem 2.25rem;
        align-items: center;
        gap: 0.35rem;
        padding: 0.45rem 0.65rem;
        z-index: 32;
      }
      .brand {
        display: contents;
      }
      .back-button {
        grid-column: 1;
        grid-row: 1;
        width: 2.75rem;
        min-width: 2.75rem;
        min-height: 2.75rem;
        color: var(--ink);
      }
      .editor-identity {
        display: contents;
      }
      .editor-brand {
        grid-column: 2;
        grid-row: 1;
        flex: 0 1 auto;
        min-width: 0;
        margin: 0;
      }
      .editor-brand strong {
        font-size: 0.9rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .editor-brand small {
        display: none;
      }
      .saved-pill,
      .reference-theme .saved-pill {
        grid-column: 1 / 3;
        grid-row: 2;
        display: inline-flex;
        justify-self: start;
        max-width: 100%;
        font-size: 0.7rem;
      }
      .top-actions {
        display: contents;
      }
      .top-actions button,
      .reference-theme .top-actions button {
        flex: 0 0 auto;
        min-width: 2.15rem;
        min-height: 2.75rem;
        border: 0;
        border-radius: 0;
        background: transparent !important;
        padding: 0;
        color: var(--ink);
      }

      .top-actions .primary,
      .reference-theme .top-actions .primary {
        min-height: 2.75rem;
        border: 1px solid var(--line);
        border-radius: 0.55rem;
        padding: 0 0.55rem;
        background: var(--ink) !important;
        color: var(--bg);
      }
      .reference-theme[data-theme="dark"] .top-actions .primary { color: var(--bg); }
      .mobile-settings-button {
        grid-column: 4;
        grid-row: 1;
        display: inline-flex;
        width: 2.75rem;
        min-width: 2.75rem !important;
        border-color: transparent !important;
        background: transparent !important;
        padding: 0 !important;
        font-size: 1.25rem;
        letter-spacing: 0.06em;
      }
      .top-actions .load-retry,
      .top-actions .save-retry { grid-column: 2; grid-row: 1; justify-self: end; }
      .view-menu-wrap { grid-column: 3; grid-row: 1; }
      .save-group { grid-column: 5; grid-row: 1; }
      .top-actions button[hidden] {
        display: none !important;
      }
      .reference-theme .settings {
        inset: auto 0 0 0;
        width: 100%;
        max-height: min(86vh, 42rem);
        border-right: 0;
        border-bottom: 0;
        border-left: 0;
        border-radius: 1.1rem 1.1rem 0 0;
        padding: 0.85rem 1.1rem calc(1.35rem + env(safe-area-inset-bottom));
        box-shadow: 0 -1rem 3rem rgba(0, 0, 0, 0.24);
      }
      .arena-details {
        inset: auto 0 0 0;
        width: 100%;
        max-height: min(86vh, 42rem);
        border-right: 0;
        border-bottom: 0;
        border-left: 0;
        border-radius: 1.1rem 1.1rem 0 0;
        padding: 1rem 1.1rem calc(1.35rem + env(safe-area-inset-bottom));
      }
      .reference-theme[data-theme="dark"] .settings {
        background: rgba(7, 8, 10, 0.98);
      }
    .settings-header {
      margin-bottom: 0.8rem;
    }
    .settings-header h2 {
      font-size: 1.28rem;
    }
      .settings-header-actions {
        display: flex;
        align-items: center;
        gap: 0.55rem;
      }
      .field {
        grid-template-columns: minmax(0, 1fr) minmax(5rem, auto) 0.8rem;
        column-gap: 0.75rem;
        align-items: center;
        margin-bottom: 0;
        min-height: 3.75rem;
        padding: 0.68rem 0;
        border-bottom: 1px solid var(--line);
      }
      .field span {
        grid-column: 1;
        grid-row: 1;
        align-self: center;
        padding-right: 0.75rem;
      }
      .field input,
      .field select {
        grid-column: 2;
        grid-row: 1;
        border: 0 !important;
        background: transparent !important;
        color: var(--ink) !important;
        padding-left: 0;
        padding-right: 0;
        text-align: right;
        font-weight: 700;
        font-size: 1rem;
      }
      .arena-channel-field select {
        font-size: 1rem;
      }
      .subtitle-input {
        font-size: max(1rem, var(--editor-subtitle-size));
      }
      .markdown-input {
        font-size: max(1rem, var(--editor-body-size));
      }
      .reference-theme .body-input {
        font-size: max(1rem, var(--editor-body-size));
      }
      .slug-field {
        grid-template-columns: minmax(0, 1fr) minmax(5rem, auto) auto;
      }
      .slug-field::after {
        content: none;
      }
      .slug-control {
        grid-column: 2 / 4;
        grid-row: 1;
        justify-content: flex-end;
        min-width: 0;
      }
      .slug-control input {
        min-width: 0;
      }
      .slug-copy {
        grid-column: auto;
        grid-row: auto;
        width: 2.75rem;
        min-width: 2.75rem;
        min-height: 2.75rem;
      }
      .check {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 2.75rem;
        column-gap: 0.75rem;
        align-items: center;
        min-height: 3.1rem;
        margin: 0;
        border-bottom: 1px solid var(--line);
      }
      .check-label {
        grid-column: 1;
        grid-row: 1;
      }
      .check input {
        grid-column: 2;
        grid-row: 1;
        justify-self: end;
        width: 2.75rem;
        height: 1.55rem;
        appearance: none;
        border: 1px solid var(--line);
        border-radius: 999px;
        background: #15171c;
        position: relative;
      }
      .check input::before {
        content: "";
        position: absolute;
        width: 1.08rem;
        height: 1.08rem;
        left: 0.17rem;
        top: 0.17rem;
        border-radius: 999px;
        background: var(--muted);
        transition: transform 0.16s ease, background 0.16s ease;
      }
      .check input:checked {
        border-color: var(--accent);
        background: rgba(78, 204, 163, 0.24);
      }
      .check input:checked::before {
        transform: translateX(1.18rem);
        background: var(--accent);
      }
      .photo-fields {
        padding: 0;
        border: 0;
        background: transparent;
      }
      .utility {
        border-top: 0;
      }
      .save-label-desktop {
        display: none;
      }
      .save-label-mobile {
        display: inline;
      }
    }
    @media (max-width: 380px) {
      .editor-identity {
        gap: 0.3rem;
      }
      .top-actions button,
      .reference-theme .top-actions button {
        padding-right: 0.5rem;
        padding-left: 0.5rem;
      }
    }
    /* One view switcher, one visibility control and one save action. */
    .view-switch {
      display: inline-flex;
      align-items: center;
      gap: 0.15rem;
      padding: 0.2rem;
      border: 1px solid var(--line);
      border-radius: 0.6rem;
      background: var(--panel);
    }
    .reference-theme .top-actions .view-switch button {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      min-height: 2.2rem;
      padding: 0 0.7rem;
      border: 0;
      border-radius: 0.42rem;
      background: transparent;
      color: var(--muted);
      font-size: 0.8rem;
      font-weight: 600;
    }
    .reference-theme .top-actions .view-switch button:hover {
      color: var(--ink);
    }
    .reference-theme .top-actions .view-switch button[aria-pressed="true"] {
      background: var(--panel-2);
      color: var(--ink);
      box-shadow: 0 1px 2px rgb(0 0 0 / 0.1);
    }
    .reference-theme[data-theme="dark"] .top-actions .view-switch button[aria-pressed="true"] {
      background: #1b1e24;
    }
    .view-switch .button-icon,
    .topbar-menu .button-icon,
    .save-visibility .button-icon {
      width: 1rem;
      height: 1rem;
    }
    .view-switch button[hidden],
    .topbar-menu button[hidden],
    .save-retry[hidden] {
      display: none !important;
    }
    .topbar-menu-wrap {
      position: relative;
    }
    .view-menu-wrap {
      display: none;
    }
    .save-group {
      display: inline-flex;
      align-items: stretch;
    }
    .reference-theme .top-actions .save-group .primary {
      border-radius: 0.45rem 0 0 0.45rem;
    }
    .reference-theme .top-actions .save-visibility {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0 0.6rem;
      border: 1px solid var(--line);
      border-left: 0;
      border-radius: 0 0.45rem 0.45rem 0;
      background: var(--panel);
      color: var(--ink);
      font-size: 0.8rem;
      font-weight: 600;
    }
    .save-visibility-icon {
      display: inline-flex;
    }
    .save-visibility[data-visibility="public"] .save-visibility-icon {
      color: var(--accent);
    }
    .reference-theme .top-actions .save-retry {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.5rem;
      padding: 0;
      background: transparent;
      color: var(--danger);
    }
    .topbar-menu {
      position: absolute;
      top: calc(100% + 0.4rem);
      right: 0;
      z-index: 45;
      display: grid;
      min-width: 14rem;
      padding: 0.35rem;
      border: 1px solid var(--line);
      border-radius: 0.7rem;
      background: var(--bg);
      box-shadow: 0 0.8rem 2.2rem rgb(0 0 0 / 0.18);
    }
    .topbar-menu[hidden] {
      display: none !important;
    }
    .reference-theme .top-actions .topbar-menu button {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      width: 100%;
      min-height: 2.75rem;
      padding: 0.45rem 0.65rem;
      border: 0;
      border-radius: 0.45rem;
      background: transparent;
      color: var(--ink);
      font-size: 0.86rem;
      font-weight: 500;
      text-align: left;
    }
    .reference-theme .top-actions .topbar-menu button:hover,
    .reference-theme .top-actions .topbar-menu button:focus-visible {
      background: var(--panel-2) !important;
      outline: none;
    }
    .reference-theme .top-actions .topbar-menu button[aria-checked="true"] {
      color: var(--accent);
      font-weight: 700;
    }
    .topbar-menu button > span {
      display: grid;
      gap: 0.1rem;
    }
    .topbar-menu small {
      color: var(--muted);
      font-size: 0.72rem;
      font-weight: 400;
    }
    .topbar-menu-separator {
      height: 1px;
      margin: 0.3rem 0.4rem;
      background: var(--line);
    }
    /* Inline preview replaces the modal for the whole document. */
    .preview-pane {
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      width: min(60rem, 100%);
      margin: 0 auto;
    }
    .preview-pane[hidden],
    .preview-frame-stack[hidden],
    .preview-html-source[hidden],
    .preview-retry[hidden] {
      display: none !important;
    }
    .preview-toolbar {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.6rem;
      min-height: 2.75rem;
    }
    .preview-format {
      display: inline-flex;
      padding: 0.15rem;
      border: 1px solid var(--line);
      border-radius: 0.55rem;
    }
    .preview-toolbar button {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      min-height: 2.25rem;
      padding: 0 0.7rem;
      border: 0;
      border-radius: 0.4rem;
      background: transparent;
      color: var(--muted);
      font-size: 0.8rem;
      font-weight: 600;
    }
    .preview-toolbar button[aria-pressed="true"] {
      background: var(--panel-2);
      color: var(--ink);
    }
    .preview-toolbar .preview-retry {
      color: var(--accent);
    }
    .preview-status {
      flex: 1 1 8rem;
      min-width: 0;
      color: var(--muted);
      font-size: 0.78rem;
    }
    .preview-status.error {
      color: var(--danger);
    }
    .preview-split {
      margin-left: auto;
    }
    .preview-frame-stack,
    .preview-html-source {
      position: relative;
      display: block;
      width: 100%;
      height: calc(100dvh - var(--topbar-height) - 8rem);
      min-height: 22rem;
      overflow: hidden;
      border: 1px solid var(--line);
      border-radius: 0.6rem;
      background: var(--bg);
    }
    .preview-frame {
      position: absolute;
      inset: 0;
      display: block;
      width: 100%;
      height: 100%;
      border: 0;
      background: transparent;
    }
    .preview-frame-buffer {
      visibility: hidden;
    }
    .preview-html-source {
      margin: 0;
      padding: 1rem;
      overflow: auto;
      background: var(--panel);
      color: var(--ink);
      font: 0.8rem/1.6 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }
    body.view-preview:not(.preview-split-active) .paper,
    body.view-preview:not(.preview-split-active) .formatbar,
    body.view-preview:not(.preview-split-active) :is(.block-dock, .block-gutter, .block-selection-toolbar, .block-slash) {
      display: none !important;
    }
    @keyframes editor-view-enter {
      from { opacity: 0; transform: translateY(6px); }
    }
    .preview-pane.is-entering,
    .paper.is-entering {
      animation: editor-view-enter 0.18s ease-out;
    }
    @media (max-width: 1279px) {
      .preview-split {
        display: none !important;
      }
    }
    @media (min-width: 1280px) {
      body.preview-split-active .writer {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        align-items: start;
        gap: 2.5rem;
        overflow: visible;
      }
      body.preview-split-active .paper {
        width: 100%;
        max-width: var(--writer-width);
        justify-self: end;
        margin: 0;
      }
      body.preview-split-active .preview-pane {
        position: sticky;
        top: calc(var(--topbar-height) + 1rem);
        width: 100%;
        margin: 0;
      }
      body.preview-split-active :is(.preview-frame-stack, .preview-html-source) {
        height: calc(100dvh - var(--topbar-height) - 5.5rem);
      }
    }
    /* Properties: grouped, with rarely used settings collapsed. */
    .settings-group {
      margin: 0 0 1.25rem;
    }
    .settings-group[hidden] {
      display: none !important;
    }
    .settings-group-title {
      margin: 0 0 0.35rem;
      color: var(--muted);
      font-family: var(--editor-font);
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
    .settings-advanced > summary {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      min-height: 2.75rem;
      padding-top: 0.5rem;
      border-top: 1px solid var(--line);
      cursor: pointer;
      list-style: none;
    }
    .settings-advanced > summary::-webkit-details-marker {
      display: none;
    }
    .settings-advanced > summary > span:first-child {
      margin-right: auto;
    }
    .settings-advanced > summary::after {
      content: "";
      width: 0.45rem;
      height: 0.45rem;
      margin: 0 0.35rem 0.2rem 0;
      border-right: 2px solid currentColor;
      border-bottom: 2px solid currentColor;
      transform: rotate(45deg);
      transition: transform 0.16s ease;
    }
    .settings-advanced[open] > summary::after {
      margin-bottom: -0.2rem;
      transform: rotate(-135deg);
    }
    .settings-advanced > summary:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
    /* The saved pill already reports these states; keep only actionable publication messages. */
    .publication-message:is([data-state="idle"], [data-state="saved"], [data-state="draft"], [data-state="saving"]) {
      display: none;
    }
    @media (max-width: 900px) {
      .view-switch {
        display: none;
      }
      .view-menu-wrap {
        display: block;
      }
      .reference-theme .top-actions .view-menu-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 2.75rem;
        color: var(--ink);
      }
      .reference-theme .top-actions .save-visibility {
        min-width: 2.4rem !important;
        padding: 0 0.35rem !important;
        border: 1px solid var(--line) !important;
        border-left: 0 !important;
        border-radius: 0 0.55rem 0.55rem 0 !important;
      }
      .save-visibility-label {
        display: none;
      }
      .reference-theme .top-actions .save-group .primary {
        border-radius: 0.55rem 0 0 0.55rem;
      }
      .topbar-menu {
        position: fixed;
        top: calc(var(--topbar-height) + 0.35rem);
        right: 0.65rem;
        left: auto;
        max-width: calc(100vw - 1.3rem);
      }
      .preview-frame-stack,
      .preview-html-source {
        height: calc(100dvh - var(--topbar-height) - 6.5rem);
        min-height: 18rem;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .preview-pane.is-entering,
      .paper.is-entering {
        animation: none;
      }
    }
    ${technicalEditorStyles}
    ${projectEditorStyles}
  </style>
</head>
  <body class="reference-theme" data-theme="dark">
  <div class="editor-notice" id="editor-notice" role="status" aria-live="polite" hidden></div>
  <header class="topbar">
    <div class="brand">
      <button type="button" class="back-button" id="back" aria-label="Back">${ICONS.back}</button>
      <span class="editor-identity">
        <span class="editor-brand"><strong>betancourt</strong><small>where I write</small></span>
        <span class="saved-pill" id="saved-pill" data-state="loading" role="status" aria-live="polite">Loading</span>
      </span>
      <span class="status" id="status">Loading</span>
    </div>
    <div class="top-actions">
      <button type="button" class="load-retry" id="retry-load" aria-label="Retry loading" title="Retry loading" hidden>${ICONS.redo}</button>
      <button type="button" class="save-retry" id="save-retry" aria-label="Retry saving" title="Retry saving" hidden>${ICONS.retry}</button>
      <div class="view-switch" id="view-switch" role="group" aria-label="View">
        <button type="button" id="view-render" data-view="render" aria-pressed="true" title="Write (Ctrl+Alt+P switches view)">${VIEW_ICONS.render}<span>Write</span></button>
        <button type="button" id="view-markdown" data-view="markdown" aria-pressed="false" title="Plain Markdown">${VIEW_ICONS.markdown}<span>Markdown</span></button>
        <button type="button" id="view-preview" data-view="preview" aria-pressed="false" aria-controls="preview-pane" title="Preview">${VIEW_ICONS.preview}<span>Preview</span></button>
      </div>
      <div class="topbar-menu-wrap view-menu-wrap">
        <button type="button" class="view-menu-button" id="view-menu-button" aria-haspopup="menu" aria-expanded="false" aria-controls="view-menu" aria-label="View: Write" title="View and editing">${VIEW_ICONS.render}</button>
        <div class="topbar-menu view-menu" id="view-menu" role="menu" aria-label="View and editing" hidden>
          <button type="button" role="menuitemradio" data-view="render" aria-checked="true">${VIEW_ICONS.render}<span>Write</span></button>
          <button type="button" role="menuitemradio" data-view="markdown" aria-checked="false">${VIEW_ICONS.markdown}<span>Markdown</span></button>
          <button type="button" role="menuitemradio" data-view="preview" aria-checked="false">${VIEW_ICONS.preview}<span>Preview</span></button>
          <span class="topbar-menu-separator" role="separator"></span>
          <button type="button" role="menuitem" data-view-action="undo">${ICONS.undo}<span>Undo</span></button>
          <button type="button" role="menuitem" data-view-action="redo">${ICONS.redo}<span>Redo</span></button>
        </div>
      </div>
      <button type="button" class="mobile-settings-button" id="top-settings-button" aria-controls="settings" aria-expanded="false" aria-label="Settings">...</button>
      <div class="topbar-menu-wrap save-group">
        <button type="button" class="primary" id="save" disabled><span class="save-label-desktop">Save</span><span class="save-label-mobile">Save</span></button>
        <button type="button" class="save-visibility" id="save-visibility" data-visibility="draft" aria-haspopup="menu" aria-expanded="false" aria-controls="visibility-menu" aria-label="Visibility: Draft" title="Visibility when saved"><span class="save-visibility-icon">${ICONS.eyeOff}</span><span class="save-visibility-label" id="save-visibility-label">Draft</span>${ICONS.chevron}</button>
        <div class="topbar-menu visibility-menu" id="visibility-menu" role="menu" aria-label="Visibility when saved" hidden>
          <button type="button" role="menuitemradio" data-visibility="draft" aria-checked="true">${ICONS.eyeOff}<span><strong>Draft</strong><small>Visible only in the editor</small></span></button>
          <button type="button" role="menuitemradio" data-visibility="public" aria-checked="false">${ICONS.eye}<span><strong>Public</strong><small>Appears on the site when saved</small></span></button>
        </div>
      </div>
    </div>
  </header>
  <nav class="formatbar" aria-label="Formatting">
    <div class="formatbar-inner">
      <span class="toolbar-group" aria-label="History">
        <button type="button" data-format="undo" title="Undo" aria-label="Undo">${ICONS.undo}</button>
        <button type="button" data-format="redo" title="Redo" aria-label="Redo">${ICONS.redo}</button>
      </span>
      <span class="divider"></span>
      <span class="toolbar-group" aria-label="Inline formatting">
        <button type="button" data-format="bold" title="Bold" aria-label="Bold">${ICONS.bold}</button>
        <button type="button" data-format="italic" title="Italic" aria-label="Italic">${ICONS.italic}</button>
      </span>
      <span class="divider" id="insert-divider-before"></span>
      <span class="toolbar-group" id="insert-toolbar-group" aria-label="Insert">
        <button type="button" id="toolbar-technical" aria-controls="technical-tools" aria-expanded="false" aria-label="Insert content" title="Insert content">${ICONS.insert}<span class="insert-label">Insert</span></button>
      </span>

      <button type="button" id="format-more" aria-controls="secondary-format" aria-expanded="false" aria-label="Show more formatting" title="Show more formatting">${ICONS.more}<span class="format-more-label">More</span></button>
      <div class="secondary-format" id="secondary-format">
      <span class="divider" id="insert-divider-after"></span>
      <span class="toolbar-group" aria-label="More formatting">
        <button type="button" data-format="strike" title="Strikethrough" aria-label="Strikethrough">${ICONS.strike}<span class="format-label">Strikethrough</span></button>
        <button type="button" data-format="code" title="Inline code" aria-label="Inline code">${ICONS.code}<span class="format-label">Code</span></button>
        <button type="button" data-format="link" title="Link" aria-label="Link">${ICONS.link}<span class="format-label">Link</span></button>
      </span>
      <span class="divider"></span>
      <span class="toolbar-group" aria-label="Blocks">
        <button type="button" data-format="heading" title="Heading" aria-label="Heading">${ICONS.heading}<span class="format-label">Heading</span></button>
        <button type="button" data-format="quote" title="Quote" aria-label="Quote">${ICONS.quote}<span class="format-label">Quote</span></button>
        <button type="button" data-format="ul" title="Bulleted list" aria-label="Bulleted list">${ICONS.list}<span class="format-label">Bullets</span></button>
        <button type="button" data-format="ol" title="Numbered list" aria-label="Numbered list">${ICONS.orderedList}<span class="format-label">Numbered</span></button>
      </span>
      </div>
    </div>
    ${technicalInsertMarkup}
  </nav>
  <button type="button" class="settings-backdrop" id="settings-backdrop" aria-label="Close settings" hidden></button>
  <button type="button" class="arena-details-backdrop" id="arena-details-backdrop" aria-label="Close Are.na details" hidden></button>
  <main class="shell">
    <section class="writer">
      <article class="paper">
        <div class="draft-restore" id="draft-restore" hidden>
          <span id="draft-restore-text">There is an unsaved draft.</span>
          <button type="button" class="draft-restore-accept" id="draft-restore-accept">Restore</button>
          <button type="button" class="draft-restore-discard" id="draft-restore-discard">Discard</button>
        </div>
        <textarea class="title-input" id="title" rows="2" placeholder="Title (required)"></textarea>
        <input class="subtitle-input" id="summary" type="text" placeholder="Add a subtitle…" />
        ${projectEditorMarkup}
        <textarea class="body-input" id="body" placeholder="Start writing an article…"></textarea>
        <textarea class="markdown-input" id="markdown-canvas" aria-label="Document Markdown" spellcheck="false" hidden></textarea>
      </article>
      <section class="preview-pane" id="preview-pane" aria-label="Preview" hidden>
        <div class="preview-toolbar">
          <div class="preview-format" role="group" aria-label="Preview format">
            <button type="button" id="preview-rendered" data-preview-format="rendered" aria-pressed="true">Rendered</button>
            <button type="button" id="preview-html" data-preview-format="html" aria-pressed="false">HTML</button>
          </div>
          <span class="preview-status" id="preview-status" role="status" aria-live="polite"></span>
          <button type="button" class="preview-retry" id="preview-retry" hidden>Retry</button>
          <button type="button" class="preview-split" id="preview-split" aria-pressed="false" title="Edit and preview side by side">${ICONS.columns}<span>Split view</span></button>
        </div>
        <div class="preview-frame-stack" id="preview-frame-stack">
          <iframe class="preview-frame" id="preview-frame" title="Article preview" sandbox="allow-scripts allow-same-origin"></iframe>
          <iframe class="preview-frame preview-frame-buffer" id="preview-frame-buffer" title="Article preview" sandbox="allow-scripts allow-same-origin"></iframe>
        </div>
        <pre class="preview-html-source" id="preview-html-source" aria-label="Rendered HTML" tabindex="0" hidden><code></code></pre>
      </section>
    </section>
  </main>
  <aside class="settings" id="settings" hidden>
      <div class="settings-header">
        <h2 id="settings-title">Properties</h2>
        <div class="settings-header-actions">
          <button type="button" class="settings-close" id="settings-close" aria-label="Close settings">&times;</button>
        </div>
      </div>
      <section class="settings-group" id="settings-group-publication" aria-labelledby="settings-group-publication-title">
      <h3 class="settings-group-title" id="settings-group-publication-title">Publication</h3>
      <label class="field" id="notebook-field">
        <span>Destination</span>
        <select id="notebook"></select>
      </label>
      <label class="field slug-field" id="slug-field" hidden>
        <span>Path</span>
        <span class="slug-control">
          <input id="slug" type="text" readonly />
          <button type="button" class="slug-copy" id="copy-slug" aria-label="Copy path" title="Copy path" hidden>${ICONS.copy}</button>
        </span>
      </label>
      <label class="field">
        <span>Date</span>
        <input id="date" type="date" />
      </label>
      <section class="publication-section" id="publication-section">
        <h3>Status</h3>
        <p class="publication-message" id="publication-visibility">Unpublished</p>
        <p class="publication-message" id="publication-message" role="status">Save when you are ready to keep your changes.</p>
        <a class="publication-link" id="publication-link" href="#" target="_blank" rel="noopener" hidden>Open post ↗</a>
      </section>
      </section>
      <section class="settings-group" id="settings-group-metadata" aria-labelledby="settings-group-metadata-title">
      <h3 class="settings-group-title" id="settings-group-metadata-title">Metadata</h3>
      <label class="field" id="tags-field">
        <span>Tags</span>
        <input id="tags" type="text" placeholder="essays, politics" />
      </label>
      <label class="field" id="writing-type-field" hidden>
        <span>Writing type</span>
        <select id="writing-type">
          <option value="personal">Short personal post</option>
          <option value="essay">Essay</option>
          <option value="technical">Technical post</option>
        </select>
      </label>
      <label class="check" id="pinned-field" hidden>
        <span class="check-label">Pin to homepage</span>
        <input id="pinned" type="checkbox" />
      </label>
      <div class="photo-fields" id="photo-fields" hidden>
        <label class="field">
          <span>Image</span>
          <input id="image" type="text" placeholder="/uploads/2026/07/photo.jpg" />
        </label>
        <button type="button" class="image-delete-button" id="delete-image" hidden>${ICONS.trash}<span>Delete image</span></button>
        <img class="photo-preview" id="photo-preview" alt="" />
      </div>
      <label class="field" id="image-alt-field">
        <span>Alt text</span>
        <input id="image-alt" type="text" placeholder="Describe the image" />
      </label>
      <label class="field" id="caption-field">
        <span>Caption</span>
        <input id="caption" type="text" placeholder="Optional caption" />
      </label>
      </section>
      <details class="settings-group settings-advanced" id="settings-advanced">
      <summary class="settings-group-title"><span>Advanced</span><span class="advanced-arena-badge" id="advanced-arena-badge" data-state="disabled" hidden>Are.na</span></summary>
      <label class="field">
        <span>Text size</span>
        <select id="editor-font-size">
          <option value="small">Small</option>
          <option value="medium">Medium</option>
          <option value="large">Large</option>
        </select>
      </label>

      <section class="notebook-channel-section" id="notebook-channel-section" hidden>
        <h3>Are.na</h3>
        <button type="button" class="notebook-channel-action" id="create-notebook-channel">Create channel from notebook</button>
        <p class="notebook-channel-status" id="notebook-channel-status">Sync visible published posts without creating duplicates.</p>
        <a class="notebook-channel-link" id="notebook-channel-link" href="#" target="_blank" rel="noopener" hidden>Open channel ↗</a>
      </section>
      <section class="arena-section" id="arena-section">
        <div class="arena-section-header">
          <h3>Are.na</h3>
          <button type="button" class="arena-status-chip" id="arena-status-chip" data-state="disabled" aria-haspopup="dialog" aria-controls="arena-details" title="View Are.na copy details"><span id="arena-status-label">Copying disabled</span></button>
        </div>
        <label class="check arena-toggle">
          <span class="check-label">Copy to Are.na</span>
          <input id="arena-enabled" type="checkbox" disabled />
        </label>
        <label class="arena-channel-field" id="arena-channel-field" hidden>
          <span>Channel</span>
          <select id="arena-channel" disabled>
            <option value="">Loading channels...</option>
          </select>
        </label>
        <p class="arena-helper" id="arena-helper">Publishing copies the title and full Markdown body.</p>
        <p class="arena-content-meta" id="arena-content-meta">Text block</p>
        <p class="arena-state-message" id="arena-state-message" aria-live="polite">Enable copying to keep this text on Are.na.</p>
        <p class="arena-last-synced" id="arena-last-synced"></p>
        <button type="button" class="arena-retry" id="arena-retry" hidden>Retry</button>
      </section>
      <div class="danger-zone" id="danger-zone" hidden>
        <h3>Danger zone</h3>
        <label class="check">
          <span class="check-label">Delete attached images</span>
          <input id="delete-attached-images" type="checkbox" />
        </label>
        <button type="button" class="danger-button" id="delete-page">${ICONS.trash}<span>Delete</span></button>
      </div>
      </details>
      <div class="utility">
        <input id="draft" type="checkbox" hidden />
        <input id="hidden" type="checkbox" aria-label="Visible" hidden />
        <input id="image-file" type="file" accept="image/*" hidden />
        <div class="path" id="path"></div>
      </div>
    </aside>
    <aside class="arena-details" id="arena-details" role="dialog" aria-modal="true" aria-labelledby="arena-details-title" hidden>
      <div class="arena-details-header">
        <h2 id="arena-details-title">Copy on Are.na</h2>
        <button type="button" class="arena-details-close" id="arena-details-close" aria-label="Close Are.na details">&times;</button>
      </div>
      <div class="arena-preview">
        <span class="arena-preview-type" id="arena-preview-type">Text block · Full Markdown</span>
        <h3 id="arena-preview-title">Untitled</h3>
        <p class="arena-preview-excerpt" id="arena-preview-excerpt"></p>
        <p class="arena-preview-meta" id="arena-preview-meta"></p>
      </div>
      <div class="arena-details-meta">
        <p class="arena-state-message" id="arena-details-state" aria-live="polite"></p>
        <p class="arena-source">Channel: <strong id="arena-details-channel">None selected</strong></p>
        <p class="arena-source">Original source: fbetancourt.work</p>
        <a class="arena-block-link" id="arena-block-link" href="#" target="_blank" rel="noopener" hidden>Open text block on Are.na ↗</a>
        <button type="button" class="arena-details-retry" id="arena-details-retry" hidden>Retry</button>
      </div>
  </aside>
  ${technicalEditorMarkup}
  <script src="${siteAssetUrl("js/sound.js")}" defer></script>
  <script src="${EDITOR_CORE_URL}"></script>
  <link rel="stylesheet" href="${siteAssetUrl("css/block-editor.css")}" />
  <script src="${siteAssetUrl("js/block-editor.js")}"></script>
  <script>
    (function () {
      var params = new URLSearchParams(window.location.search);
      var mode = params.get("mode") || "new";
      var editorController = ${JSON.stringify(editorController)};
      var postFormat = params.get("format") || "";
      var editorTemplate = params.get("template") || "";
      var theme = params.get("theme") === "light" ? "light" : "dark";
      var grayscale = params.get("grayscale") === "true";
      var siteOrigin = params.get("site") || ${JSON.stringify(SITE_ORIGIN)};
      var apiBase = ${JSON.stringify(apiBase || "/api")};
      var editorCore = window.EditorCore.create({ apiBase: apiBase, siteOrigin: siteOrigin });
      var request = editorCore.request;
      var postJson = editorCore.postJson;
      var notebookPathForContent = editorCore.notebookPathForContent;
      var slugify = editorCore.slugify;
      var today = editorCore.today;
      var waitForPublicState = editorCore.waitForPublicState;
      var sourcePath = params.get("path") || "";
      var sourceIdentity = sourcePath;
      var preferredNotebook = params.get("notebook") || "content/posts";
      var frontMatter = {};
      var savedUrl = "";
      var slugTouched = false;
      var editorSizeStorageKey = "authorEditorFontSize";
      var viewModeStorageKey = "authorEditorViewMode";
      var notebookCacheStorageKey = "authorNotebooksCacheV2";
      var draftStorageKey = "authorWritingDraftV1";
      var draftMaxAgeMs = 24 * 60 * 60 * 1000;
      var draftSaveTimer = 0;
      var localDraftSnapshot = null;
      var noticeTimer = 0;
      var allowExit = false;
      var lastSaveLabel = "";
      var quietStatusMessages = {
        Loading: true,
        Saving: true,
        Saved: true,
        Deleting: true,
        "Deleting image": true,
        "New post": true,
        "New book": true,
      };
      var activeViewMode = "render";
      var blockEditor = null;
      var loadedBodySource = null;
      var savedSnapshot = null;
      var saveInProgress = false;
      var saveFailed = false;
      var arenaChannels = [];
      var arenaProfile = null;
      var arenaState = {
        state: "disabled",
        blockId: "",
        connectionId: "",
        blockUrl: "",
        blocks: [],
        lastSyncedAt: "",
        error: "",
      };
      var bodyHistory = [];
      var bodyHistoryIndex = -1;
      var restoringBodyHistory = false;
      var publicationRedirectNotebook = "";
      var typingViewportStates = new WeakMap();
      var formatSelection = null;
      var caretMirror = null;
      var caretMarker = null;
      var els = {
        status: document.getElementById("status"),
        notice: document.getElementById("editor-notice"),
        draftRestore: document.getElementById("draft-restore"),
        draftRestoreText: document.getElementById("draft-restore-text"),
        draftRestoreAccept: document.getElementById("draft-restore-accept"),
        draftRestoreDiscard: document.getElementById("draft-restore-discard"),
        savedPill: document.getElementById("saved-pill"),
        formatbar: document.querySelector(".formatbar"),
        writer: document.querySelector(".writer"),
        paper: document.querySelector(".paper"),
        back: document.getElementById("back"),
        title: document.getElementById("title"),
        body: document.getElementById("body"),
        markdownCanvas: document.getElementById("markdown-canvas"),
        settings: document.getElementById("settings"),
        settingsBackdrop: document.getElementById("settings-backdrop"),
        settingsTitle: document.getElementById("settings-title"),
        topSettingsButton: document.getElementById("top-settings-button"),
        settingsClose: document.getElementById("settings-close"),
        insertDividerBefore: document.getElementById("insert-divider-before"),
        insertToolbarGroup: document.getElementById("insert-toolbar-group"),
        insertDividerAfter: document.getElementById("insert-divider-after"),
        toolbarImage: document.getElementById("toolbar-image"),
        toolbarSidenote: document.getElementById("toolbar-sidenote"),
        notebookField: document.getElementById("notebook-field"),
        notebook: document.getElementById("notebook"),
        slugField: document.getElementById("slug-field"),
        slug: document.getElementById("slug"),
        copySlug: document.getElementById("copy-slug"),
        date: document.getElementById("date"),
        tagsField: document.getElementById("tags-field"),
        tags: document.getElementById("tags"),
        writingTypeField: document.getElementById("writing-type-field"),
        writingType: document.getElementById("writing-type"),
        pinnedField: document.getElementById("pinned-field"),
        pinned: document.getElementById("pinned"),
        photoFields: document.getElementById("photo-fields"),
        image: document.getElementById("image"),
        deleteImage: document.getElementById("delete-image"),
        imageAltField: document.getElementById("image-alt-field"),
        imageAlt: document.getElementById("image-alt"),
        captionField: document.getElementById("caption-field"),
        caption: document.getElementById("caption"),
        photoPreview: document.getElementById("photo-preview"),
        editorFontSize: document.getElementById("editor-font-size"),
        viewRender: document.getElementById("view-render"),
        viewMarkdown: document.getElementById("view-markdown"),
        viewPreview: document.getElementById("view-preview"),
        viewMenuButton: document.getElementById("view-menu-button"),
        viewMenu: document.getElementById("view-menu"),
        saveVisibility: document.getElementById("save-visibility"),
        saveVisibilityLabel: document.getElementById("save-visibility-label"),
        visibilityMenu: document.getElementById("visibility-menu"),
        saveRetry: document.getElementById("save-retry"),
        settingsAdvanced: document.getElementById("settings-advanced"),
        advancedArenaBadge: document.getElementById("advanced-arena-badge"),
        summary: document.getElementById("summary"),
        draft: document.getElementById("draft"),
        hidden: document.getElementById("hidden"),
        publicationVisibility: document.getElementById("publication-visibility"),
        publicationMessage: document.getElementById("publication-message"),
        publicationLink: document.getElementById("publication-link"),
        notebookChannelSection: document.getElementById("notebook-channel-section"),
        createNotebookChannel: document.getElementById("create-notebook-channel"),
        notebookChannelStatus: document.getElementById("notebook-channel-status"),
        notebookChannelLink: document.getElementById("notebook-channel-link"),
        arenaSection: document.getElementById("arena-section"),
        arenaEnabled: document.getElementById("arena-enabled"),
        arenaChannel: document.getElementById("arena-channel"),
        arenaChannelField: document.getElementById("arena-channel-field"),
        arenaStatusChip: document.getElementById("arena-status-chip"),
        arenaStatusLabel: document.getElementById("arena-status-label"),
        arenaContentMeta: document.getElementById("arena-content-meta"),
        arenaHelper: document.getElementById("arena-helper"),

        arenaStateMessage: document.getElementById("arena-state-message"),
        arenaLastSynced: document.getElementById("arena-last-synced"),
        arenaRetry: document.getElementById("arena-retry"),
        arenaDetails: document.getElementById("arena-details"),
        arenaDetailsBackdrop: document.getElementById("arena-details-backdrop"),
        arenaDetailsClose: document.getElementById("arena-details-close"),
        arenaPreviewTitle: document.getElementById("arena-preview-title"),
        arenaPreviewType: document.getElementById("arena-preview-type"),
        arenaPreviewExcerpt: document.getElementById("arena-preview-excerpt"),
        arenaPreviewMeta: document.getElementById("arena-preview-meta"),
        arenaDetailsState: document.getElementById("arena-details-state"),
        arenaDetailsChannel: document.getElementById("arena-details-channel"),
        arenaBlockLink: document.getElementById("arena-block-link"),
        arenaDetailsRetry: document.getElementById("arena-details-retry"),
        dangerZone: document.getElementById("danger-zone"),
        deleteAttachedImages: document.getElementById("delete-attached-images"),
        deletePage: document.getElementById("delete-page"),
        undo: document.querySelector('[data-format="undo"]'),
        redo: document.querySelector('[data-format="redo"]'),
        retryLoad: document.getElementById("retry-load"),
        save: document.getElementById("save"),
        imageFile: document.getElementById("image-file"),
        path: document.getElementById("path"),
      };

      ${projectEditorScript}
      var projectEditor = bindProjectEditor(markContentEdited, request, {
        title: function () { return els.title.value; },
        summary: function () { return els.summary.value; },
        tags: function () { return els.tags.value; },
        bodyEmpty: function () { return !editorBodyValue().trim(); },
        insert: function (markdown) { insertAtCursor(activeTextArea(), markdown); markContentEdited(); },
      });
      ${technicalEditorScript}
      boot();

      function boot() {
        document.body.dataset.theme = theme;
        document.body.dataset.editorKind = editorController.kind;
        document.body.classList.toggle("is-grayscale", grayscale);
        applyEditorSize(readEditorSize());
        applyViewMode(editorTemplate === "book" ? "markdown" : readViewMode());
        bind();
        syncSettingsState();
        syncWritingState();
        syncEditorKind();
        loadEditor();
      }

      function loadEditor() {
        savedSnapshot = null;
        localDraftSnapshot = null;
        saveInProgress = false;
        saveFailed = false;
        els.save.disabled = true;
        els.retryLoad.hidden = true;
        setSavePill("loading", "Loading");
        setStatus("Loading");
        var notebooksPromise = loadNotebooks();
        var contentPromise;

        if (mode === "edit") {
          notebooksPromise.catch(function () { return []; });
          contentPromise = loadExisting();
        } else {
          contentPromise = notebooksPromise.then(function () { setupNewPost(); });
        }

        contentPromise.then(function () {
          mountBlockEditor();
          savedSnapshot = currentSaveSnapshot();
          syncSavedState();
          els.save.disabled = false;
          if (!editorController.arenaEligible) return null;
          return loadArenaChannels().then(function () {
            if (mode === "edit") return loadArenaStatus();
            syncArenaUi();
            return null;
          }).catch(function (error) {
            els.arenaChannel.disabled = true;
            els.arenaEnabled.disabled = true;
            setArenaState({ state: "unavailable", error: error.message });
          });
        }).catch(function (error) {
          els.save.disabled = true;
          els.retryLoad.hidden = false;
          setStatus(error.message, true);
        });
      }

      function mountBlockEditor() {
        if (blockEditor || isPhotoEditor() || !window.BlockMarkdownEditor) return;
        blockEditor = window.BlockMarkdownEditor.create({
          parent: els.paper,
          value: loadedBodySource === null ? els.body.value : loadedBodySource,
          raw: activeViewMode === "markdown",
          onChange: function (value) { els.body.value = value; markContentEdited(); },
          onUpload: function () { els.imageFile.click(); },
          onPasteImage: function (files) { uploadImageFiles(files); },
          onPreview: function (value) { closeSettings(); previewTechnicalContent(value); },
        });
        document.body.classList.add("block-editor-ready");
        loadedBodySource = null;
        lastSaveLabel = "";
        applyViewMode(activeViewMode);
        resizeEditorFields();
        window.addEventListener("pagehide", function (event) { if (!event.persisted && blockEditor) blockEditor.destroy(); });
        els.imageFile.addEventListener("cancel", function () { blockEditor.cancelUpload(); });
      }

      function editorBodyValue() {
        return blockEditor ? blockEditor.value() : els.body.value;
      }

      function bind() {
        bindTechnicalTools();
        bindFormatTools();
        els.back.addEventListener("click", function () {
          if (!confirmDiscardChanges()) return;
          allowExit = true;
          window.close();
          window.history.back();
        });
        window.addEventListener("beforeunload", function (event) {
          if (allowExit || saveInProgress || !savedSnapshot) return;
          if (currentSaveSnapshot() === savedSnapshot) return;
          event.preventDefault();
          event.returnValue = "";
        });
        window.addEventListener("keydown", function (event) {
          if ((event.metaKey || event.ctrlKey) && (event.key === "s" || event.key === "S")) {
            event.preventDefault();
            if (!els.save.disabled) save();
          }
        });
        els.draftRestoreAccept.addEventListener("click", restoreStoredDraft);
        els.draftRestoreDiscard.addEventListener("click", function () {
          clearStoredDraft();
          els.draftRestore.hidden = true;
        });
        els.title.addEventListener("input", function () {
          syncGeneratedSlug();
          resizeTextareaAfterTyping(els.title);
          markContentEdited();
        });
        els.slug.addEventListener("input", function () {
          slugTouched = true;
          markContentEdited();
        });
        els.copySlug.addEventListener("click", function (event) {
          event.preventDefault();
          copyRoute();
        });
        els.notebook.addEventListener("change", function () {
          syncGeneratedSlug();
          syncPhotoEditor();
          markContentEdited();
        });
        els.writingType.addEventListener("change", markContentEdited);
        els.retryLoad.addEventListener("click", loadEditor);
        els.save.addEventListener("click", save);
        els.createNotebookChannel.addEventListener("click", createNotebookChannel);
        els.editorFontSize.addEventListener("change", function () {
          applyEditorSize(els.editorFontSize.value);
        });
        bindViewControls();
        bindVisibilityControl();
        els.saveRetry.addEventListener("click", function () {
          if (!els.save.disabled) save();
        });
        els.arenaStatusChip.addEventListener("click", openArenaDetails);
        els.arenaDetailsClose.addEventListener("click", closeArenaDetails);
        els.arenaDetailsBackdrop.addEventListener("click", closeArenaDetails);
        els.arenaRetry.addEventListener("click", retryArenaSync);
        els.arenaDetailsRetry.addEventListener("click", retryArenaSync);
        els.arenaEnabled.addEventListener("change", function () {
          els.arenaChannelField.hidden = !els.arenaEnabled.checked;
          selectFallbackArenaChannel();
          markContentEdited();
          syncArenaConfiguration();
        });
        els.arenaChannel.addEventListener("change", function () {
          markContentEdited();
          syncArenaConfiguration();
        });
        els.body.addEventListener("input", function () {
          if (!restoringBodyHistory) {
            recordBodyHistory();
          }
          resizeTextareaAfterTyping(els.body);
        });
        els.markdownCanvas.addEventListener("input", function () {
          syncFieldsFromMarkdown();
          resizeTextareaAfterTyping(els.markdownCanvas);
          markContentEdited();
        });
        [els.title, els.body, els.markdownCanvas].forEach(function (textarea) {
          textarea.addEventListener("beforeinput", rememberTypingViewport);
          textarea.addEventListener("blur", function () {
            typingViewportStates.delete(textarea);
          });
        });
        [els.title, els.summary, els.body, els.markdownCanvas].forEach(function (input) {
          input.addEventListener("focus", syncWritingState);
          input.addEventListener("blur", function () {
            window.setTimeout(syncWritingState, 0);
          });
        });
        [els.summary, els.date, els.tags, els.image, els.imageAlt, els.caption].forEach(function (input) {
          input.addEventListener("input", markContentEdited);
        });
        els.image.addEventListener("input", function () {
          updatePhotoPreview();
          syncDeleteControls();
        });
        els.deleteImage.addEventListener("click", deleteCurrentImage);
        els.deletePage.addEventListener("click", deleteCurrentPage);
        els.pinned.addEventListener("change", markContentEdited);
        els.hidden.addEventListener("change", function () {
          els.draft.checked = els.hidden.checked;
          markContentEdited();
        });
        window.addEventListener("resize", resizeEditorFields);
        window.addEventListener("keydown", function (event) {
          if (event.key === "Escape") {
            if (!els.arenaDetails.hidden) {
              closeArenaDetails();
              return;
            }
            if (!els.settings.hidden) {
              closeSettings();
            }
          }
        });
        els.topSettingsButton.addEventListener("click", function () {
          toggleSettings();
        });
        els.settingsClose.addEventListener("click", closeSettings);
        els.settingsBackdrop.addEventListener("click", closeSettings);
        els.toolbarImage.addEventListener("click", function () {
          restoreInsertSelection();
          els.imageFile.click();
        });
        els.toolbarSidenote.addEventListener("click", insertSidenoteSample);
        Array.from(document.querySelectorAll("[data-sidenote-tone]")).forEach(function (button) {
          button.addEventListener("click", function () {
            insertSidenoteTone(button.dataset.sidenoteTone);
          });
        });
        els.imageFile.addEventListener("change", uploadImage);
        [els.body, els.markdownCanvas].forEach(function (textarea) {
          textarea.addEventListener("paste", function (event) {
            if (blockEditor) return;
            var files = clipboardImageFiles(event.clipboardData);
            if (!files.length) return;
            event.preventDefault();
            uploadImageFiles(files);
          });
        });
        Array.from(document.querySelectorAll("[data-format]")).forEach(function (button) {
          button.addEventListener("click", function () {
            restoreInsertSelection();
            if (formatSelection) {
              var selection = formatSelection;
              closeFormatTools();
              selection.target.setSelectionRange(selection.start, selection.end);
            }
            applyFormat(button.dataset.format);
          });
        });
      }

      function closeFormatTools() {
        document.body.classList.remove("format-tools-open");
        var more = document.getElementById("format-more");
        more.setAttribute("aria-expanded", "false");
        more.setAttribute("aria-label", "Show more formatting");
        more.title = "Show more formatting";
        more.querySelector(".format-more-label").textContent = "More";
        formatSelection = null;
      }

      function bindFormatTools() {
        var more = document.getElementById("format-more");
        more.addEventListener("click", function () {
          if (document.body.classList.contains("format-tools-open")) {
            closeFormatTools();
            return;
          }
          closeTechnicalTools();
          var target = activeTextArea();
          formatSelection = { target: target, start: target.selectionStart, end: target.selectionEnd };
          document.body.classList.add("format-tools-open");
          more.setAttribute("aria-expanded", "true");
          more.setAttribute("aria-label", "Show less formatting");
          more.title = "Show less formatting";
          more.querySelector(".format-more-label").textContent = "Less";
        });
        ["pointerdown", "focusin"].forEach(function (type) {
          document.addEventListener(type, function (event) {
            if (!els.formatbar.contains(event.target)) closeFormatTools();
          });
        });
        document.addEventListener("keydown", function (event) {
          if (event.key === "Escape" && document.body.classList.contains("format-tools-open")) {
            closeFormatTools();
            more.focus({ preventScroll: true });
          }
        });
      }

      function loadNotebooks() {
        var cached = null;
        try {
          cached = JSON.parse(sessionStorage.getItem(notebookCacheStorageKey) || "null");
        } catch (error) {
          cached = null;
        }

        if (cached && cached.expiresAt > Date.now() && Array.isArray(cached.notebooks)) {
          renderNotebookOptions(cached.notebooks);
          request("/api/notebooks").then(cacheAndRenderNotebooks).catch(function () {});
          return Promise.resolve(cached.notebooks);
        }

        return request("/api/notebooks").then(cacheAndRenderNotebooks);
      }

      function cacheAndRenderNotebooks(payload) {
        var notebooks = payload.notebooks || [];
        renderNotebookOptions(notebooks);
        try {
          sessionStorage.setItem(notebookCacheStorageKey, JSON.stringify({
            expiresAt: Date.now() + 20000,
            notebooks: notebooks,
          }));
        } catch (error) {
          // Rendering remains available when session storage is blocked.
        }
        return notebooks;
      }

      function renderNotebookOptions(notebooks) {
        els.notebook.innerHTML = "";
        var preferredUrl = editorCore.adminNotebookUrl(preferredNotebook);
        var selectedNotebook = notebooks.find(function (notebook) { return notebook.path === preferredNotebook; })
          || notebooks.find(function (notebook) { return editorCore.adminNotebookUrl(notebook.path) === preferredUrl; });
        var projectPieceMatch = !selectedNotebook && String(preferredNotebook || "").match(/^content(?:_en|_es)?\\/proyectos-profesionales\\/([^/]+)$/);
        if (projectPieceMatch) {
          var synthetic = document.createElement("option");
          synthetic.value = preferredNotebook;
          synthetic.textContent = "Project: " + projectPieceMatch[1].replace(/[-_]+/g, " ");
          synthetic.selected = true;
          els.notebook.appendChild(synthetic);
        }
        notebooks.forEach(function (notebook) {
          var option = document.createElement("option");
          option.value = notebook.path;
          option.textContent = notebook.title;
          if (notebook === selectedNotebook) option.selected = true;
          els.notebook.appendChild(option);
        });
      }

      function loadArenaChannels() {
        return request("/api/arena-channels").then(function (payload) {
          arenaProfile = payload.profile || null;
          arenaChannels = payload.channels || [];
          var preferredId = String(frontMatter.arena_channel_id || els.arenaChannel.value || "");
          els.arenaChannel.innerHTML = "";

          var placeholderOption = document.createElement("option");
          placeholderOption.value = "";
          placeholderOption.textContent = "Choose a channel";
          els.arenaChannel.appendChild(placeholderOption);

          arenaChannels.forEach(function (channel) {
            var option = document.createElement("option");
            option.value = String(channel.id);
            option.textContent = channel.title;
            if (option.value === preferredId) {
              option.selected = true;
            }
            els.arenaChannel.appendChild(option);
          });

          if (preferredId && !arenaChannels.some(function (channel) { return String(channel.id) === preferredId; })) {
            var configuredOption = document.createElement("option");
            configuredOption.value = preferredId;
            configuredOption.textContent = "Configured channel (" + preferredId + ")";
            configuredOption.selected = true;
            els.arenaChannel.appendChild(configuredOption);
          }

          if (!arenaChannels.length) {
            els.arenaChannel.innerHTML = "";
            var emptyOption = document.createElement("option");
            emptyOption.value = "";
            emptyOption.textContent = "No channels available";
            els.arenaChannel.appendChild(emptyOption);
            els.arenaChannel.disabled = true;
            els.arenaEnabled.disabled = true;
            setArenaState({
              state: "unavailable",
              error: "Crea un canal en Are.na antes de activar la copia.",
            });
            return payload;
          }

          els.arenaChannel.disabled = false;
          els.arenaEnabled.disabled = false;
          els.arenaChannel.value = preferredId || String(arenaChannels[0].id);
          syncSavedState();
          return payload;
        });
      }

      function selectFallbackArenaChannel() {
        if (!els.arenaEnabled.checked || els.arenaChannel.value || !arenaChannels.length) return;
        els.arenaChannel.value = String(arenaChannels[0].id);
      }

      function loadArenaStatus() {
        if (!editorController.arenaEligible || !sourcePath) {
          setArenaState({ state: "disabled" });
          return Promise.resolve();
        }
        setArenaState({ state: "checking", error: "" });
        return request("/api/arena-status?path=" + encodeURIComponent(sourcePath)).then(function (payload) {
          setArenaState(payload);
        }).catch(function (error) {
          setArenaState({ state: "error", error: error.message });
        });
      }

      function setArenaState(next) {
        arenaState = Object.assign({}, arenaState, next || {});
        syncArenaUi();
      }

      function syncArenaConfiguration() {
        if (!els.arenaEnabled.checked) {
          setArenaState({ state: "disabled", error: "" });
          return;
        }
        selectFallbackArenaChannel();
        if (!els.arenaChannel.value) {
          setArenaState({ state: "error", error: "Choose a channel de Are.na." });
          return;
        }
        setArenaState({ state: "pending", error: "" });
      }

      function syncArenaAfterSave() {
        if (!isArenaEligible()) return Promise.resolve(null);
        syncArenaConfiguration();
        var hasMappedBlock = hasArenaMapping();
        if (!sourcePath || (!els.arenaEnabled.checked && !hasMappedBlock)) {
          return Promise.resolve(null);
        }
        selectFallbackArenaChannel();
        if (els.arenaEnabled.checked && !els.arenaChannel.value) {
          return Promise.resolve(null);
        }

        setArenaState({ state: "syncing", error: "" });
        return postJson("/api/sync-arena", { path: sourcePath }).then(function (payload) {
          var result = payload.arena || {};
          if (result.kind === "images") {
            frontMatter.arena_blocks = (result.blocks || []).map(function (block) {
              var mapping = {
                src: String(block.src || ""),
                block_id: String(block.blockId || ""),
              };
              if (block.connectionId) mapping.connection_id = String(block.connectionId);
              return mapping;
            });
          } else if (result.blockId) {
            frontMatter.arena_block_id = String(result.blockId);
          }
          if (result.kind === "images") {
            delete frontMatter.arena_connection_id;
          } else if (result.connectionId) {
            frontMatter.arena_connection_id = String(result.connectionId);
          } else {
            delete frontMatter.arena_connection_id;
          }
          setArenaState(result);
          if (result.state === "pending") {
            var syncedSnapshot = savedSnapshot;
            window.setTimeout(function () {
              if (arenaState.state === "pending" && savedSnapshot === syncedSnapshot && currentSaveSnapshot() === savedSnapshot) {
                loadArenaStatus();
              }
            }, 1500);
          }
          return result;
        }).catch(function (error) {
          setArenaState({ state: "error", error: error.message });
          return null;
        });
      }

      function retryArenaSync() {
        if (!savedSnapshot || currentSaveSnapshot() !== savedSnapshot) {
          setArenaState({ state: "pending", error: "Guarda primero los cambios del blog." });
          return;
        }
        syncArenaAfterSave();
      }

      function currentArenaChannelTitle() {
        var id = String(els.arenaChannel.value || "");
        var channel = arenaChannels.find(function (item) { return String(item.id) === id; });
        if (channel) return channel.title;
        var option = els.arenaChannel.options[els.arenaChannel.selectedIndex];
        return option ? option.textContent : "None selected";
      }

      function arenaContentPreview() {
        if (isPhotoEditor()) {
          var galleryCount = Array.isArray(frontMatter.images) && frontMatter.images.length
            ? frontMatter.images.length
            : (els.image.value.trim() ? 1 : 0);
          var details = [els.imageAlt.value.trim(), els.caption.value.trim()].filter(Boolean);
          return {
            excerpt: details.join(" · "),
            imageCount: galleryCount,
          };
        }
        var content = String(els.body.value || "").replace(/\\r\\n/g, "\\n").trim();
        var excerpt = content.replace(/^#\\s+[^\\n]+\\n+/, "").slice(0, 360).trim();
        var words = content ? content.split(/\\s+/).filter(Boolean).length : 0;
        return {
          content: content,
          excerpt: excerpt + (content.length > excerpt.length ? "…" : ""),
          characters: content.length,
          minutes: Math.max(1, Math.ceil(words / 200)),
        };
      }

      function formatArenaDate(value) {
        if (!value) return "";
        var date = new Date(value);
        if (Number.isNaN(date.getTime())) return "";
        return date.toLocaleString("en-US", {
          timeZone: "America/Mexico_City",
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
      }

      function syncArenaUi() {
        var preview = arenaContentPreview();
        els.arenaChannelField.hidden = !els.arenaEnabled.checked;
        var photo = isPhotoEditor();
        var hasMappedBlock = hasArenaMapping();
        var imageLabel = preview.imageCount === 1 ? "1 image" : preview.imageCount + " images";
        var blogSaved = Boolean(sourcePath && savedSnapshot && currentSaveSnapshot() === savedSnapshot && !saveInProgress && !saveFailed);
        var state = arenaState.state || "disabled";
        var labels = {
          disabled: "Copying disabled",
          unavailable: "Unavailable",
          paused: "Copying paused",
          checking: "Checking",
          pending: "Copy pending",
          syncing: "Copying",
          synced: "Copy updated",
          error: "Are.na error",
        };
        var messages = {
          disabled: hasMappedBlock
            ? (blogSaved ? "The block remains on Are.na outside the channel." : "Save to remove the copy from the channel.")
            : (photo ? "Enable copying to keep these images on Are.na." : "Enable copying to keep this text on Are.na."),
          unavailable: arenaState.error || "Are.na is unavailable.",
          paused: hasMappedBlock
            ? (blogSaved ? "The draft does not appear in the Are.na channel." : "Save to remove the draft from the channel.")
            : "Drafts are not copied to Are.na.",
          checking: photo ? "Checking images on Are.na." : "Checking the text block on Are.na.",
          pending: arenaState.error || (!blogSaved
            ? (photo ? "Publish to copy the images." : "Publish to copy the full content.")
            : (hasMappedBlock
              ? (photo ? "Are.na is processing the images." : "Are.na is processing the text block.")
              : (photo ? "Publish to copy the images." : "Publish to copy the full content."))),
          syncing: photo ? "Copying saved images to Are.na." : "Copying saved Markdown to Are.na.",
          synced: photo ? "Images match the blog." : "The text block matches the blog.",
          error: arenaState.error || "Unable to update Are.na.",
        };

        els.arenaHelper.textContent = photo
          ? "Publishing copies each image with its title, alt text, and caption."
          : "Publishing copies the title and full Markdown body.";
        els.arenaContentMeta.textContent = photo
          ? imageLabel + " · pie · alt"
          : "Text block · " + preview.characters.toLocaleString("en-US") + " characters";
        els.arenaStatusChip.dataset.state = state;
        els.arenaStatusLabel.textContent = labels[state] || labels.disabled;
        els.advancedArenaBadge.dataset.state = state;
        els.advancedArenaBadge.textContent = "Are.na · " + (labels[state] || labels.disabled).toLowerCase();
        els.advancedArenaBadge.hidden = !isArenaEligible() || !(els.arenaEnabled.checked || hasMappedBlock || state === "error");
        els.arenaStateMessage.textContent = messages[state] || messages.disabled;
        els.arenaLastSynced.textContent = arenaState.lastSyncedAt
          ? "Last copied: " + formatArenaDate(arenaState.lastSyncedAt)
          : "";
        els.arenaRetry.hidden = state !== "error";
        els.arenaDetailsRetry.hidden = state !== "error";

        els.arenaPreviewTitle.textContent = els.title.value.trim() || "Untitled";
        els.arenaPreviewType.textContent = photo ? "Image block · Full file" : "Text block · Full Markdown";
        els.arenaPreviewExcerpt.textContent = preview.excerpt || (photo ? "Alt text and caption appear here." : "Saved text appears here.");
        els.arenaPreviewMeta.textContent = photo
          ? imageLabel + " · title · caption · alt"
          : preview.characters.toLocaleString("en-US") + " characters · " + preview.minutes + " min read";
        els.arenaDetailsState.textContent = messages[state] || messages.disabled;
        els.arenaDetailsChannel.textContent = currentArenaChannelTitle();
        els.arenaBlockLink.hidden = !arenaState.blockUrl;
        if (arenaState.blockUrl) {
          els.arenaBlockLink.href = arenaState.blockUrl;
        }
        els.arenaBlockLink.textContent = photo ? "Open image on Are.na ↗" : "Open text block on Are.na ↗";
      }

      function openArenaDetails() {
        closeSettings();
        syncArenaUi();
        els.arenaDetails.hidden = false;
        els.arenaDetailsBackdrop.hidden = false;
        els.arenaDetailsClose.focus();
        syncSheetLock();
        if (sourcePath && savedSnapshot && currentSaveSnapshot() === savedSnapshot) {
          loadArenaStatus();
        }
      }

      function closeArenaDetails() {
        els.arenaDetails.hidden = true;
        els.arenaDetailsBackdrop.hidden = true;
        syncSheetLock();
      }

      function isBookEditor() {
        return editorTemplate === "book" || /^content(?:_en)?\\/books\\/|^content_es\\/libros\\//.test(sourceIdentity);
      }

      function bookTemplateBody() {
        return [
          "# ",
          "",
          "**Author:** ",
          "**Progress:** 0%",
          "**My rating:** ",
          "",
          "## My review",
          "",
        ].join("\\n");
      }

      function bookBodyWithProgressSyntax(value) {
        var body = String(value || "");
        if (/^\\*\\*(?:Progress|Progreso):\\*\\*/mi.test(body)) return body;

        var storedProgress = Number(frontMatter.book_progress);
        var progress = Number.isFinite(storedProgress) && storedProgress >= 0 && storedProgress <= 100
          ? storedProgress + "%"
          : frontMatter.book_status === "read"
            ? "100%"
            : frontMatter.book_status === "to-read"
              ? "0%"
              : "not set";
        var progressLine = "**Progress:** " + progress;
        var statusPattern = /^\\*\\*(?:Status|Estado):\\*\\*.*$/mi;

        if (statusPattern.test(body)) {
          return body.replace(statusPattern, progressLine);
        }

        var authorPattern = /^\\*\\*(?:Author|Autor):\\*\\*.*$/mi;
        if (authorPattern.test(body)) {
          return body.replace(authorPattern, function (line) {
            return line + "\\n" + progressLine;
          });
        }

        return progressLine + "\\n" + body;
      }

      function setupNewPost() {
        els.notebookField.hidden = false;
        els.title.value = "";
        els.summary.value = "";
        els.body.value = isBookEditor() ? bookTemplateBody() : "";
        els.tags.value = isBookEditor() ? "book" : "";
        els.writingType.value = "personal";
        els.pinned.checked = false;
        slugTouched = false;
        els.slug.value = "";
        syncGeneratedSlug();
        syncRouteControls(false);
        els.date.value = today();
        els.image.value = "";
        els.imageAlt.value = "";
        els.caption.value = "";
        els.draft.checked = true;
        els.hidden.checked = false;
        els.arenaEnabled.checked = false;
        els.arenaChannelField.hidden = true;
        setArenaState({
          state: "disabled",
          blockId: "",
          connectionId: "",
          blockUrl: "",
          lastSyncedAt: "",
          error: "",
        });
        savedSnapshot = currentSaveSnapshot();
        saveInProgress = false;
        saveFailed = false;
        setStatus(isBookEditor() ? "New book" : "New post");
        setPublicationState("idle", "Save when you are ready to keep your changes.");
        resetBodyHistory();
        syncSavedState();
        syncPhotoEditor();
        syncDeleteControls();
        resizeEditorFields();
        syncMarkdownFromFields();
        offerDraftRestore();
        focusEditorStart();
      }

      function loadExisting() {
        return request("/api/page?path=" + encodeURIComponent(sourcePath)).then(function (payload) {
          sourcePath = payload.path || sourcePath;
          sourceIdentity = payload.sourceIdentity || sourcePath;
          frontMatter = payload.frontMatter || {};
          if (isProject()) projectEditor.load(frontMatter);
          if (isProjectPiece()) projectEditor.loadPiece(frontMatter);
          savedUrl = payload.url || "";
          els.notebookField.hidden = true;
          els.title.value = frontMatter.title || "";
          els.slug.value = savedUrl || routeFromPath(sourcePath);
          syncRouteControls(true);
          els.date.value = frontMatter.date || today();
          els.tags.value = (frontMatter.tags || []).join(", ");
          els.writingType.value = frontMatter.technical === true ? "technical" : frontMatter.essay === true ? "essay" : "personal";
          els.pinned.checked = frontMatter.pinned === true;
          els.summary.value = frontMatter.summary || frontMatter.description || "";
          els.image.value = frontMatter.image || "";
          els.imageAlt.value = frontMatter.image_alt || "";
          els.caption.value = frontMatter.caption || "";
          els.hidden.checked = frontMatter.draft !== true && frontMatter.hidden !== true;
          els.draft.checked = els.hidden.checked;
          els.arenaEnabled.checked = frontMatter.arena_enabled === true;
          els.arenaChannelField.hidden = !els.arenaEnabled.checked;
          if (frontMatter.arena_channel_id) {
            var loadingChannel = document.createElement("option");
            loadingChannel.value = String(frontMatter.arena_channel_id);
            loadingChannel.textContent = "Configured channel";
            els.arenaChannel.appendChild(loadingChannel);
            els.arenaChannel.value = String(frontMatter.arena_channel_id);
          }
          setArenaState({
            state: frontMatter.arena_enabled === true ? "checking" : "disabled",
            blockId: String(frontMatter.arena_block_id || frontMatter.arena_blocks?.[0]?.block_id || ""),
            blockUrl: (frontMatter.arena_block_id || frontMatter.arena_blocks?.[0]?.block_id)
              ? "https://www.are.na/block/" + (frontMatter.arena_block_id || frontMatter.arena_blocks[0].block_id)
              : "",
            connectionId: String(frontMatter.arena_connection_id || ""),
            blocks: (frontMatter.arena_blocks || []).map(function (block) {
              return {
                src: String(block.src || ""),
                blockId: String(block.block_id || ""),
                connectionId: String(block.connection_id || ""),
                blockUrl: block.block_id ? "https://www.are.na/block/" + block.block_id : "",
              };
            }),
            lastSyncedAt: "",
            error: "",
          });
          loadedBodySource = isBookEditor() ? bookBodyWithProgressSyntax(payload.body || "") : payload.body || "";
          els.body.value = loadedBodySource;
          els.path.textContent = payload.path || "";
          savedSnapshot = currentSaveSnapshot();
          saveInProgress = false;
          saveFailed = false;
          setStatus("Editing " + (payload.path || ""));
          resetBodyHistory();
          syncSavedState();
          syncPhotoEditor();
          syncEditorKind();
          syncDeleteControls();
          setPublicationState(frontMatter.draft === true ? "draft" : "saved", frontMatter.draft === true
            ? "This content is still a draft."
            : "Changes match the saved version.");
          resizeEditorFields();
          syncMarkdownFromFields();
          offerDraftRestore();
          focusEditorStart();
        });
      }

      function save() {
        if (activeViewMode === "markdown") {
          syncFieldsFromMarkdown();
        }
        if (!ensureTitleBeforeSave()) {
          return;
        }
        els.draft.checked = els.hidden.checked;
        selectFallbackArenaChannel();
        syncGeneratedSlug();
        publicationRedirectNotebook = editorController.notebook
          ? (sourcePath ? sourcePath.slice(0, sourcePath.lastIndexOf("/")) : els.notebook.value)
          : (mode === "edit" ? notebookPathForContent(sourcePath) : els.notebook.value);
        els.save.disabled = true;
        setStatus("Saving");
        setPublicationState("saving", "Saving changes to GitHub.");

        var action = mode === "edit" ? saveExisting() : createPost();

        action.then(function (result) {
          assertPersistedState(result);
          if (result.frontMatter) frontMatter = result.frontMatter;
          savedUrl = result.url || savedUrl;
          sourcePath = result.path || sourcePath;
          els.path.textContent = sourcePath;
          mode = "edit";
          els.notebookField.hidden = true;
          els.slug.value = savedUrl || routeFromPath(sourcePath);
          syncRouteControls(true);
          savedSnapshot = currentSaveSnapshot();
          clearStoredDraft();
          setStatus("Saved");
          setPublicationState("saved", result.changed === false ? "The saved version already matches." : "Saved to GitHub.");
          syncDeleteControls();
          if (isArenaEligible() && (els.arenaEnabled.checked || hasArenaMapping())) {
            return syncArenaAfterSave();
          }
          return true;
        }).then(function (arenaSaved) {
          if (arenaSaved === null && els.arenaEnabled.checked) {
            throw new Error(arenaState.error || "Are.na needs a retry.");
          }
          // Product contract: GitHub -> Are.na -> Notebook. Code deployment is unrelated.
          redirectToNotebook();
        }).catch(function (error) {
          setStatus(error.message, true);
          setPublicationState("error", error.message);
        }).finally(function () {
          els.save.disabled = false;
        });
      }

      function createPost() {
        var payload = {
          notebook: els.notebook.value,
          title: els.title.value,
          slug: els.slug.value,
          date: els.date.value,
          tags: els.tags.value,
          summary: els.summary.value,
          draft: !els.hidden.checked,
          hidden: !els.hidden.checked,
          arenaEnabled: isArenaEligible() && els.arenaEnabled.checked,
          arenaChannelId: isArenaEligible() && els.arenaEnabled.checked ? els.arenaChannel.value : "",
          body: isPhotoEditor() && els.image.value ? editorBodyValue() : (editorBodyValue() || "# " + els.title.value + "\\n"),
        };

        if (isPhotoEditor()) {
          Object.assign(payload, photoPayload());
          if (!payload.body && payload.image) {
            payload.body = "";
          }
        }

        if (isProject()) {
          Object.assign(payload, projectEditor.read());
          payload.body = editorBodyValue();
        }
        if (isProjectPiece()) {
          Object.assign(payload, projectEditor.readPiece());
          payload.body = editorBodyValue();
        }
        if (isWritingPost()) {
          payload.essay = els.writingType.value === "essay";
          payload.technical = els.writingType.value === "technical";
          payload.pinned = els.pinned.checked;
        }
        return postJson("/api/create-post", payload);
      }

      function saveExisting() {
        var nextFrontMatter = Object.assign({}, frontMatter, {
          title: els.title.value,
          date: els.date.value,
        });

        if (isProject()) Object.assign(nextFrontMatter, projectEditor.read());
        if (isProjectPiece()) Object.assign(nextFrontMatter, projectEditor.readPiece());
        if (isWritingPost()) {
          nextFrontMatter.essay = els.writingType.value === "essay";
          nextFrontMatter.technical = els.writingType.value === "technical";
          nextFrontMatter.pinned = els.pinned.checked;
        }

        if (!els.hidden.checked) {
          nextFrontMatter.draft = true;
        } else {
          nextFrontMatter.draft = null;
        }

        if (!els.hidden.checked) {
          nextFrontMatter.hidden = true;
        } else {
          nextFrontMatter.hidden = null;
        }

        if (isArenaEligible()) {
          if (els.arenaEnabled.checked) {
            nextFrontMatter.arena_enabled = true;
            if (els.arenaChannel.value) {
              nextFrontMatter.arena_channel_id = String(els.arenaChannel.value);
            }
          } else {
            if (frontMatter.arena_enabled === true || hasArenaMapping()) {
              nextFrontMatter.arena_enabled = false;
            } else {
              nextFrontMatter.arena_enabled = null;
              nextFrontMatter.arena_channel_id = null;
            }
          }
        }

        if (editorController.notebook) {
          nextFrontMatter.description = els.summary.value;
        } else {
          nextFrontMatter.summary = els.summary.value;
          nextFrontMatter.tags = splitTags(els.tags.value);
        }

        if (isPhotoEditor()) {
          var photo = photoPayload();
          if (photo.image) {
            nextFrontMatter.image = photo.image;
            nextFrontMatter.image_alt = photo.imageAlt || els.title.value;
          } else {
            delete nextFrontMatter.image;
            delete nextFrontMatter.image_alt;
          }
          if (photo.caption) {
            nextFrontMatter.caption = photo.caption;
          } else {
            delete nextFrontMatter.caption;
          }
        }

        return postJson("/api/save-page", {
          path: sourcePath,
          frontMatter: nextFrontMatter,
          body: editorBodyValue(),
        }).then(function (result) {
          frontMatter = result.frontMatter || nextFrontMatter;
          return result;
        });
      }

      function assertPersistedState(result) {
        var persisted = result && result.frontMatter;
        if (!persisted) return;
        var expectedDraft = !els.hidden.checked;
        var expectedHidden = !els.hidden.checked;
        if ((persisted.draft === true) !== expectedDraft) {
          throw new Error("GitHub saved the file, but the publication status differs.");
        }
        if ((persisted.hidden === true) !== expectedHidden) {
          throw new Error("GitHub saved the file, but the visibility differs.");
        }
      }

      function createNotebookChannel() {
        if (!editorController.notebook || !sourcePath) return;
        els.createNotebookChannel.disabled = true;
        els.createNotebookChannel.textContent = "Syncing notebook…";
        els.notebookChannelStatus.textContent = "Preparing the channel and copying published posts.";

        postJson("/api/create-notebook-channel", { path: sourcePath }).then(function (result) {
          var channel = result.channel || {};
          frontMatter.arena_channel_id = String(channel.id || "");
          if (channel.slug) frontMatter.arena_channel_slug = channel.slug;
          if (channel.url) frontMatter.arena_channel_url = channel.url;
          els.notebookChannelStatus.textContent = result.failures && result.failures.length
            ? result.synced + "/" + result.total + " posts synced; " + result.failures.length + " need a retry."
            : result.synced + "/" + result.total + " posts synced.";
          els.createNotebookChannel.textContent = "Sync notebook to Are.na";
          els.notebookChannelLink.hidden = !channel.url;
          if (channel.url) els.notebookChannelLink.href = channel.url;
        }).catch(function (error) {
          els.notebookChannelStatus.textContent = error.message;
          els.createNotebookChannel.textContent = "Retry notebook sync";
        }).finally(function () {
          els.createNotebookChannel.disabled = false;
        });
      }

      function setPublicationState(state, message) {
        els.publicationMessage.dataset.state = state;
        els.publicationMessage.textContent = message || "";
      }

      function verifyDeletedPublication(result) {
        if (!result || !result.deletedUrl) return Promise.resolve(result);
        var publicUrl = editorCore.publicContentUrl(result.deletedUrl);
        setPublicationState("deploying", "Deleted from GitHub. Waiting for the public URL to return 404.");
        return waitForPublicState(publicUrl, { exists: false }).then(function () {
          setPublicationState("public", "The public URL now returns 404.");
          return result;
        });
      }

      function redirectToNotebook() {
        allowExit = true;
        window.location.assign(editorCore.adminNotebookUrl(publicationRedirectNotebook));
      }

      var IMAGE_EXTENSION_BY_MIME = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/gif": ".gif",
        "image/webp": ".webp",
        "image/svg+xml": ".svg",
      };
      var IMAGE_MIME_BY_EXTENSION = {
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".png": "image/png",
        ".gif": "image/gif",
        ".webp": "image/webp",
        ".svg": "image/svg+xml",
      };

      function clipboardImageFiles(clipboardData) {
        if (!clipboardData) return [];
        var fromItems = [];
        var items = clipboardData.items || [];
        for (var i = 0; i < items.length; i += 1) {
          var item = items[i];
          if (!item || item.kind !== "file") continue;
          var file = item.getAsFile && item.getAsFile();
          var type = String((file && file.type) || item.type || "").toLowerCase();
          if (file && type.indexOf("image/") === 0) fromItems.push(file);
        }
        if (fromItems.length) return fromItems;
        var files = [];
        var list = clipboardData.files || [];
        for (var j = 0; j < list.length; j += 1) {
          var candidate = list[j];
          if (candidate && String(candidate.type || "").toLowerCase().indexOf("image/") === 0) {
            files.push(candidate);
          }
        }
        return files;
      }

      function normalizeImageUploadName(file, dataUrl) {
        var dataMatch = String(dataUrl || "").match(/^data:([^;]+);base64,/i);
        var mime = (dataMatch ? dataMatch[1] : String((file && file.type) || "")).toLowerCase();
        var canonicalExt = IMAGE_EXTENSION_BY_MIME[mime] || "";
        var rawName = String((file && file.name) || "").trim();
        if (!canonicalExt) return rawName || "pasted-image";
        var extMatch = rawName.toLowerCase().match(/\\.[a-z0-9]+$/);
        var base = extMatch ? rawName.slice(0, -extMatch[0].length) : rawName;
        var asciiBase = (base.normalize ? base.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "") : base).replace(/[^a-z0-9]+/gi, "");
        if (!asciiBase) base = "pasted-image";
        var ext = extMatch && IMAGE_MIME_BY_EXTENSION[extMatch[0]] === mime ? extMatch[0] : canonicalExt;
        return base + ext;
      }

      function uploadImageFile(file) {
        if (!file) return Promise.resolve();
        return new Promise(function (resolve, reject) {
          var reader = new FileReader();
          reader.onerror = function () {
            if (blockEditor) blockEditor.cancelUpload();
            setStatus("Unable to read the image. Try again.", true);
            reject(new Error("Unable to read the image. Try again."));
          };
          reader.onload = function () {
            var dataUrl = String(reader.result || "");
            var uploadName = normalizeImageUploadName(file, dataUrl);
            var alt = els.imageAlt.value || els.title.value || uploadName.replace(/\\.[^.]+$/, "");
            setStatus("Uploading image…");
            postJson("/api/upload-image", {
              name: uploadName,
              alt: alt,
              caption: els.caption.value,
              data: dataUrl,
            }).then(function (result) {
              if (isPhotoEditor()) {
                els.image.value = result.url;
                if (!els.imageAlt.value) {
                  els.imageAlt.value = alt;
                }
                if (!els.summary.value && els.caption.value) {
                  els.summary.value = els.caption.value;
                }
                updatePhotoPreview();
                markContentEdited();
                setStatus("Cover image set to " + result.url);
                resolve(result);
                return;
              }

              insertAtCursor(activeTextArea(), result.markdown + "\\n");
              setStatus("Image added " + result.url);
              resolve(result);
            }).catch(function (error) {
              if (blockEditor) blockEditor.cancelUpload();
              setStatus(error.message, true);
              reject(error);
            });
          };
          reader.readAsDataURL(file);
        });
      }

      function uploadImageFiles(files) {
        return Array.prototype.slice.call(files || []).reduce(function (chain, file) {
          return chain.then(function () {
            return uploadImageFile(file);
          });
        }, Promise.resolve()).catch(function () {});
      }

      function uploadImage() {
        var file = els.imageFile.files && els.imageFile.files[0];
        if (!file) return;
        uploadImageFile(file).catch(function () {}).finally(function () {
          els.imageFile.value = "";
        });
      }

      function nextSidenoteId(markdown) {
        var number = 1;
        while (new RegExp("\\\\[\\\\^note-" + number + "\\\\]").test(markdown)) number += 1;
        return "note-" + number;
      }

      function insertSidenoteSample() {
        restoreInsertSelection();
        var target = activeTextArea();
        var cursor = Math.max(0, Math.min(target.selectionEnd || 0, target.value.length));
        var id = nextSidenoteId(target.value);
        var reference = "[^" + id + "]";
        var sample = "**Human judgment** can be _situated_ and {{green|visible}}, {{blue|linked}}, or {{amber|contested}}.";
        var separator = target.value.endsWith("\\n\\n") ? "" : (target.value.endsWith("\\n") ? "\\n" : "\\n\\n");
        var nextValue = target.value.slice(0, cursor) + reference + target.value.slice(cursor);
        nextValue += separator + "[^" + id + "]: " + sample + "\\n";

        if (target === els.body) recordBodyHistory();
        target.value = nextValue;
        resizeTextarea(target);
        if (target === els.markdownCanvas) {
          syncFieldsFromMarkdown();
          markContentEdited();
        } else {
          recordBodyHistory();
        }

        var nextCursor = cursor + reference.length;
        target.focus({ preventScroll: true });
        target.selectionStart = target.selectionEnd = nextCursor;
        setStatus("Example sidenote inserted");
      }

      function insertSidenoteTone(tone) {
        if (!["green", "blue", "amber"].includes(tone)) return;
        restoreInsertSelection();
        wrapSelection("{{" + tone + "|", "}}");
        setStatus("Note color inserted");
      }

      function insertAtCursor(textarea, text) {
        if (blockEditor) { blockEditor.insertMarkdown(text); return; }
        if (textarea === els.body) {
          recordBodyHistory();
        }
        var start = textarea.selectionStart || 0;
        var end = textarea.selectionEnd || 0;
        var value = textarea.value;
        var prefix = value.slice(0, start);
        var suffix = value.slice(end);
        var insert = (prefix && !prefix.endsWith("\\n") ? "\\n\\n" : "") + text;
        textarea.value = prefix + insert + suffix;
        textarea.focus({ preventScroll: true });
        textarea.selectionStart = textarea.selectionEnd = (prefix + insert).length;
        resizeTextarea(textarea);
        if (textarea === els.markdownCanvas) {
          syncFieldsFromMarkdown();
          markContentEdited();
          return;
        }
        recordBodyHistory();
      }

      function activeTextArea() {
        return activeViewMode === "markdown" ? els.markdownCanvas : els.body;
      }

      function applyFormat(format) {
        if (blockEditor) { blockEditor.format(format); return; }
        if (format === "undo") {
          if (activeViewMode === "markdown") {
            document.execCommand("undo");
            syncFieldsFromMarkdown();
            return;
          }
          undoBody();
          return;
        }
        if (format === "redo") {
          if (activeViewMode === "markdown") {
            document.execCommand("redo");
            syncFieldsFromMarkdown();
            return;
          }
          redoBody();
          return;
        }
        if (format === "bold") {
          wrapSelection("**", "**");
          return;
        }
        if (format === "italic") {
          wrapSelection("_", "_");
          return;
        }
        if (format === "strike") {
          wrapSelection("~~", "~~");
          return;
        }
        if (format === "code") {
          wrapSelection(String.fromCharCode(96), String.fromCharCode(96));
          return;
        }
        if (format === "heading") {
          prefixCurrentLine("## ");
          return;
        }
        if (format === "quote") {
          prefixCurrentLine("> ");
          return;
        }
        if (format === "ul") {
          prefixCurrentLine("- ");
          return;
        }
        if (format === "ol") {
          prefixCurrentLine("1. ");
          return;
        }
        if (format === "link") {
          wrapSelection("[", "](https://)");
          return;
        }
        setStatus("Use Markdown for " + format);
      }

      function wrapSelection(before, after) {
        var textarea = activeTextArea();
        if (textarea === els.body) {
          recordBodyHistory();
        }
        var start = textarea.selectionStart || 0;
        var end = textarea.selectionEnd || 0;
        var selected = textarea.value.slice(start, end) || "text";
        replaceTextRange(textarea, start, end, before + selected + after, start + before.length, start + before.length + selected.length);
        resizeTextarea(textarea);
        if (textarea === els.markdownCanvas) {
          syncFieldsFromMarkdown();
          markContentEdited();
          return;
        }
        recordBodyHistory();
      }

      function prefixCurrentLine(prefix) {
        var textarea = activeTextArea();
        if (textarea === els.body) {
          recordBodyHistory();
        }
        var cursor = textarea.selectionStart || 0;
        var lineStart = textarea.value.lastIndexOf("\\n", cursor - 1) + 1;
        replaceTextRange(textarea, lineStart, lineStart, prefix, cursor + prefix.length, cursor + prefix.length);
        resizeTextarea(textarea);
        if (textarea === els.markdownCanvas) {
          syncFieldsFromMarkdown();
          markContentEdited();
          return;
        }
        recordBodyHistory();
      }

      function replaceTextRange(textarea, start, end, text, selectionStart, selectionEnd) {
        textarea.value = textarea.value.slice(0, start) + text + textarea.value.slice(end);
        textarea.focus({ preventScroll: true });
        textarea.selectionStart = selectionStart;
        textarea.selectionEnd = selectionEnd;
      }

      function resetBodyHistory() {
        bodyHistory = [bodySnapshot()];
        bodyHistoryIndex = 0;
        updateHistoryButtons();
      }

      function bodySnapshot() {
        return {
          value: els.body.value,
          selectionStart: els.body.selectionStart || 0,
          selectionEnd: els.body.selectionEnd || 0,
        };
      }

      function recordBodyHistory() {
        var snapshot = bodySnapshot();
        var current = bodyHistory[bodyHistoryIndex];
        if (current && current.value === snapshot.value && current.selectionStart === snapshot.selectionStart && current.selectionEnd === snapshot.selectionEnd) {
          updateHistoryButtons();
          syncSavedState();
          return;
        }
        bodyHistory = bodyHistory.slice(0, bodyHistoryIndex + 1);
        bodyHistory.push(snapshot);
        bodyHistoryIndex = bodyHistory.length - 1;
        updateHistoryButtons();
        markContentEdited();
      }

      function restoreBodySnapshot(snapshot) {
        restoringBodyHistory = true;
        els.body.value = snapshot.value;
        els.body.focus({ preventScroll: true });
        els.body.selectionStart = snapshot.selectionStart;
        els.body.selectionEnd = snapshot.selectionEnd;
        restoringBodyHistory = false;
        resizeTextarea(els.body);
        updateHistoryButtons();
        markContentEdited();
      }

      function undoBody() {
        if (bodyHistoryIndex <= 0) {
          return;
        }
        bodyHistoryIndex -= 1;
        restoreBodySnapshot(bodyHistory[bodyHistoryIndex]);
      }

      function redoBody() {
        if (bodyHistoryIndex >= bodyHistory.length - 1) {
          return;
        }
        bodyHistoryIndex += 1;
        restoreBodySnapshot(bodyHistory[bodyHistoryIndex]);
      }

      function updateHistoryButtons() {
        els.undo.disabled = bodyHistoryIndex <= 0;
        els.redo.disabled = bodyHistoryIndex >= bodyHistory.length - 1;
      }

      function toggleSettings() {
        if (els.settings.hidden) {
          openSettings();
          return;
        }
        closeSettings();
      }

      function openSettings() {
        if (document.activeElement && typeof document.activeElement.blur === "function") {
          document.activeElement.blur();
        }
        els.settings.hidden = false;
        els.settingsBackdrop.hidden = false;
        syncSettingsState();
      }

      function closeSettings() {
        els.settings.hidden = true;
        els.settingsBackdrop.hidden = true;
        syncSettingsState();
      }

      function syncSettingsState() {
        var open = !els.settings.hidden;
        document.body.classList.toggle("settings-open", open);
        els.writer.toggleAttribute("inert", open);
        els.formatbar.toggleAttribute("inert", open);
        els.writer.setAttribute("aria-hidden", String(open));
        els.formatbar.setAttribute("aria-hidden", String(open));
        els.topSettingsButton.setAttribute("aria-expanded", String(open));
        els.topSettingsButton.setAttribute("aria-label", open ? "Close settings" : "Settings");
        syncSheetLock();
      }

      function syncSheetLock() {
        document.documentElement.classList.toggle("sheet-open", !els.settings.hidden || !els.arenaDetails.hidden || technicalPreview.open);
      }

      function syncWritingState() {
        var active = document.activeElement;
        document.body.classList.toggle("is-writing", active === els.title || active === els.summary || active === els.body || active === els.markdownCanvas);
      }

      function readViewMode() {
        try {
          return normalizeViewMode(window.localStorage.getItem(viewModeStorageKey));
        } catch (error) {
          return "render";
        }
      }

      function normalizeViewMode(value) {
        return value === "markdown" ? "markdown" : "render";
      }

      function applyViewMode(value, shouldFocus) {
        if (blockEditor) {
          activeViewMode = normalizeViewMode(value);
          blockEditor.setRaw(activeViewMode === "markdown");
          els.paper.classList.remove("markdown-mode");
          els.title.hidden = false;
          els.summary.hidden = false;
          els.body.hidden = true;
          els.markdownCanvas.hidden = true;
          syncViewControls();
          try { window.localStorage.setItem(viewModeStorageKey, activeViewMode); } catch (error) {}
          if (shouldFocus) blockEditor.focus();
          return;
        }
        if (shouldFocus) {
          var previousTextarea = activeTextArea();
          var scrollOwner = typingScrollOwner(previousTextarea);
          var scrollPosition = readScrollPosition(scrollOwner);
          var windowScrollX = window.scrollX;
          var windowScrollY = window.scrollY;
          var body = stripMatchingTitle(els.body.value, els.title.value).trimStart();
          var bodyOffset = Math.max(0, previousTextarea.value.lastIndexOf(body));
          var selectionStart = Math.max(0, previousTextarea.selectionStart - bodyOffset);
          var selectionEnd = Math.max(0, previousTextarea.selectionEnd - bodyOffset);
        }
        var viewMode = normalizeViewMode(value);
        if (activeViewMode === "markdown" && viewMode !== "markdown") {
          syncFieldsFromMarkdown();
        }
        activeViewMode = viewMode;
        els.paper.classList.toggle("markdown-mode", viewMode === "markdown");
        els.title.hidden = viewMode === "markdown";
        els.summary.hidden = viewMode === "markdown";
        els.body.hidden = viewMode === "markdown";
        els.markdownCanvas.hidden = viewMode !== "markdown";
        syncViewControls();
        if (viewMode === "markdown") {
          syncMarkdownFromFields();
          resizeTextarea(els.markdownCanvas);
        } else {
          resizeEditorFields();
        }
        try {
          window.localStorage.setItem(viewModeStorageKey, viewMode);
        } catch (error) {
          // localStorage can be unavailable in private or restricted contexts.
        }
        if (shouldFocus) {
          window.requestAnimationFrame(function () {
            var textarea = activeTextArea();
            var offset = Math.max(0, textarea.value.lastIndexOf(body));
            textarea.focus({ preventScroll: true });
            textarea.setSelectionRange(offset + selectionStart, offset + selectionEnd);
            writeScrollPosition(scrollOwner, scrollPosition.left, scrollPosition.top);
            if (!isDocumentScrollOwner(scrollOwner)) {
              window.scrollTo({ left: windowScrollX, top: windowScrollY, behavior: "auto" });
            }
          });
        }
      }

      function syncViewControls() {
        var previewOpen = inlinePreview.open;
        var splitActive = previewOpen && isPreviewSplitActive();
        var current = previewOpen ? "preview" : activeViewMode;
        var names = { render: "Write", markdown: "Markdown", preview: "Preview" };
        var icons = { render: '${VIEW_ICONS.render}', markdown: '${VIEW_ICONS.markdown}', preview: '${VIEW_ICONS.preview}' };
        document.body.classList.toggle("view-preview", previewOpen);
        document.body.classList.toggle("preview-split-active", splitActive);
        document.body.dataset.editorView = current;
        [els.viewRender, els.viewMarkdown, els.viewPreview].forEach(function (button) {
          var view = button.dataset.view;
          var pressed = view === "preview" ? previewOpen : view === activeViewMode && (!previewOpen || splitActive);
          button.setAttribute("aria-pressed", String(pressed));
        });
        Array.from(els.viewMenu.querySelectorAll("[data-view]")).forEach(function (item) {
          item.setAttribute("aria-checked", String(item.dataset.view === current));
        });
        if (els.viewMenuButton.dataset.view !== current) {
          els.viewMenuButton.dataset.view = current;
          els.viewMenuButton.innerHTML = icons[current];
        }
        els.viewMenuButton.setAttribute("aria-label", "Vista: " + names[current]);
        syncPreviewPane();
      }

      function selectView(view, shouldFocus) {
        closeTopbarMenus();
        restoreInsertSelection();
        closeFormatTools();
        if (view === "preview") {
          if (editorController.notebook) return;
          if (inlinePreview.open && isPreviewSplitActive()) {
            closeInlinePreview(true);
            return;
          }
          openInlinePreview();
          return;
        }
        var keepPreview = inlinePreview.open && isPreviewSplitActive();
        var restoreTop = null;
        if (inlinePreview.open && !keepPreview) restoreTop = closeInlinePreview(false);
        applyViewMode(view, shouldFocus !== false);
        if (restoreTop !== null) {
          window.requestAnimationFrame(function () { window.scrollTo(0, restoreTop); });
        }
        if (keepPreview) schedulePreviewRefresh(true);
      }

      function cycleView() {
        var order = editorController.notebook ? ["render", "markdown"] : ["render", "markdown", "preview"];
        var current = inlinePreview.open ? "preview" : activeViewMode;
        var next = order[(order.indexOf(current) + 1) % order.length];
        if (current === "preview") {
          var top = closeInlinePreview(false);
          applyViewMode(next, true);
          if (top !== null) window.requestAnimationFrame(function () { window.scrollTo(0, top); });
          return;
        }
        selectView(next);
      }

      function bindViewControls() {
        [els.viewRender, els.viewMarkdown, els.viewPreview].forEach(function (button) {
          button.addEventListener("click", function () { selectView(button.dataset.view); });
        });
        bindTopbarMenu(els.viewMenuButton, els.viewMenu);
        Array.from(els.viewMenu.querySelectorAll("[data-view]")).forEach(function (item) {
          item.addEventListener("click", function () { selectView(item.dataset.view); });
        });
        Array.from(els.viewMenu.querySelectorAll("[data-view-action]")).forEach(function (item) {
          item.addEventListener("click", function () {
            closeTopbarMenus();
            applyFormat(item.dataset.viewAction);
            if (blockEditor && !inlinePreview.open) blockEditor.focus();
          });
        });
        document.addEventListener("pointerdown", function (event) {
          if (!event.target.closest || !event.target.closest(".topbar-menu-wrap")) closeTopbarMenus();
        });
        window.addEventListener("keydown", function (event) {
          if ((event.metaKey || event.ctrlKey) && event.altKey && event.code === "KeyP") {
            event.preventDefault();
            cycleView();
          }
        });
        bindInlinePreview();
      }

      function focusEditorStart() {
        window.setTimeout(function () {
          if (blockEditor) { if (els.title.value.trim()) blockEditor.focus(); else els.title.focus(); return; }
          if (activeViewMode === "markdown") {
            els.markdownCanvas.focus();
            if (isBookEditor() && mode === "new" && !els.title.value.trim() && els.markdownCanvas.value.indexOf("# ") === 0) {
              els.markdownCanvas.setSelectionRange(2, 2);
            }
            return;
          }
          if (els.title.value.trim()) {
            els.body.focus();
            return;
          }
          els.title.focus();
        }, 0);
      }

      function syncMarkdownFromFields() {
        if (blockEditor) { blockEditor.setDocument(loadedBodySource === null ? els.body.value : loadedBodySource); loadedBodySource = null; return; }
        if (activeViewMode !== "markdown") {
          return;
        }
        els.markdownCanvas.value = markdownFromFields();
        resizeTextarea(els.markdownCanvas);
      }

      function markdownFromFields() {
        var parts = [];
        var title = els.title.value.trim();
        var summary = els.summary.value.trim();
        var body = stripMatchingTitle(els.body.value, title).trimStart();

        if (title) {
          parts.push("# " + title);
        }
        if (summary) {
          parts.push(summary.split("\\n").map(function (line) {
            return "> " + line;
          }).join("\\n"));
        }
        if (body) {
          parts.push(body);
        }

        return parts.join("\\n\\n");
      }

      function stripMatchingTitle(value, title) {
        var body = String(value || "").replace(/\\r\\n/g, "\\n");
        var cleanTitle = title.trim().toLowerCase();
        if (!cleanTitle) return body;

        var lines = body.split("\\n");
        var first = (lines[0] || "").trim().replace(/^#\\s+/, "").trim().toLowerCase();
        if (first !== cleanTitle) {
          return body;
        }

        lines.shift();
        while (lines[0] !== undefined && !lines[0].trim()) {
          lines.shift();
        }
        return lines.join("\\n");
      }

      function syncFieldsFromMarkdown() {
        if (blockEditor) return;
        var parsed = parseMarkdownCanvas(els.markdownCanvas.value);
        els.title.value = parsed.title;
        els.summary.value = parsed.summary;
        els.body.value = parsed.body;
        syncGeneratedSlug();
        resizeEditorFields();
      }

      function parseMarkdownCanvas(value) {
        var lines = String(value || "").replace(/\\r\\n/g, "\\n").split("\\n");
        var index = 0;
        var title = "";
        var summaryLines = [];

        while (index < lines.length && !lines[index].trim()) {
          index += 1;
        }

        var titleMatch = (lines[index] || "").match(/^#\\s+(.+)$/);
        if (titleMatch) {
          title = titleMatch[1].trim();
          index += 1;
        }

        while (index < lines.length && !lines[index].trim()) {
          index += 1;
        }

        while (index < lines.length && /^> ?/.test(lines[index])) {
          summaryLines.push(lines[index].replace(/^> ?/, ""));
          index += 1;
        }

        while (index < lines.length && !lines[index].trim()) {
          index += 1;
        }

        return {
          title: title,
          summary: summaryLines.join("\\n").trim(),
          body: lines.slice(index).join("\\n").trimStart(),
        };
      }

      function readEditorSize() {
        try {
          return normalizeEditorSize(window.localStorage.getItem(editorSizeStorageKey));
        } catch (error) {
          return "small";
        }
      }

      function normalizeEditorSize(value) {
        return ["small", "medium", "large"].indexOf(value) === -1 ? "small" : value;
      }

      function applyEditorSize(value) {
        var size = normalizeEditorSize(value);
        document.body.dataset.editorSize = size;
        els.editorFontSize.value = size;
        try {
          window.localStorage.setItem(editorSizeStorageKey, size);
        } catch (error) {
          // localStorage can be unavailable in private or restricted contexts.
        }
        resizeEditorFields();
      }

      function resizeEditorFields() {
        window.requestAnimationFrame(function () {
          updateTopbarHeight();
          resizeTextarea(els.title);
          resizeTextarea(els.body);
        });
      }

      function updateTopbarHeight() {
        var topbar = document.querySelector(".topbar");
        if (!topbar) {
          return;
        }
        document.documentElement.style.setProperty("--topbar-height", topbar.getBoundingClientRect().height + "px");
      }

      function resizeTextarea(textarea) {
        var scrollOwner = typingScrollOwner(textarea);
        var scrollPosition = readScrollPosition(scrollOwner);
        var windowScrollX = window.scrollX;
        var windowScrollY = window.scrollY;
        textarea.style.height = "auto";
        textarea.style.height = textarea.scrollHeight + "px";
        writeScrollPosition(scrollOwner, scrollPosition.left, scrollPosition.top);
        if (!isDocumentScrollOwner(scrollOwner)) {
          window.scrollTo({ left: windowScrollX, top: windowScrollY, behavior: "auto" });
        }
      }

      function rememberTypingViewport(event) {
        var textarea = event.currentTarget;
        if (document.activeElement !== textarea) return;
        var scrollOwner = typingScrollOwner(textarea);
        var scrollPosition = readScrollPosition(scrollOwner);
        var viewport = writingViewport(scrollOwner);
        typingViewportStates.set(textarea, {
          scrollOwner: scrollOwner,
          scrollLeft: scrollPosition.left,
          scrollTop: scrollPosition.top,
          windowScrollX: window.scrollX,
          windowScrollY: window.scrollY,
          ownerWidth: scrollOwner.clientWidth,
          ownerHeight: scrollOwner.clientHeight,
          width: viewport.width,
          height: viewport.height,
          top: viewport.top,
          bottom: viewport.bottom,
        });
      }

      function resizeTextareaAfterTyping(textarea) {
        var previous = typingViewportStates.get(textarea);
        typingViewportStates.delete(textarea);
        resizeTextarea(textarea);
        if (!previous || document.activeElement !== textarea) return;

        var scrollOwner = typingScrollOwner(textarea);
        if (scrollOwner !== previous.scrollOwner) return;
        if (scrollOwner.clientWidth !== previous.ownerWidth || scrollOwner.clientHeight !== previous.ownerHeight) return;

        if (!isDocumentScrollOwner(scrollOwner) && (
          window.scrollX !== previous.windowScrollX || window.scrollY !== previous.windowScrollY
        )) {
          window.scrollTo({ left: previous.windowScrollX, top: previous.windowScrollY, behavior: "auto" });
        }

        var viewport = writingViewport(scrollOwner);
        if (
          Math.abs(viewport.width - previous.width) > 1 ||
          Math.abs(viewport.height - previous.height) > 1 ||
          Math.abs(viewport.top - previous.top) > 1 ||
          Math.abs(viewport.bottom - previous.bottom) > 1
        ) {
          return;
        }

        var caret = textareaCaretBounds(textarea);
        if (!caret) return;
        var currentScroll = readScrollPosition(scrollOwner);
        var scrollDelta = currentScroll.top - previous.scrollTop;
        var caretTopAtPreviousScroll = caret.top + scrollDelta;
        var caretBottomAtPreviousScroll = caret.bottom + scrollDelta;
        var caretIsVisible = caretTopAtPreviousScroll >= previous.top && caretBottomAtPreviousScroll <= previous.bottom;
        var nextScrollTop = previous.scrollTop;

        if (!caretIsVisible) {
          var viewportCenter = (previous.top + previous.bottom) / 2;
          var caretCenter = (caretTopAtPreviousScroll + caretBottomAtPreviousScroll) / 2;
          nextScrollTop = previous.scrollTop + caretCenter - viewportCenter;
        }

        nextScrollTop = Math.max(0, Math.min(maximumScrollTop(scrollOwner), nextScrollTop));
        if (currentScroll.left !== previous.scrollLeft || Math.abs(currentScroll.top - nextScrollTop) > 0.5) {
          writeScrollPosition(scrollOwner, previous.scrollLeft, nextScrollTop);
        }
      }

      function typingScrollOwner(textarea) {
        var element = textarea.parentElement;
        while (element && element !== document.body) {
          var overflowY = window.getComputedStyle(element).overflowY;
          if (/^(auto|scroll|overlay)$/.test(overflowY) && element.scrollHeight > element.clientHeight + 1) {
            return element;
          }
          element = element.parentElement;
        }
        return document.scrollingElement || document.documentElement;
      }

      function isDocumentScrollOwner(scrollOwner) {
        return scrollOwner === document.scrollingElement || scrollOwner === document.documentElement || scrollOwner === document.body;
      }

      function readScrollPosition(scrollOwner) {
        if (isDocumentScrollOwner(scrollOwner)) {
          return { left: window.scrollX, top: window.scrollY };
        }
        return { left: scrollOwner.scrollLeft, top: scrollOwner.scrollTop };
      }

      function writeScrollPosition(scrollOwner, left, top) {
        if (isDocumentScrollOwner(scrollOwner)) {
          window.scrollTo({ left: left, top: top, behavior: "auto" });
          return;
        }
        scrollOwner.scrollTo({ left: left, top: top, behavior: "auto" });
      }

      function maximumScrollTop(scrollOwner) {
        return Math.max(0, scrollOwner.scrollHeight - scrollOwner.clientHeight);
      }

      function writingViewport(scrollOwner) {
        var visualViewport = window.visualViewport;
        var top = visualViewport ? visualViewport.offsetTop : 0;
        var width = visualViewport ? visualViewport.width : window.innerWidth;
        var height = visualViewport ? visualViewport.height : window.innerHeight;
        var bottom = top + height;
        var topbar = document.querySelector(".topbar");
        var topbarRect = topbar ? topbar.getBoundingClientRect() : null;
        var topbarPosition = topbar ? window.getComputedStyle(topbar).position : "";
        if (topbarRect && (topbarPosition === "fixed" || topbarPosition === "sticky") && topbarRect.top <= top + 1) {
          top = Math.min(bottom, Math.max(top, topbarRect.bottom));
        }
        var formatbarRect = els.formatbar.getBoundingClientRect();
        if (window.getComputedStyle(els.formatbar).position === "sticky" && formatbarRect.top <= top + 1) {
          top = Math.min(bottom, Math.max(top, formatbarRect.bottom));
        }
        if (window.getComputedStyle(els.formatbar).position === "fixed" && formatbarRect.bottom >= bottom - 1) {
          bottom = Math.max(top, Math.min(bottom, formatbarRect.top));
        }
        if (!isDocumentScrollOwner(scrollOwner)) {
          var ownerRect = scrollOwner.getBoundingClientRect();
          var ownerTop = ownerRect.top + scrollOwner.clientTop;
          var ownerBottom = ownerTop + scrollOwner.clientHeight;
          top = Math.max(top, ownerTop);
          bottom = Math.max(top, Math.min(bottom, ownerBottom));
        }
        return { width: width, height: height, top: top, bottom: bottom };
      }

      function textareaCaretBounds(textarea) {
        var position = textarea.selectionEnd;
        if (typeof position !== "number") return null;
        ensureCaretMirror();

        var styles = window.getComputedStyle(textarea);
        [
          "boxSizing", "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth",
          "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "fontFamily", "fontSize",
          "fontStyle", "fontVariant", "fontWeight", "fontStretch", "lineHeight", "letterSpacing",
          "wordSpacing", "tabSize", "textAlign", "textIndent", "textTransform", "direction",
          "whiteSpace", "wordBreak", "overflowWrap",
        ].forEach(function (property) {
          caretMirror.style[property] = styles[property];
        });
        caretMirror.style.width = textarea.getBoundingClientRect().width + "px";
        caretMirror.replaceChildren(document.createTextNode(textarea.value.slice(0, position)), caretMarker);
        caretMarker.textContent = textarea.value.slice(position, position + 1) || ".";

        var textareaRect = textarea.getBoundingClientRect();
        var mirrorRect = caretMirror.getBoundingClientRect();
        var markerRect = caretMarker.getBoundingClientRect();
        var lineHeight = parseFloat(styles.lineHeight);
        if (!Number.isFinite(lineHeight)) lineHeight = markerRect.height || parseFloat(styles.fontSize) * 1.2;
        var top = textareaRect.top + (markerRect.top - mirrorRect.top) - textarea.scrollTop;
        return { top: top, bottom: top + lineHeight };
      }

      function ensureCaretMirror() {
        if (caretMirror) return;
        caretMirror = document.createElement("div");
        caretMirror.setAttribute("aria-hidden", "true");
        caretMirror.style.position = "fixed";
        caretMirror.style.top = "0";
        caretMirror.style.left = "-100000px";
        caretMirror.style.height = "auto";
        caretMirror.style.minHeight = "0";
        caretMirror.style.maxHeight = "none";
        caretMirror.style.overflow = "hidden";
        caretMirror.style.visibility = "hidden";
        caretMirror.style.pointerEvents = "none";
        caretMarker = document.createElement("span");
        document.body.appendChild(caretMirror);
      }

      function setStatus(message, error) {
        els.status.textContent = message;
        els.status.classList.toggle("error", Boolean(error));
        if (error) {
          notify(message, "error");
          saveInProgress = false;
          saveFailed = true;
          syncSavedState();
          return;
        }
        if (message === "Saving") {
          saveInProgress = true;
          saveFailed = false;
          syncSavedState();
          return;
        }
        if (message === "Saved") {
          saveInProgress = false;
          saveFailed = false;
        }
        if (!quietStatusMessages[message] && !/^Editing /.test(message)) {
          notify(message, "info");
        }
        syncSavedState();
      }

      function notify(message, kind) {
        if (!message) return;
        els.notice.textContent = message;
        els.notice.dataset.kind = kind === "error" ? "error" : "info";
        els.notice.hidden = false;
        window.clearTimeout(noticeTimer);
        noticeTimer = window.setTimeout(function () {
          els.notice.hidden = true;
        }, kind === "error" ? 8000 : 3500);
      }

      function markContentEdited() {
        saveFailed = false;
        if (isProject()) projectEditor.sync();
        setPublicationState("idle", "Changes take effect when you save.");
        if (els.arenaEnabled.checked && arenaState.state !== "unavailable" && arenaState.state !== "syncing") {
          arenaState = Object.assign({}, arenaState, { state: "pending", error: "" });
        }
        scheduleDraftSave();
        syncSavedState();
        schedulePreviewRefresh();
      }

      function currentSaveSnapshot() {
        return JSON.stringify({
          sourcePath: sourcePath,
          notebook: mode === "edit" ? "" : els.notebook.value,
          title: els.title.value,
          summary: els.summary.value,
          slug: els.slug.value,
          date: els.date.value,
          tags: els.tags.value,
          essay: isWritingPost() ? els.writingType.value === "essay" : undefined,
          technical: isWritingPost() ? els.writingType.value === "technical" : undefined,
          pinned: isWritingPost() ? els.pinned.checked : undefined,
          project: isProject() ? projectEditor.read() : undefined,
          projectPiece: isProjectPiece() ? projectEditor.readPiece() : undefined,
          image: els.image.value,
          imageAlt: els.imageAlt.value,
          caption: els.caption.value,
          draft: !els.hidden.checked,
          hidden: !els.hidden.checked,
          arenaEnabled: els.arenaEnabled.checked,
          arenaChannelId: els.arenaEnabled.checked ? (els.arenaChannel.value || String(frontMatter.arena_channel_id || "")) : "",
          body: editorBodyValue(),
        });
      }

      function syncSavedState() {
        syncSaveButtonLabel();
        els.saveRetry.hidden = !(saveFailed && savedSnapshot && !saveInProgress);
        els.publicationVisibility.textContent = !savedSnapshot ? "Loading status…" : sourcePath
          ? "Saved status: " + (frontMatter.draft === true || frontMatter.hidden === true ? "draft" : "public")
          : "Unpublished";
        if (!savedSnapshot && !saveFailed) {
          setSavePill("loading", "Loading");
          syncArenaUi();
          return;
        }
        if (saveInProgress) {
          setSavePill("saving", "Saving");
          syncArenaUi();
          return;
        }
        if (saveFailed) {
          setSavePill("error", "Error");
          syncArenaUi();
          return;
        }
        if (savedSnapshot && currentSaveSnapshot() === savedSnapshot) {
          setSavePill(sourcePath ? "saved" : "unsaved", sourcePath ? "Saved" : "Unsaved");
          if (!saveFailed && els.publicationMessage.dataset.state === "idle") {
            els.publicationMessage.textContent = sourcePath
              ? "Changes match the saved version."
              : "Save when you are ready to keep your changes.";
          }
          syncArenaUi();
          return;
        }
        setSavePill("unsaved", currentSaveSnapshot() === localDraftSnapshot ? "Local copy · unsaved" : "Unsaved");
        syncArenaUi();
      }

      function setSavePill(state, label) {
        els.savedPill.dataset.state = state;
        els.savedPill.textContent = label;
      }

      function syncSaveButtonLabel() {
        // The action label stays stable; visibility is chosen in the adjacent control.
        var visibility = els.hidden.checked ? "Public" : "Draft";
        var label = "Save · " + visibility;
        syncVisibilityControl();
        if (label === lastSaveLabel) return;
        lastSaveLabel = label;
        els.save.querySelector(".save-label-desktop").textContent = "Save";
        els.save.querySelector(".save-label-mobile").textContent = "Save";
        els.save.setAttribute("aria-label", label);
      }

      function syncVisibilityControl() {
        var visible = els.hidden.checked;
        els.saveVisibility.dataset.visibility = visible ? "public" : "draft";
        els.saveVisibilityLabel.textContent = visible ? "Public" : "Draft";
        els.saveVisibility.setAttribute("aria-label", "Visibility: " + (visible ? "Public" : "Draft"));
        els.saveVisibility.querySelector(".save-visibility-icon").innerHTML = visible ? '${ICONS.eye}' : '${ICONS.eyeOff}';
        Array.from(els.visibilityMenu.querySelectorAll("[data-visibility]")).forEach(function (item) {
          item.setAttribute("aria-checked", String(item.dataset.visibility === (visible ? "public" : "draft")));
        });
      }

      function bindVisibilityControl() {
        bindTopbarMenu(els.saveVisibility, els.visibilityMenu);
        Array.from(els.visibilityMenu.querySelectorAll("[data-visibility]")).forEach(function (item) {
          item.addEventListener("click", function () {
            var visible = item.dataset.visibility === "public";
            closeTopbarMenus(els.saveVisibility);
            if (els.hidden.checked === visible) return;
            els.hidden.checked = visible;
            els.hidden.dispatchEvent(new Event("change", { bubbles: true }));
          });
        });
      }

      function bindTopbarMenu(trigger, menu) {
        trigger.addEventListener("click", function () {
          var open = menu.hidden;
          closeTopbarMenus();
          if (!open) return;
          menu.hidden = false;
          trigger.setAttribute("aria-expanded", "true");
          var current = menu.querySelector('[aria-checked="true"]:not([hidden])') || menu.querySelector("button:not([hidden])");
          if (current) current.focus({ preventScroll: true });
        });
        menu.addEventListener("keydown", function (event) {
          var items = Array.from(menu.querySelectorAll("button:not([hidden]):not(:disabled)"));
          var index = items.indexOf(document.activeElement);
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            var next = items[(index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length];
            if (next) next.focus();
          } else if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            closeTopbarMenus(trigger);
          } else if (event.key === "Tab") {
            closeTopbarMenus();
          }
        });
      }

      function closeTopbarMenus(focusTrigger) {
        [[els.viewMenuButton, els.viewMenu], [els.saveVisibility, els.visibilityMenu]].forEach(function (pair) {
          pair[1].hidden = true;
          pair[0].setAttribute("aria-expanded", "false");
        });
        if (focusTrigger) focusTrigger.focus({ preventScroll: true });
      }

      function syncSettingsGroups() {
        ["settings-group-publication", "settings-group-metadata"].forEach(function (id) {
          var group = document.getElementById(id);
          group.hidden = !Array.from(group.children).some(function (child) {
            return child.tagName !== "H3" && !child.hidden;
          });
        });
      }

      function confirmDiscardChanges() {
        if (allowExit || saveInProgress || !savedSnapshot) return true;
        if (currentSaveSnapshot() === savedSnapshot) return true;
        return window.confirm("Discard your unsaved changes and leave?");
      }

      function collectDraftState() {
        return {
          mode: mode,
          sourcePath: sourcePath,
          notebook: els.notebook.value,
          title: els.title.value,
          summary: els.summary.value,
          body: editorBodyValue(),
          date: els.date.value,
          tags: els.tags.value,
          essay: isWritingPost() ? els.writingType.value === "essay" : undefined,
          technical: isWritingPost() ? els.writingType.value === "technical" : undefined,
          pinned: isWritingPost() ? els.pinned.checked : undefined,
          project: isProject() ? projectEditor.read() : undefined,
          projectPiece: isProjectPiece() ? projectEditor.readPiece() : undefined,
          image: els.image.value,
          imageAlt: els.imageAlt.value,
          caption: els.caption.value,
          visible: els.hidden.checked,
          arenaEnabled: isArenaEligible() && els.arenaEnabled.checked,
          arenaChannelId: isArenaEligible() ? els.arenaChannel.value : "",
        };
      }

      function scheduleDraftSave() {
        window.clearTimeout(draftSaveTimer);
        draftSaveTimer = window.setTimeout(function () {
          if (!savedSnapshot || currentSaveSnapshot() === savedSnapshot) return;
          try {
            window.localStorage.setItem(draftStorageKey, JSON.stringify(Object.assign(collectDraftState(), { savedAt: Date.now() })));
            localDraftSnapshot = currentSaveSnapshot();
            syncSavedState();
          } catch (error) {
            // localStorage can be unavailable in private or restricted contexts.
          }
        }, 800);
      }

      function clearStoredDraft() {
        window.clearTimeout(draftSaveTimer);
        localDraftSnapshot = null;
        try {
          window.localStorage.removeItem(draftStorageKey);
        } catch (error) {
          // Removal is best-effort when storage is blocked.
        }
      }

      function readStoredDraft() {
        try {
          var stored = JSON.parse(window.localStorage.getItem(draftStorageKey) || "null");
          if (!stored || typeof stored !== "object" || !stored.savedAt) return null;
          if (Date.now() - stored.savedAt > draftMaxAgeMs) return null;
          return stored;
        } catch (error) {
          return null;
        }
      }

      function draftMatchesEditor(stored) {
        if (stored.mode === "edit") return mode === "edit"
          && (stored.sourcePath === sourcePath || stored.sourcePath === sourceIdentity);
        return mode === "new" && stored.notebook && els.notebook.value
          && editorCore.adminNotebookUrl(stored.notebook) === editorCore.adminNotebookUrl(els.notebook.value);
      }

      function offerDraftRestore() {
        var stored = readStoredDraft();
        if (!stored || !draftMatchesEditor(stored)) return;
        if (stored.mode === "new" && !String(stored.title || "").trim() && !String(stored.body || "").trim()) return;
        var current = collectDraftState();
        var keys = ["title", "summary", "body", "date", "tags", "image", "imageAlt", "caption"];
        var differs = keys.some(function (key) { return String(stored[key] || "") !== String(current[key] || ""); }) || stored.visible !== current.visible;
        if (isWritingPost() && typeof stored.essay === "boolean" && stored.essay !== current.essay) differs = true;
        if (isWritingPost() && (stored.technical === true) !== current.technical) differs = true;
        if (isWritingPost() && typeof stored.pinned === "boolean" && stored.pinned !== current.pinned) differs = true;
        if (isProject() && stored.project && JSON.stringify(stored.project) !== JSON.stringify(current.project)) differs = true;
        if (isProjectPiece() && stored.projectPiece && JSON.stringify(stored.projectPiece) !== JSON.stringify(current.projectPiece)) differs = true;
        if (!differs) return;
        var minutes = Math.max(1, Math.round((Date.now() - stored.savedAt) / 60000));
        els.draftRestoreText.textContent = "Unsaved draft from " + minutes + " min ago. Restore it?";
        els.draftRestore.hidden = false;
      }

      function restoreStoredDraft() {
        var stored = readStoredDraft();
        els.draftRestore.hidden = true;
        if (!stored || !draftMatchesEditor(stored)) return;
        if (isProject() && stored.project) projectEditor.load(Object.assign(projectEditor.read(), stored.project));
        if (isProjectPiece() && stored.projectPiece) projectEditor.loadPiece(Object.assign(projectEditor.readPiece(), stored.projectPiece));
        els.title.value = String(stored.title || "");
        els.summary.value = String(stored.summary || "");
        loadedBodySource = String(stored.body || "");
        els.body.value = loadedBodySource;
        if (stored.date) els.date.value = stored.date;
        els.tags.value = String(stored.tags || "");
        if (typeof stored.pinned === "boolean") els.pinned.checked = stored.pinned;
        if (typeof stored.essay === "boolean" || typeof stored.technical === "boolean") {
          els.writingType.value = stored.technical === true ? "technical" : stored.essay === true ? "essay" : "personal";
        }
        els.image.value = String(stored.image || "");
        els.imageAlt.value = String(stored.imageAlt || "");
        els.caption.value = String(stored.caption || "");
        els.hidden.checked = stored.visible !== false;
        els.draft.checked = els.hidden.checked;
        if (isArenaEligible() && stored.arenaEnabled) {
          els.arenaEnabled.checked = true;
          els.arenaChannelField.hidden = false;
        }
        resetBodyHistory();
        syncGeneratedSlug();
        updatePhotoPreview();
        syncDeleteControls();
        markContentEdited();
        resizeEditorFields();
        syncMarkdownFromFields();
        els.title.focus();
      }

      function currentSeparator() {
        return els.notebook.value.endsWith("/posts") ? "_" : "-";
      }

      function syncGeneratedSlug() {
        if (mode === "new" && !slugTouched) {
          els.slug.value = slugify(els.title.value, currentSeparator());
        }
      }

      function ensureTitleBeforeSave() {
        if (els.title.value.trim()) {
          return true;
        }

        setStatus("Add a title to generate the path.", true);
        closeSettings();
        focusEditorStart();
        return false;
      }

      function isProject() {
        if (editorController.kind !== "post") return false;
        if (mode === "edit") {
          return /^content(?:_en|_es)?\\/proyectos-profesionales\\/(?!_index\\.md$)[^/]+\\.md$/.test(sourcePath) ||
            /^content(?:_en|_es)?\\/proyectos-profesionales\\/[^/]+\\/index\\.md$/.test(sourcePath);
        }
        return /^content(?:_en|_es)?\\/proyectos-profesionales$/.test(els.notebook.value);
      }

      function isProjectPiece() {
        if (editorController.kind !== "post") return false;
        if (mode === "edit") {
          return /^content(?:_en|_es)?\\/proyectos-profesionales\\/[^/]+\\/(?!_?index\\.md$)[^/]+\\.md$/.test(sourcePath);
        }
        return /^content(?:_en|_es)?\\/proyectos-profesionales\\/[^/]+$/.test(els.notebook.value);
      }

      function isWritingPost() {
        var notebook = mode === "edit" ? sourcePath.split("/").slice(0, 2).join("/") : els.notebook.value;
        return !editorController.notebook && /^content(?:_en|_es)?\\/posts$/.test(notebook);
      }

      function isPhotoEditor() {
        if (editorController.notebook) {
          return false;
        }
        if (mode === "edit") {
          return postFormat === "image" ||
            Boolean(frontMatter.image) ||
            /^content(?:_en|_es)?\\/fotografia\\//.test(sourcePath);
        }
        return postFormat === "image" ||
          els.notebook.value.endsWith("/fotografia") ||
          preferredNotebook.endsWith("/fotografia");
      }

      function isArenaEligible() {
        return editorController.arenaEligible;
      }

      function hasArenaMapping() {
        return Boolean(
          arenaState.blockId ||
          (Array.isArray(arenaState.blocks) && arenaState.blocks.length) ||
          frontMatter.arena_block_id ||
          (Array.isArray(frontMatter.arena_blocks) && frontMatter.arena_blocks.length)
        );
      }

      function syncPhotoEditor() {
        projectEditor.show(isProject());
        projectEditor.showPiece(isProjectPiece());
        els.summary.placeholder = isProject()
          ? "Short catalog description"
          : isProjectPiece()
            ? "Short summary for the project dossier"
            : "Add a subtitle…";
        els.body.placeholder = isProject()
          ? "Project synthesis (optional)"
          : isProjectPiece()
            ? "Write an expository piece for this project…"
            : "Start writing an article…";
        els.writingTypeField.hidden = !isWritingPost();
        els.pinnedField.hidden = !isWritingPost();
        var photo = isPhotoEditor();
        els.photoFields.hidden = !photo;
        els.imageAltField.hidden = !photo;
        els.captionField.hidden = !photo;
        if (photo && mode === "new" && els.notebook.value.endsWith("/fotografia") && !els.tags.value.trim()) {
          els.tags.value = "photography";
        }
        updatePhotoPreview();
        syncArenaSurfaceVisibility();
        syncDeleteControls();
      }

      function syncArenaSurfaceVisibility() {
        var hidden = !isArenaEligible();
        els.arenaSection.hidden = hidden;
        els.advancedArenaBadge.hidden = hidden || els.advancedArenaBadge.hidden;
        if (hidden) {
          closeArenaDetails();
          if (mode === "new" && els.arenaEnabled.checked) {
            els.arenaEnabled.checked = false;
            setArenaState({ state: "disabled", blockId: "", connectionId: "", blockUrl: "", blocks: [], error: "" });
          }
        }
        syncSettingsGroups();
      }

      function syncEditorKind() {
        var notebook = editorController.notebook;
        var home = isHomeEditor();
        els.settingsTitle.textContent = home ? "Homepage" : editorController.settingsTitle;
        els.notebookChannelSection.hidden = !notebook || home;
        els.tagsField.hidden = notebook;
        els.imageAltField.hidden = true;
        els.captionField.hidden = true;
        els.insertDividerBefore.hidden = notebook;
        els.insertToolbarGroup.hidden = notebook;
        els.viewPreview.hidden = notebook;
        els.viewMenu.querySelector('[data-view="preview"]').hidden = notebook;
        els.insertDividerAfter.hidden = notebook;
        els.toolbarImage.hidden = notebook;
        els.toolbarImage.disabled = notebook;
        if (notebook) {
          var channelUrl = String(frontMatter.arena_channel_url || "");
          els.notebookChannelLink.hidden = !channelUrl;
          if (channelUrl) els.notebookChannelLink.href = channelUrl;
          if (frontMatter.arena_channel_id) {
            els.createNotebookChannel.textContent = "Sync notebook to Are.na";
            els.notebookChannelStatus.textContent = "Channel configured. Retrying will not duplicate posts.";
          }
        }
        syncArenaSurfaceVisibility();
      }

      function updatePhotoPreview() {
        var image = els.image.value.trim();
        if (!image) {
          els.photoPreview.removeAttribute("src");
          syncDeleteControls();
          return;
        }
        els.photoPreview.src = image.charAt(0) === "/" ? siteOrigin + image : image;
        syncDeleteControls();
      }

      function syncDeleteControls() {
        var canDeletePage = mode === "edit" && Boolean(sourcePath) && !isHomeEditor();
        var image = els.image.value.trim();
        els.dangerZone.hidden = !canDeletePage;
        els.deletePage.innerHTML = '${ICONS.trash}<span>' + editorController.deleteLabel + '</span>';
        els.deleteImage.hidden = !image || !isUploadUrl(image);
      }

      function pulseButton(button) {
        if (!button) return;
        button.classList.remove("is-pressed");
        void button.offsetWidth;
        button.classList.add("is-pressed");
        window.setTimeout(function () {
          button.classList.remove("is-pressed");
        }, 220);
      }

      function setDeleteButtonBusy(label) {
        var labelNode = els.deletePage.querySelector("span");
        var oldText = labelNode ? labelNode.textContent : "";
        els.deletePage.classList.add("is-busy");
        els.deletePage.setAttribute("aria-busy", "true");
        if (labelNode) {
          labelNode.textContent = label;
        }

        return function () {
          els.deletePage.classList.remove("is-busy");
          els.deletePage.removeAttribute("aria-busy");
          if (labelNode) {
            labelNode.textContent = oldText;
          }
        };
      }

      function syncRouteControls(hasRoute) {
        els.slug.readOnly = true;
        els.slugField.hidden = !hasRoute;
        els.slugField.classList.toggle("is-readonly", Boolean(hasRoute));
        els.copySlug.hidden = !hasRoute;
      }

      function copyRoute() {
        var value = els.slug.value.trim();
        if (!value) {
          setStatus("Path is empty");
          return;
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(value).then(function () {
            setStatus("Path copied");
          }).catch(function () {
            copyRouteWithSelection(value);
          });
          return;
        }

        copyRouteWithSelection(value);
      }

      function copyRouteWithSelection(value) {
        els.slug.focus();
        els.slug.select();
        try {
          document.execCommand("copy");
          setStatus("Path copied");
        } catch (error) {
          window.prompt("Copy the path", value);
        }
        els.slug.blur();
      }

      function isUploadUrl(value) {
        var raw = String(value || "").trim();
        if (!raw) return false;
        try {
          if (/^https?:\\/\\//.test(raw)) {
            raw = new URL(raw).pathname;
          }
        } catch (error) {
          return false;
        }
        raw = raw.replace(/^\\/admin(?=\\/uploads\\/)/, "");
        return raw.indexOf("/uploads/") === 0 || raw.indexOf("static/uploads/") === 0;
      }

      function notebookPathFromSource() {
        return sourcePath.slice(0, sourcePath.lastIndexOf("/"));
      }

      function isHomeEditor() {
        return /^content(?:_es|_en)?\\/_index\\.md$/.test(sourceIdentity);
      }

      function routeFromPath(relativePath) {
        return relativePath ? contentPathToUrl(relativePath) : "";
      }

      function deleteCurrentPage() {
        if (mode !== "edit" || !sourcePath || isHomeEditor()) return;
        pulseButton(els.deletePage);
        var label = editorController.notebook ? "notebook" : "post";
        var confirmation = window.prompt("Type DELETE to delete this " + label + ".");
        if (confirmation !== "DELETE") {
          setStatus("Deletion canceled.");
          return;
        }

        var endpoint = editorController.deleteEndpoint;
        var path = editorController.notebook ? notebookPathFromSource() : sourcePath;
        var clearBusy = setDeleteButtonBusy("Deleting...");
        var deletionCommitted = false;
        els.deletePage.disabled = true;
        setStatus("Deleting");
        postJson(endpoint, {
          path: path,
          deleteImages: els.deleteAttachedImages.checked,
        }).then(function (result) {
          deletionCommitted = true;
          clearStoredDraft();
          return verifyDeletedPublication(result);
        }).then(function (result) {
          var target = result.url || "/";
          allowExit = true;
          window.location.assign(siteOrigin + target);
        }).catch(function (error) {
          if (deletionCommitted) {
            setPublicationState("pending", "The file has been deleted from GitHub. The public URL is still updating.");
            setStatus(error.message, true);
            return;
          }
          setPublicationState("error", error.message);
          setStatus(error.message, true);
        }).finally(function () {
          clearBusy();
          els.deletePage.disabled = deletionCommitted;
          if (deletionCommitted) {
            var labelNode = els.deletePage.querySelector("span");
            if (labelNode) labelNode.textContent = "Deleted from GitHub";
          }
        });
      }

      function deleteCurrentImage() {
        var image = els.image.value.trim();
        if (!isUploadUrl(image)) return;
        if (!window.confirm("Delete the image file from the repository?")) {
          return;
        }
        els.deleteImage.disabled = true;
        setStatus("Deleting image");
        postJson("/api/delete-image", {
          url: image,
        }).then(function () {
          els.image.value = "";
          els.imageAlt.value = "";
          els.caption.value = "";
          updatePhotoPreview();
          markContentEdited();
          setStatus("Image deleted");
        }).catch(function (error) {
          setStatus(error.message, true);
        }).finally(function () {
          els.deleteImage.disabled = false;
        });
      }

      function photoPayload() {
        return {
          image: els.image.value.trim(),
          imageAlt: els.imageAlt.value.trim(),
          caption: els.caption.value.trim(),
        };
      }

      function splitTags(value) {
        return String(value || "")
          .split(",")
          .map(function (tag) { return tag.trim(); })
          .filter(Boolean);
      }

      function contentPathToUrl(relativePath) {
        var root = relativePath.split("/")[0];
        var prefix = root === "content_es" ? "/es" : "";
        var route = relativePath.slice(root.length).replace(/\\.md$/, "");
        route = route.replace(/\\/index$/, "/").replace(/\\/_index$/, "/");
        if (route.charAt(0) !== "/") route = "/" + route;
        var url = prefix + route;
        return editorCore.sitePathForStoredRoute(url.endsWith("/") ? url : url + "/");
      }
    })();
  </script>
</body>
</html>`;
  return html;
}
