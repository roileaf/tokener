import { MODULE_ID } from './constants.js';
import { renderActorDirectoryTokenerEntry, renderActorSheetTokenerEntry } from './actor-entry.js';
import { registerCustomFolderSettings } from './custom-folders.js';
import { registerFavoriteSettings } from './favorites.js';
import { installApi, warmIndexInBackground } from './foundry-index.js';
import { registerPickerGridSizeSetting } from './grid-size.js';
import { registerPickerApplySetting } from './picker-apply.js';
import { renderTokenHud, updateOpenPanelsCanvasZoom } from './hud.js';
import {
  registerLookRedraw,
  registerTopDownLayering,
  registerTopDownMovement,
} from './top-down.js';
import { registerImageTagSettings } from './image-tags.js';
import { canUseTokener, registerPermissionSettings } from './permissions.js';
import { registerChatStill } from './chat-still.js';
import { registerRingVideoPlayback } from './ring-video.js';
import { registerTokenCreatorSettings, syncCreatedTokenSubjectPath } from './token-creator.js';

export { MODULE_ID } from './constants.js';
export {
  createActorTokenDocument,
  getSheetTokenerDocument,
  openTokenPickerForActor,
  renderActorDirectoryTokenerEntry,
  renderActorSheetTokenerEntry,
} from './actor-entry.js';
export {
  buildActorUpdate,
  buildActorRevertUpdate,
  buildPortraitUpdate,
  buildRevertSnapshot,
  buildTokenUpdate,
  buildTokenRevertUpdate,
  buildTokenScalePreviewUpdate,
  getApplyActions,
  getApplyActionsForCandidate,
  getApplyTargets,
  getCandidatePreviewSrc,
  getCandidatePreviewSources,
  getLastRevertData,
  getOriginalRevertData,
  getRevertHistoryEntries,
  hasRevertTargets,
  REVERT_FLAG_PATH,
  revertTokenerChangeToOriginal,
  revertTokenerChangeToSnapshot,
  revertLastTokenerChange,
} from './actions.js';
export {
  createDatasheetCandidates,
  createCustomFolderCandidates,
  createFolderCandidates,
  createMappedCandidates,
  dedupeCandidates,
  getCandidatesForTokenDocument,
  searchCandidates,
} from './candidates.js';
export {
  filterFavoriteCandidates,
  getFavoriteIds,
  isFavoriteCandidate,
  registerFavoriteSettings,
  toggleFavoriteCandidate,
} from './favorites.js';
export {
  DEFAULT_PICKER_GRID_SIZE,
  getPickerGridMinSize,
  getPickerGridSize,
  MAX_PICKER_GRID_SIZE,
  MIN_PICKER_GRID_SIZE,
  normalizePickerGridSize,
  preparePickerGridSizeView,
  registerPickerGridSizeSetting,
  setPickerGridSize,
} from './grid-size.js';
export {
  getCustomFolderSettingsApplicationClass,
  getCustomFolderSources,
  registerCustomFolderSettings,
  setCustomFolderImageTags,
} from './custom-folders.js';
export {
  applyImageTagOverrides,
  downloadImageTagJson,
  getImageTagOverridesApplicationClass,
  getImageTagOverrideExport,
  getImageTagOverridesExport,
  importImageTagOverrides,
  getImageTagOverrides,
  parseImageTagOverrideImport,
  registerImageTagSettings,
  setImageTagOverrides,
} from './image-tags.js';
export {
  ensureIndex,
  isIndexReady,
  rebuildIndex,
  state,
  warmIndexInBackground,
} from './foundry-index.js';
export { getIndexSignature, readIndexCache, writeIndexCache } from './index-cache.js';
export { renderTokenHud, updateOpenPanelsCanvasZoom } from './hud.js';
export {
  buildCandidateSearchQuery,
  getTokenPickerApplicationClass,
  getPickerCandidatePool,
  openTokenPicker,
  resolveApplicationV2Class,
  resolveHandlebarsApplicationMixin,
} from './picker-app.js';
export {
  canUseTokener,
  canUseTokenHudDocument,
  canUseActorTokenerEntry,
  canUserUpdateDocument,
  registerPermissionSettings,
  shouldRestrictTokenerToSelectedToken,
} from './permissions.js';
export {
  canUseTokenCreator,
  normalizeTokenCreatorOptions,
  openTokenCreator,
  registerTokenCreatorSettings,
} from './token-creator.js';
export {
  buildCreatedTokenCandidate,
  buildCreatedTokenFileName,
  getCreatedTokenFolder,
  getTokenFrameLayout,
} from './token-composer.js';
export { getAlphaBounds, getBorderPalette, removeImageBackground } from './background-removal.js';
export { getCandidatePreviewTagGroups, getImagePreviewItems, openImagePreview } from './preview.js';
export {
  filterSourceOptionsByQuery,
  filterCandidatesBySources,
  getPanelSourceFilterOptions,
  getSourceFilterLabel,
  getSourceFilterOptions,
} from './sources.js';
export {
  clearTagFilterTerms,
  getTagGroupSearchState,
  getTagFilterOptions,
  getTagListCountLabel,
  isTagFilterTermActive,
  isTagOptionSearchMatch,
  toggleTagFilterTerm,
} from './tags.js';
export {
  getCanvasZoom,
  getDocumentActor,
  getPanelZoomData,
  localize,
  normalizeHudElement,
  pruneStaleDependentTokens,
  setTextTooltip,
} from './utils.js';
export {
  getCurrentSystemId,
  getCurrentSystemProfile,
  getSystemProfile,
  normalizeSystemPackKey,
} from './system-profile.js';

const ACTOR_SHEET_RENDER_HOOKS = [
  'renderActorSheet',
  'renderActorSheetPF2e',
  'renderCreatureSheetPF2e',
  'renderCharacterSheetPF2e',
  'renderNPCSheetPF2e',
  'renderSimpleNPCSheet',
  'renderHazardSheetPF2e',
  'renderLootSheetPF2e',
  'renderFamiliarSheetPF2e',
  'renderVehicleSheetPF2e',
  'renderPartySheetPF2e',
  'renderArmySheetPF2e',
];

function registerFoundryIntegration() {
  const hooks = globalThis.Hooks;
  if (!hooks || typeof hooks.once !== 'function') return;

  hooks.once('init', () => {
    registerFavoriteSettings();
    registerCustomFolderSettings();
    registerImageTagSettings();
    registerPickerGridSizeSetting();
    registerPickerApplySetting();
    registerPermissionSettings();
    registerTokenCreatorSettings();
  });

  // World settings are readable from setup, and the canvas draws tokens before ready.
  hooks.once('setup', () => syncCreatedTokenSubjectPath());
  // The chat log is drawn before ready: animated tokens' stills must replace the portrait there too.
  registerChatStill(hooks);

  hooks.once('ready', () => {
    installApi();
    hooks.on('renderTokenHUD', renderTokenHud);
    registerTopDownMovement(hooks);
    registerLookRedraw(hooks);
    registerTopDownLayering(hooks);
    registerRingVideoPlayback(hooks);
    for (const hook of ACTOR_SHEET_RENDER_HOOKS) {
      hooks.on(hook, renderActorSheetTokenerEntry);
    }
    hooks.on('renderActorDirectory', renderActorDirectoryTokenerEntry);
    hooks.on('canvasPan', updateOpenPanelsCanvasZoom);
    // Build (or load from cache) the art index while the world is idle, never blocking startup.
    if (canUseTokener()) warmIndexInBackground();
  });
}

registerFoundryIntegration();
