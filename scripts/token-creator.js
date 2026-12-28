import { buildAutoRig, buildTopDownRig } from './auto-animate.js';
import {
  composeCandidates,
  DEFAULT_COMPOSE_GRID,
  expandPopOutMask,
  getAlphaGrid,
  hasBackgroundLeft,
  pickComposeOptions,
} from './auto-compose.js';
import {
  areAiToolsEnabled,
  BACKGROUND_MODELS,
  canCacheModels,
  createDownloadTracker,
  createSamSelector,
  getBackgroundModel,
  loadBackgroundRemover,
  loadTransformers,
  registerAiToolsSetting,
  keepColouredSurroundings,
  tidyAlphaMask,
} from './ai-tools.js';
import { dropNestedParts, findPartClick, pickPartMask, toHingeKeyframes } from './auto-parts.js';
import { getSequencerEntryName, guessClipOrigin, loadSequencerClip } from './sequencer-clips.js';
import { hasSequencerCatalog, openSequencerPicker } from './sequencer-picker.js';
import { loadComposeRankingModel, rerankComposeCandidates } from './compose-ai-ranking.js';
import {
  DEFAULT_BACKGROUND_FEATHER,
  DEFAULT_BACKGROUND_TOLERANCE,
  getBorderPalette,
  getFillRegion,
  removeImageBackground,
} from './background-removal.js';
import {
  CREATED_TOKEN_FOLDER_SETTING_KEY,
  MODULE_ID,
  TOKEN_CREATOR_DEFAULTS_SETTING_KEY,
  TOKEN_CREATOR_LAYER_PRESETS_SETTING_KEY,
  TOKEN_CREATOR_RECENT_RINGS_SETTING_KEY,
} from './constants.js';
import {
  getMaskShortcut,
  getStrokeMode,
  getToolButton,
  getToolPanels,
  isCleanupTool,
  isPopOutBrushTool,
  usesBrushHardness,
  usesBrushSize,
  getSoftBrush,
  isToolInPanel,
  stepBrushSize,
  stepViewScale,
} from './creator-shortcuts.js';
import {
  ANIMATION_PRESETS,
  applyPreset,
  createPin,
  getFrameTimes,
  hasMotion,
  KEYFRAME_MERGE,
  loopDistance,
  normalizeAnimation,
  removeKeyframe,
  samplePinOffset,
} from './animation.js';
import {
  createEffect,
  EFFECT_SUPPORTS_REGION,
  EFFECT_TYPES,
  hasPaintedRegion,
  isSafeEffectKey,
  normalizeEffects,
  PARTICLE_COLORS,
  PARTICLE_KINDS,
} from './animation-effects.js';
import { applyCreatedTokenCandidate, getCreatedTokenApplyActions } from './picker-app.js';
import { getSaveChoices, normalizeSaveTarget, resolveSaveChoice } from './creator-save.js';
import {
  canPlayWithTool,
  clearEffectCaches,
  getAnimatedOutputSize,
  getAnimatedSavePlan,
  getPinHitRadius,
  ensurePinArm,
  getKeyframeAt,
  getKeyframeMarkerTimes,
  getKeyframeTime,
  getPinToolEscapeAction,
  getPinPreviewPoints,
  getPinDragMode,
  getPresetAmplitude,
  getPresetTargets,
  getRotationArm,
  hasActiveMotion,
  isPastDragDeadZone,
  isPresetAvailable,
  renderAnimationFrame,
  resetAnimationForNewSource,
  shouldBendPreview,
  toggleSelection,
  updateKeyframeAt,
} from './token-animation.js';
import { fillLasso } from './region-motion.js';
import { describeCreature } from './creature-caption.js';
import { getTopDownStoreKey, loadTopDownStances, saveTopDownStances } from './top-down-store.js';
import { TOP_DOWN_FACINGS, TOP_DOWN_STANCES } from './top-down-prompt.js';
import { getPickMode, PICK_TOOLS } from './top-down-pick.js';
import {
  checkTopDownSupport,
  cropCanvas,
  describeTopDownSupport,
  findSubjectBox,
  generateTopDown,
  buildRepaintPrompt,
  repaintTopDown,
  getActorAppearance,
  getDefaultTopDownFacing,
  getDefaultTopDownHighDetail,
  TOP_DOWN_HIGH_DETAIL_SIZE,
  TOP_DOWN_SIZE,
  fitViewToBox,
  isTopDownGroup,
  getTopDownPrompt,
  isTopDownEnabled,
  registerTopDownSetting,
  releaseTopDownModels,
  TOP_DOWN_SEEDS,
} from './top-down.js';
import { encodeAlphaWebm, probeAnimationSupport } from './webm-alpha.js';
import { encodeAnimatedWebp } from './webp-anim.js';
import {
  buildProjectFileName,
  parseProject,
  serializeProject,
  shouldLoadProject,
} from './creator-project.js';
import {
  applyFlip,
  flipCanvas,
  flipPins,
  flipView,
  normalizeFlip,
  toggleFlip,
} from './image-flip.js';
import { registerCreatedTokenSubjectPath } from './ring-video.js';
import {
  colorizeRingBackground,
  colorizeRingFrame,
  measureRingInnerEdge,
  resolveRingColor,
  selectRingFrame,
} from './ring-preview.js';
import {
  buildCreatedTokenCandidate,
  buildCreatedTokenFileName,
  DEFAULT_RING_SUBJECT_RADIUS,
  applyCutoutTouchUps,
  drawPortrait,
  drawRingSubject,
  drawTokenFrame,
  getPortraitSavePlan,
  clipOutsideOpening,
  getAutoPopOutRect,
  getOpeningInImage,
  getCreatedTokenFolder,
  getPortraitAspectRatio,
  getPortraitRect,
  getPreviewViewport,
  getRectFrameLayout,
  isPortraitUnchanged,
  PORTRAIT_ASPECTS,
  PORTRAIT_BACKGROUNDS,
  getRingGeometry,
  getRingScale,
  scaleViewForRoom,
  getTokenFrameLayout,
  previewPointToImage,
  viewportPointToToken,
} from './token-composer.js';
import {
  applyCreatureLayers,
  createLayer,
  drawLayerStage,
  duplicateLayer,
  generateLayerStack,
  getImageLayerNudge,
  getLayerFields,
  getLayerStackRows,
  getLayerStage,
  getLayerZone,
  LAYER_BLENDS,
  LAYER_MASK_MAX_LENGTH,
  LAYER_MENU_GROUPS,
  LAYER_NAME_MAX,
  LAYER_OFFSET_MAX,
  LAYER_SCALE_MAX,
  LAYER_SCALE_MIN,
  LAYER_TYPES,
  MAX_LAYERS,
  moveLayerInStack,
  normalizeLayers,
  PATTERN_STYLES,
  randomSeed,
  rollVariants,
  stepLayerInStack,
} from './token-layers.js';
import {
  clamp,
  getDocumentActor,
  isVideoPath,
  localize,
  normalizeHudElement,
  numberOr,
} from './utils.js';

const CREATOR_TEMPLATE = 'modules/pf2e-tokener/templates/token-creator.hbs';
const WORKING_MAX_SIZE = 1024;
/** Stable stand-in for missing effect regions, so the preview bend cache key can match. */
const EMPTY_REGIONS = Object.freeze({});
const PREVIEW_SIZE = 480;
// Painted border widths are expressed in pixels of a 320px token so saved tokens keep the same
// proportions no matter how large the editor preview is.
const BORDER_REFERENCE_SIZE = 320;
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 4;
const OUTPUT_SIZES = [256, 400, 512, 1024];
const BACKGROUND_MODES = ['auto', 'ai', 'none'];
const AI_BACKGROUND_MODES = ['ai'];
const FRAME_STYLES = ['painted', 'ring', 'image'];
/** Options holding the path of an image drawn into the token: the ring art and the background. */
const FRAME_ASSET_KEYS = Object.freeze(['frameImage', 'fillImage']);
/** Custom ring images offered again in the Frame card. */
const RECENT_RINGS_LIMIT = 8;
/** What shows behind the creature inside the frame; only one at a time. */
const FRAME_INSIDES = ['none', 'color', 'image', 'original'];
// The background image's own framing: zoom about the opening's middle, and how far it is moved
// as a fraction of the opening's width.
const FILL_ZOOM_MIN = 0.2;
const FILL_ZOOM_MAX = 5;
const FILL_OFFSET_MAX = 3;
/** How solid the creature stays in the preview while its background is moved or zoomed. */
const FILL_ADJUST_ART_ALPHA = 0.35;
const EDIT_TARGETS = [
  { value: 'token', icon: 'fas fa-circle-user' },
  { value: 'portrait', icon: 'fas fa-image-portrait' },
  // Shown only while AI top-down tokens are on.
  { value: 'topdown', icon: 'fas fa-circle-down' },
];
const DEFAULT_BRUSH_SIZE = 24;
const MASK_GHOST_ALPHA = 0.38;
const MASK_TINT_ALPHA = 0.18;
const MASK_HIGHLIGHT_COLOR = '#ffd166';
const MASK_OUTLINE_SHADOW = 'rgba(0, 0, 0, 0.85)';
const MASK_OUTLINE_WIDTH = 1.5;
const CLEANUP_GHOST_ALPHA = 0.45;
const CLEANUP_GHOST_TINT = 'rgba(255, 70, 70, 0.35)';
const BRUSH_COLORS = {
  paint: '#d6b56d',
  erase: '#8fb9d6',
  cut: '#ff7b72',
  restore: '#7bd88f',
};
const MASK_HISTORY_LIMIT = 30;
// The picture outside the creature picked for a top-down token.
const PICK_SHADE = 'rgba(0, 0, 0, 0.6)';
const PICK_TINT = 'rgba(240, 200, 110, 0.4)';
const PICK_OUTLINE = '#ffd77a';
const COMPOSE_OPTIONS = 4;
const COMPOSE_THUMBNAIL_SIZE = 104;
// Click-to-select results larger than this share of the subject are ignored by auto compose: SAM
// picked the whole character instead of a part.
const COMPOSE_MAX_PART_SHARE = 0.25;
const VIEW_CONTEXT_ALPHA = 0.28;
const PIN_RADIUS = 5;
const PIN_HIT_RADIUS = 10;
const PIN_COLOR = '#8fb9d6';
const PIN_SELECTED_COLOR = '#ffd166';
const PIN_PRIMARY_RING = 5;
/** The pin the selected animation effect follows gets an orange dashed ring. */
const PIN_FOLLOWED_COLOR = '#ff9a3c';
const PIN_FOLLOWED_RING = 8;
// Preset button icons (Font Awesome) and the keyframe easing / loop mode choices.
const PRESET_ICONS = {
  bob: 'fa-arrows-up-down',
  sway: 'fa-arrows-left-right',
  breathe: 'fa-lungs',
  flap: 'fa-dove',
  wave: 'fa-water',
  hover: 'fa-feather',
  shiver: 'fa-wave-square',
  look: 'fa-eye',
};
const PRESET_TOOLTIPS = {
  bob: 'Bob: the selected pins rise and fall',
  sway: 'Sway: the selected pins swing side to side',
  breathe: 'Breathe: every pin swells and settles about their centre (2+ pins)',
  flap: 'Flap: the selected pins beat down together, like wings',
  wave: 'Wave: the selected pins sway one after another, in the order you selected them (2+ pins)',
  hover: 'Hover: every pin floats up and down',
  shiver: 'Shiver: the selected pins jitter quickly',
  look: 'Look: the selected pins turn left and right',
};
// Effects list: icons per type, the region brush/overlay colour and the warp strength cap
// (normalizeEffects keeps wind/wobble strength under 18 % of the noise scale, at most 40 px).
const EFFECT_ICONS = {
  wind: 'fa-wind',
  wobble: 'fa-water',
  flicker: 'fa-lightbulb',
  glow: 'fa-sun',
  particles: 'fa-fire',
  sequencer: 'fa-film',
};
const EFFECT_TYPE_LABELS = {
  wind: 'Wind',
  wobble: 'Wobble',
  flicker: 'Flicker',
  glow: 'Glow',
  particles: 'Particles',
  sequencer: 'Animation (JB2A / Sequencer)',
};
const PARTICLE_KIND_LABELS = {
  embers: 'Embers',
  smoke: 'Smoke',
  sparkles: 'Sparkles',
  snow: 'Snow',
  drips: 'Drips',
};
const FLICKER_KIND_LABELS = { opacity: 'Fade', brightness: 'Brightness' };
const EFFECT_PARAM_LABELS = {
  strength: 'Strength',
  scale: 'Ripple size',
  amount: 'Amount',
  kind: 'Kind',
  speed: 'Flickers per loop',
  color: 'Colour',
  size: 'Size',
  pulse: 'Pulse',
  count: 'Count',
  pin: 'Follows',
  angle: 'Angle',
  offsetX: 'Shift right',
  offsetY: 'Shift down',
  opacity: 'Opacity',
  clip: 'Shows',
  origin: 'Anchor',
};
/** Decoded Sequencer clips by file, shared by the preview and the saved WebM. */
const loadedClips = new Map();
const loadingClips = new Set();
const MAX_WARP_STRENGTH = 40;
const WARP_STRENGTH_RATIO = 0.18;
// The Repaint brush's overlay on the Top-down tab.
// Locked pins (they hold their part still).
const PIN_LOCKED_COLOR = '#9aa3ad';
const REPAINT_COLOR = '#a26bff';
const REGION_COLOR = '#d38fff';
/** Preview px the pointer moves before a lasso outline gains another point. */
const LASSO_SPACING = 2;
const REGION_OVERLAY_ALPHA = 0.45;
const KEYFRAME_EASES = ['smooth', 'linear', 'hold'];
const ANIMATION_MODES = ['loop', 'pingpong'];
const MAX_KEYFRAME_ROTATION = 45;
const LOOP_LENGTHS = [1, 1.5, 2, 2.5, 3, 3.5, 4];
const TEXT_ENTRY_SELECTOR =
  'input:not([type]), input[type="text"], input[type="search"], input[type="number"], textarea, select, [contenteditable="true"]';

export const DEFAULT_TOKEN_CREATOR_OPTIONS = Object.freeze({
  backgroundMode: 'auto',
  frameStyle: 'painted',
  tolerance: DEFAULT_BACKGROUND_TOLERANCE,
  feather: DEFAULT_BACKGROUND_FEATHER,
  borderWidth: 10,
  borderColor: '#5c1d1d',
  frameInside: 'none',
  fill: false,
  fillColor: '#1b1b1b',
  fillImage: '',
  fillZoom: 1,
  fillOffsetX: 0,
  fillOffsetY: 0,
  frameImage: '',
  frameImageOver: false,
  popOut: false,
  popOutShadow: true,
  originalInside: false,
  breakoutRoom: 25,
  ringColors: false,
  ringEffects: Object.freeze({ pulse: false, gradient: false, wave: false, spectral: false }),
  ringColor: '#d4af37',
  ringBackgroundColor: '#1b1b1b',
  outputSize: 400,
  portraitAspect: 'original',
  portraitBackground: 'original',
  portraitColor: '#1b1b1b',
  animatePortrait: false,
  layers: Object.freeze([]),
});

// Up to 150% so a breath or a ray set free has space past the frame; Auto compose still plans
// with at most COMPOSE_BREAKOUT_ROOM, so its layouts stay close to the frame.
const MAX_BREAKOUT_ROOM = 150;
const COMPOSE_BREAKOUT_ROOM = 50;

let activeCreator = null;
let TokenCreatorApplicationClass = null;
// Loaded background-removal models by id, kept for later images.
const aiRemovers = new Map();
// Top-down tokens: RMBG-1.4 with a tidied mask, which cut the test images cleanest.
const TOP_DOWN_BACKGROUND_MODEL = Object.freeze({ key: 'best', ...BACKGROUND_MODELS.best });
let worldRingAssets = null;
// Custom ring and background images by path, kept for later tokens.
const frameAssetCache = new Map();

export function registerTokenCreatorSettings(settings = globalThis.game?.settings) {
  registerAiToolsSetting(settings);
  registerTopDownSetting(settings);
  settings?.register?.(MODULE_ID, CREATED_TOKEN_FOLDER_SETTING_KEY, {
    name: localize('Settings.CreatedTokenFolder.Name', 'Created token folder'),
    hint: localize(
      'Settings.CreatedTokenFolder.Hint',
      'Data folder where the Token Creator saves new tokens. Leave empty to use worlds/<world>/tokener.',
    ),
    scope: 'world',
    config: true,
    type: String,
    default: '',
    onChange: () => syncCreatedTokenSubjectPath(),
  });
  settings?.register?.(MODULE_ID, TOKEN_CREATOR_RECENT_RINGS_SETTING_KEY, {
    scope: 'client',
    config: false,
    type: Array,
    default: [],
  });
  settings?.register?.(MODULE_ID, TOKEN_CREATOR_LAYER_PRESETS_SETTING_KEY, {
    scope: 'client',
    config: false,
    type: Array,
    default: [],
  });
  settings?.register?.(MODULE_ID, TOKEN_CREATOR_DEFAULTS_SETTING_KEY, {
    scope: 'client',
    config: false,
    type: Object,
    default: {},
  });
}

export function canUseTokenCreator(user = globalThis.game?.user) {
  if (!user) return false;
  if (user.isGM) return true;
  try {
    return Boolean(user.can?.('FILES_UPLOAD'));
  } catch {
    return false;
  }
}

export function normalizeTokenCreatorOptions(value = {}) {
  const defaults = DEFAULT_TOKEN_CREATOR_OPTIONS;
  const options = { ...defaults, ...(value ?? {}) };
  const frameInside = getFrameInside(value);
  return {
    backgroundMode: BACKGROUND_MODES.includes(options.backgroundMode)
      ? options.backgroundMode
      : defaults.backgroundMode,
    frameStyle: FRAME_STYLES.includes(options.frameStyle)
      ? options.frameStyle
      : defaults.frameStyle,
    tolerance: clamp(Math.round(numberOr(options.tolerance, defaults.tolerance)), 1, 120),
    feather: clamp(Math.round(numberOr(options.feather, defaults.feather)), 0, 8),
    borderWidth: clamp(Math.round(numberOr(options.borderWidth, defaults.borderWidth)), 0, 60),
    borderColor: normalizeColor(options.borderColor, defaults.borderColor),
    frameInside,
    // The older switches follow the choice, for everything that still reads them.
    fill: frameInside === 'color',
    fillColor: normalizeColor(options.fillColor, defaults.fillColor),
    fillImage: normalizePath(options.fillImage),
    fillZoom: clamp(numberOr(options.fillZoom, defaults.fillZoom), FILL_ZOOM_MIN, FILL_ZOOM_MAX),
    fillOffsetX: clamp(numberOr(options.fillOffsetX, 0), -FILL_OFFSET_MAX, FILL_OFFSET_MAX),
    fillOffsetY: clamp(numberOr(options.fillOffsetY, 0), -FILL_OFFSET_MAX, FILL_OFFSET_MAX),
    frameImage: normalizePath(options.frameImage),
    frameImageOver: Boolean(options.frameImageOver),
    popOut: Boolean(options.popOut),
    popOutShadow: Boolean(options.popOutShadow),
    // The save button's last choice, so the main button repeats it.
    saveTarget: normalizeSaveTarget(options.saveTarget),
    originalInside: frameInside === 'original',
    breakoutRoom: clamp(
      Math.round(numberOr(options.breakoutRoom, defaults.breakoutRoom) / 5) * 5,
      0,
      MAX_BREAKOUT_ROOM,
    ),
    ringColors: Boolean(options.ringColors),
    ringEffects: normalizeRingEffects(options.ringEffects),
    ringColor: normalizeColor(options.ringColor, defaults.ringColor),
    ringBackgroundColor: normalizeColor(options.ringBackgroundColor, defaults.ringBackgroundColor),
    outputSize: OUTPUT_SIZES.includes(Number(options.outputSize))
      ? Number(options.outputSize)
      : defaults.outputSize,
    portraitAspect: PORTRAIT_ASPECTS.includes(options.portraitAspect)
      ? options.portraitAspect
      : defaults.portraitAspect,
    portraitBackground: PORTRAIT_BACKGROUNDS.includes(options.portraitBackground)
      ? options.portraitBackground
      : defaults.portraitBackground,
    portraitColor: normalizeColor(options.portraitColor, defaults.portraitColor),
    animatePortrait: Boolean(options.animatePortrait),
    layers: normalizeLayers(options.layers),
  };
}

function normalizeRingEffects(value) {
  const source = value && typeof value === 'object' ? value : {};
  return {
    pulse: Boolean(source.pulse),
    gradient: Boolean(source.gradient),
    wave: Boolean(source.wave),
    spectral: Boolean(source.spectral),
  };
}

export function openTokenCreator(tokenDocument, { onApplied } = {}) {
  if (!canUseTokenCreator()) return null;
  const CreatorApplication = getTokenCreatorApplicationClass();
  if (!CreatorApplication) return null;

  if (activeCreator?.rendered) {
    activeCreator.tokenDocument = tokenDocument;
    activeCreator.onApplied = onApplied;
    activeCreator.bringToFront?.();
    // Re-targeting never replaces work in progress: the saved project opens only while the
    // creator is still empty (use Open project to switch on purpose).
    const project = shouldLoadProject(tokenDocument);
    if (project && !activeCreator.workspaces.token.source && !activeCreator.busy)
      void loadCreatorProject(activeCreator, project.path);
    return activeCreator;
  }

  activeCreator = new CreatorApplication({ tokenDocument, onApplied });
  return activeCreator.render(true);
}

export function getTokenCreatorApplicationClass() {
  if (TokenCreatorApplicationClass) return TokenCreatorApplicationClass;
  const api = globalThis.foundry?.applications?.api;
  if (!api?.ApplicationV2 || !api?.HandlebarsApplicationMixin) return null;

  const HandlebarsApplication = api.HandlebarsApplicationMixin(api.ApplicationV2);
  TokenCreatorApplicationClass = class Pf2eTokenerCreatorApplication extends HandlebarsApplication {
    static DEFAULT_OPTIONS = {
      id: 'pf2e-tokener-creator',
      classes: ['pf2e-tokener-app', 'pf2e-tokener-creator-app'],
      tag: 'section',
      window: {
        icon: 'fas fa-wand-magic-sparkles',
        resizable: false,
        title: 'Token Creator',
      },
      position: {
        width: 1000,
      },
    };

    static PARTS = {
      main: {
        template: CREATOR_TEMPLATE,
        // Keep the settings column's scroll position when the window re-renders.
        scrollable: ['.pf2e-tokener-creator-controls', '.pf2e-tokener-creator-stage'],
      },
    };

    constructor({ tokenDocument, onApplied } = {}) {
      super();
      this.tokenDocument = tokenDocument;
      this.onApplied = onApplied;
      this.creatorOptions = normalizeTokenCreatorOptions(readCreatorDefaults());
      if (AI_BACKGROUND_MODES.includes(this.creatorOptions.backgroundMode) && !areAiToolsEnabled())
        this.creatorOptions = { ...this.creatorOptions, backgroundMode: 'auto' };
      this.view = { zoom: 1, offsetX: 0, offsetY: 0 };
      this.portraitView = { zoom: 1, offsetX: 0, offsetY: 0 };
      this.editTarget = 'token';
      // The token and portrait can each have their own image. While `portrait` is null both
      // targets share the token workspace ("Same as token").
      // The Top-down tab's image is the AI top-down version of the token image.
      this.workspaces = {
        token: createWorkspace(),
        portrait: null,
        topDown: createTopDownWorkspace(),
      };
      this.topDownView = { zoom: 1, offsetX: 0, offsetY: 0 };
      this.busy = false;
      this._cutoutToken = 0;
      this.popOutMask = null;
      this.maskTool = null;
      this.brushSize = DEFAULT_BRUSH_SIZE;
      this.brushHardness = 1;
      this.showMask = false;
      this._maskVersion = 0;
      this._maskHistory = { undo: [], redo: [] };
      this._pointer = null;
      this.viewport = { scale: 1, panX: 0, panY: 0 };
      // Token animation: pins in source-image pixels, time as a fraction of the loop.
      this.animation = normalizeAnimation(null);
      this.animationTime = 0;
      // Selected pins in selection order; the first is the primary that keyframe controls edit.
      this.selectedPinIds = [];
      // Effect regions: source-image px canvases keyed by effect.region. One stable object; the
      // preview falls back to the frozen EMPTY_REGIONS only when it is missing.
      this.effectRegions = {};
      this.selectedEffectId = null;
      // What the region brush paints: the selected effect's region, or the selected pin's (a
      // region pin moves its painted area as one piece).
      this.regionTarget = 'effect';
      // The region tool draws a freehand outline (lasso) instead of brushing when on.
      this.regionLasso = false;
      this._regionVersion = 0;
      this.animationPlaying = false;
      this._animationFrame = null;
      // WebM encoding support, probed once when the creator first renders (false until then).
      this.animationSupported = false;
      this._animationProbe = null;
      this._onPaste = (event) => void handleCreatorPaste(this, event);
      this._onKeyDown = (event) => handleCreatorKeyDown(this, event);
      this._onKeyUp = (event) => {
        if (event.key === 'Shift' || event.key === 'Alt') refreshPointerMode(this, event);
      };
    }

    get title() {
      return localize('Creator.Title', 'Token Creator');
    }

    /** The workspace being edited: the portrait's own one when separate, else the token's. */
    get workspace() {
      if (this.editTarget === 'topdown')
        return (this.workspaces.topDown ??= createTopDownWorkspace());
      return this.editTarget === 'portrait' && this.workspaces.portrait
        ? this.workspaces.portrait
        : this.workspaces.token;
    }

    get source() {
      return this.workspace.source;
    }

    set source(value) {
      this.workspace.source = value;
    }

    get autoCutout() {
      return this.workspace.autoCutout;
    }

    set autoCutout(value) {
      this.workspace.autoCutout = value;
    }

    get cutout() {
      return this.workspace.cutout;
    }

    set cutout(value) {
      this.workspace.cutout = value;
    }

    get cleanup() {
      return this.workspace.cleanup;
    }

    set cleanup(value) {
      this.workspace.cleanup = value;
    }

    async _prepareContext(options) {
      const context = (await super._prepareContext?.(options)) ?? {};
      return { ...context, ...prepareCreatorContext(this) };
    }

    async _onRender(context, options) {
      await super._onRender?.(context, options);
      activateCreatorListeners(this);
      setCreatorPanel(this);
      syncMoreOptions(this);
      syncLayerControls(this);
      startAnimationSupportProbe(this);
      if (!this.source && !this._initialSourceRequested) {
        this._initialSourceRequested = true;
        // A token made in the creator reopens its saved project instead of starting over.
        const project = shouldLoadProject(this.tokenDocument);
        const tokenSrc =
          this.tokenDocument?._source?.texture?.src ?? this.tokenDocument?.texture?.src;
        const portrait = getDocumentActor(this.tokenDocument)?.img;
        if (project) void loadCreatorProject(this, project.path);
        else if (tokenSrc && isVideoPath(tokenSrc) && !isDefaultArtwork(tokenSrc))
          void loadCreatorSource(this, { path: tokenSrc });
        else if (portrait && !isDefaultArtwork(portrait))
          void loadCreatorSource(this, { path: portrait });
        else if (tokenSrc && !isDefaultArtwork(tokenSrc))
          void loadCreatorSource(this, { path: tokenSrc });
      } else {
        renderCreatorPreview(this);
      }
    }

    async _onClose(options) {
      globalThis.cancelAnimationFrame?.(this._previewFrame);
      this._previewFrame = null;
      stopAnimationPlayback(this);
      disposeVideoSource(this.workspaces?.token?.source?.video);
      disposeVideoSource(this.workspaces?.portrait?.source?.video);
      globalThis.removeEventListener?.('paste', this._onPaste);
      globalThis.removeEventListener?.('keydown', this._onKeyDown, true);
      globalThis.removeEventListener?.('keyup', this._onKeyUp, true);
      if (activeCreator === this) activeCreator = null;
      // The top-down model holds gigabytes of GPU memory; it reloads from the cache when needed.
      if (this._topDownStances) releaseTopDownModels();
      await super._onClose?.(options);
    }
  };
  return TokenCreatorApplicationClass;
}

function prepareCreatorContext(app) {
  const options = app.creatorOptions;
  const actions = getCreatedTokenApplyActions(app.tokenDocument);
  const kbd = (key) => `<kbd>${key}</kbd>`;
  return {
    options,
    previewSize: PREVIEW_SIZE,
    brushSize: app.brushSize,
    showBrushSize: isBrushSizeShown(app),
    brushHardness: Math.round((app.brushHardness ?? 1) * 100),
    showBrushHardness: isBrushHardnessShown(app),
    zoom: {
      min: ZOOM_MIN,
      max: ZOOM_MAX,
      value: getActiveView(app).zoom,
      label: formatZoom(getActiveView(app).zoom),
    },
    editTarget: app.editTarget,
    panel: getCreatorPanel(app),
    panels: CREATOR_PANELS.map((panel) => ({
      value: panel.value,
      icon: panel.icon,
      label: localize(`Creator.Panel.${panel.value}`, panel.value),
    })),
    canFlip: canFlip(app),
    editTargets: EDIT_TARGETS.filter(
      (target) => target.value !== 'topdown' || isTopDownEnabled(),
    ).map((target) => ({
      ...target,
      label: localize(`Creator.EditTarget.${target.value}`, target.value),
      selected: app.editTarget === target.value,
    })),
    portraitImage: app.workspaces.portrait ? 'separate' : 'linked',
    portraitImageModes: ['linked', 'separate'].map((mode) => ({
      value: mode,
      label: localize(`Creator.PortraitImage.${mode}`, mode),
      selected: (app.workspaces.portrait ? 'separate' : 'linked') === mode,
    })),
    portraitAspects: PORTRAIT_ASPECTS.map((aspect) => ({
      value: aspect,
      label: localize(`Creator.PortraitAspect.${aspect}`, aspect),
      selected: options.portraitAspect === aspect,
    })),
    portraitBackgrounds: PORTRAIT_BACKGROUNDS.map((background) => ({
      value: background,
      label: localize(`Creator.PortraitBackground.${background}`, background),
      selected: options.portraitBackground === background,
    })),
    aiTools: areAiToolsEnabled(),
    topDown: isTopDownEnabled(),
    topDownStances: TOP_DOWN_STANCES.map((stance) => ({
      value: stance,
      label: localize(`Creator.TopDownStance.${stance}`, stance),
      selected: getTopDownStance(app) === stance,
      made: Boolean(app._topDownStances?.[stance]?.workspace?.cutout),
    })),
    topDownHighDetail: isTopDownEnabled() && getTopDownHighDetail(app),
    topDownPose: app._topDownPose ?? '',
    topDownStanceValue: getTopDownStance(app),
    topDownFacings: TOP_DOWN_FACINGS.map((facing) => ({
      value: facing,
      label: localize(`Creator.TopDownFacing.${facing}`, facing),
      tooltip: localize(`Creator.TopDownFacingTooltip.${facing}`, ''),
      selected: getTopDownFacing(app) === facing,
    })),
    topDownLooks: isTopDownEnabled()
      ? (app._topDownLooks ??= getActorAppearance(app.tokenDocument))
      : '',
    backgroundModes: BACKGROUND_MODES.filter(
      (mode) => !AI_BACKGROUND_MODES.includes(mode) || areAiToolsEnabled(),
    ).map((mode) => ({
      value: mode,
      label: localize(`Creator.BackgroundModeShort.${mode}`, mode),
      tooltip: localize(`Creator.BackgroundMode.${mode}`, mode),
      selected: options.backgroundMode === mode,
    })),
    frameImageName: options.frameImage
      ? getFileLabel(options.frameImage)
      : localize('Creator.NoImage', 'None chosen'),
    fillImageName: options.fillImage
      ? getFileLabel(options.fillImage)
      : localize('Creator.NoImage', 'None chosen'),
    frameImageSrc: options.frameImage ? getAssetRoute(options.frameImage) : '',
    fillImageSrc: options.fillImage ? getAssetRoute(options.fillImage) : '',
    recentRings: getRecentRings(options),
    layerBlends: LAYER_BLENDS.map((blend) => ({
      value: blend,
      label: localize(`Creator.Layers.Blend.${blend}`, blend),
    })),
    layerMenuGroups: LAYER_MENU_GROUPS.map((group) => ({
      label: localize(`Creator.Layers.Group.${group.key}`, group.key),
      types: group.types.map((type) => ({
        value: type,
        icon: LAYER_ICONS[type],
        label: localize(`Creator.Layers.Type.${type}`, type),
        hint: localize(`Creator.Layers.TypeHint.${type}`, ''),
      })),
    })),
    frameInsides: FRAME_INSIDES.map((mode) => ({
      value: mode,
      label: localize(`Creator.FrameInside.${mode}`, mode),
      tooltip: localize(`Creator.FrameInsideTooltip.${mode}`, ''),
      selected: options.frameInside === mode,
    })),
    fillZoom: { min: FILL_ZOOM_MIN, max: FILL_ZOOM_MAX, label: formatZoom(options.fillZoom) },
    frameStyles: FRAME_STYLES.map((style) => ({
      value: style,
      label: localize(`Creator.FrameStyle.${style}`, style),
      tooltip: localize(`Creator.FrameStyleTooltip.${style}`, ''),
      selected: options.frameStyle === style,
    })),
    outputSizes: OUTPUT_SIZES.map((size) => ({
      value: size,
      label: `${size}px`,
      selected: options.outputSize === size,
    })),
    saveMenu: getSaveMenu(app, actions),
    animation: {
      available: app.animationSupported,
      time: formatLoopPercent(app.animationTime),
      timeValue: Math.round(app.animationTime * 1000) / 10,
      lengths: LOOP_LENGTHS.map((seconds) => ({
        value: seconds,
        label: `${seconds} s`,
        selected: app.animation.duration === seconds,
      })),
      presets: ANIMATION_PRESETS.map((preset) => {
        const key = `${preset[0].toUpperCase()}${preset.slice(1)}`;
        return {
          value: preset,
          icon: PRESET_ICONS[preset],
          label: localize(`Creator.Animate.${key}`, key),
          tooltip: localize(`Creator.Animate.${key}Tooltip`, PRESET_TOOLTIPS[preset]),
        };
      }),
      modes: ANIMATION_MODES.map((mode) => ({
        value: mode,
        label:
          mode === 'loop'
            ? localize('Creator.Animate.ModeLoop', 'Loop')
            : localize('Creator.Animate.ModePingPong', 'Ping-pong'),
        tooltip:
          mode === 'loop'
            ? localize(
                'Creator.Animate.ModeLoopTooltip',
                'Play the keyframes over and over. Switching keeps the existing keyframes; presets applied afterwards are shaped for this mode.',
              )
            : localize(
                'Creator.Animate.ModePingPongTooltip',
                'Play the keyframes forward, then backward. Switching keeps the existing keyframes; presets applied afterwards are shaped for this mode.',
              ),
        selected: app.animation.mode === mode,
      })),
      eases: KEYFRAME_EASES.map((ease) => ({
        value: ease,
        label: localize(
          `Creator.Animate.Ease${ease[0].toUpperCase()}${ease.slice(1)}`,
          `${ease[0].toUpperCase()}${ease.slice(1)}`,
        ),
      })),
      rotationMax: MAX_KEYFRAME_ROTATION,
      // Animations come from the Sequencer database, so they are offered only with Sequencer.
      effectTypes: EFFECT_TYPES.filter((type) => type !== 'sequencer' || hasSequencerCatalog()).map(
        (type) => ({
          value: type,
          label: getEffectTypeLabel(type),
        }),
      ),
      particleKinds: PARTICLE_KINDS.map((kind) => ({
        value: kind,
        label: getParticleKindLabel(kind),
      })),
    },
    labels: {
      animateTitle: localize('Creator.Animate.Title', 'Animate'),
      animateGroupMotion: localize('Creator.Animate.Group.Motion', 'Motion'),
      animateGroupTimeline: localize('Creator.Animate.Group.Timeline', 'Timeline'),
      animateGroupPin: localize('Creator.Animate.Group.Pin', 'Selected pin'),
      animatePlay: localize('Creator.Animate.Play', 'Play'),
      animatePause: localize('Creator.Animate.Pause', 'Pause'),
      animateAddKeyframe: localize('Creator.Animate.AddKeyframe', 'Add keyframe'),
      animateRemoveKeyframe: localize('Creator.Animate.RemoveKeyframe', 'Remove keyframe'),
      animateAuto: localize('Creator.Animate.AutoAnimate', 'Auto animate'),
      animateAutoTooltip: localize(
        'Creator.Animate.AutoAnimateTooltip',
        'Place pins on the head, chest, base and any protruding parts, with a gentle idle loop',
      ),
      animateLength: localize('Creator.Animate.Length', 'Loop length'),
      animateMode: localize('Creator.Animate.Mode', 'Playback'),
      animateEase: localize('Creator.Animate.Ease', 'Easing'),
      animateEaseTooltip: localize(
        'Creator.Animate.EaseTooltip',
        'How the selected pin moves from this keyframe to the next: smooth, steady, or holding still until it jumps',
      ),
      animateRotation: localize('Creator.Animate.Rotation', 'Rotation'),
      animateRotationTooltip: localize(
        'Creator.Animate.RotationTooltip',
        'Turns the art around the selected pin at this keyframe',
      ),
      animateHint: localize(
        'Creator.Animate.Hint',
        "Keep moves small: parts can't reveal what is behind them.",
      ),
      animateUnavailable: localize(
        'Creator.Animate.Unavailable',
        'Animated tokens need Foundry opened over https or localhost.',
      ),
      pinRegion: localize('Creator.Animate.PinRegion', 'Move a region'),
      pinRegionTooltip: localize(
        'Creator.Animate.PinRegionTooltip',
        'Paint the part this pin moves (F): the whole painted area shifts and turns with the pin as one piece, blending into the art around it',
      ),
      pinLock: localize('Creator.Animate.PinLock', 'Lock'),
      pinLockTooltip: localize(
        'Creator.Animate.PinLockTooltip',
        'Lock the selected pin so it never moves; with a painted region, that whole part stays still (a body while the wings flap).',
      ),
      pinRegionClear: localize('Creator.Animate.PinRegionClear', 'Plain pin'),
      pinRegionClearTooltip: localize(
        'Creator.Animate.PinRegionClearTooltip',
        'Forget the painted region: the pin bends the art around it again',
      ),
      pinRegionLasso: localize('Creator.Animate.PinRegionLasso', 'Lasso a region'),
      pinRegionLassoTooltip: localize(
        'Creator.Animate.PinRegionLassoTooltip',
        'Draw an outline around the part this pin moves; everything inside joins its region. Right or Alt drag cuts the outline out of it',
      ),
      pinTooltip: localize(
        'Creator.Animate.PinTooltip',
        'Pins: click to add or select, Shift+click to add to the selection, drag to move or keyframe at the current time, right-click to remove (P)',
      ),
      effectsTitle: localize('Creator.Animate.Effects.Title', 'Effects'),
      effectsType: localize('Creator.Animate.Effects.Type', 'Effect'),
      effectsKind: localize('Creator.Animate.Effects.Kind', 'Kind'),
      effectsAdd: localize('Creator.Animate.Effects.Add', 'Add'),
      effectsAddTooltip: localize(
        'Creator.Animate.Effects.AddTooltip',
        'Add an effect of this type. Effects loop seamlessly with the pins.',
      ),
      effectsEmpty: localize(
        'Creator.Animate.Effects.Empty',
        'No effects yet: add wind, a glow, flickering or particles.',
      ),
      regionTooltip: localize(
        'Creator.Animate.Effects.RegionTooltip',
        'Effect region brush (F): drag over the art where the selected effect applies, right-drag or Alt-drag to remove',
      ),
      source: localize('Creator.Source', 'Image'),
      browse: localize('Creator.Browse', 'Browse files'),
      openProject: localize('Creator.OpenProject', 'Open project'),
      openProjectTooltip: localize(
        'Creator.OpenProjectTooltip',
        'Open a saved Token Creator project (.tokener.json) to keep editing it.',
      ),
      upload: localize('Creator.Upload', 'Upload'),
      flipHorizontal: localize('Creator.FlipHorizontal', 'Flip horizontal'),
      flipHorizontalTooltip: localize(
        'Creator.FlipHorizontalTooltip',
        'Mirror the image left to right, with its touch-ups, pop-out, effect regions and pins. In Portrait mode a separate portrait image flips on its own; a portrait linked to the token flips the token too.',
      ),
      flipVertical: localize('Creator.FlipVertical', 'Flip vertical'),
      flipVerticalTooltip: localize(
        'Creator.FlipVerticalTooltip',
        'Mirror the image top to bottom, with its touch-ups, pop-out, effect regions and pins. In Portrait mode a separate portrait image flips on its own; a portrait linked to the token flips the token too.',
      ),
      portrait: localize('Creator.UsePortrait', 'Actor portrait'),
      portraitTooltip: localize(
        'Creator.UsePortraitTooltip',
        "Load the actor's portrait image as the art.",
      ),
      currentToken: localize('Creator.UseToken', 'Current token'),
      currentTokenTooltip: localize(
        'Creator.UseTokenTooltip',
        "Load the token's current image or WebM video as the art.",
      ),
      dropHint: localize(
        'Creator.DropHint',
        'Drop or paste an image here. Drag to move, scroll to zoom.',
      ),
      background: localize('Creator.Background', 'Remove background'),
      frameInside: localize('Creator.FrameInside.Title', 'Inside the frame'),
      fillColor: localize('Creator.FillColor', 'Colour'),
      tolerance: localize('Creator.Tolerance', 'Tolerance'),
      feather: localize('Creator.Feather', 'Edge softness'),
      aiHint: localize(
        'Creator.AiHint',
        'AI mode downloads a background removal model (~7 MB) on first use.',
      ),
      frame: localize('Creator.Frame', 'Frame'),
      layersTitle: localize('Creator.Layers.Title', 'Layers'),
      layerBlend: localize('Creator.Layers.Field.blend', 'Blend mode'),
      layerOpacity: localize('Creator.Layers.Opacity', 'Opacity'),
      panelsLabel: localize('Creator.PanelsLabel', 'Creator panels'),
      moreOptions: localize('Creator.MoreOptions', 'More options'),
      layerVariantsTooltip: localize(
        'Creator.Layers.VariantsTooltip',
        'Six versions of the current layers with new seeds and colours. Click one to use it.',
      ),
      layerPresetDelete: localize('Creator.Layers.PresetDelete', 'Delete preset'),
      layerAdd: localize('Creator.Layers.Add', 'Add layer'),
      layersGenerateTooltip: localize(
        'Creator.Layers.GenerateTooltip',
        'Make up a new set of layers',
      ),
      layersEmpty: localize(
        'Creator.Layers.Empty',
        'No layers yet. Add one, or roll the dice for a made-up set.',
      ),
      layerVariants: localize('Creator.Layers.Variants', 'Variants'),
      layerVariantsRoll: localize('Creator.Layers.VariantsRoll', 'Roll'),
      layerPresets: localize('Creator.Layers.Presets', 'Preset'),
      layerPresetName: localize('Creator.Layers.PresetName', 'Preset name'),
      layerPresetSave: localize('Creator.Layers.PresetSave', 'Save these layers as a preset'),
      borderWidth: localize('Creator.BorderWidth', 'Border width'),
      borderColor: localize('Creator.BorderColor', 'Border colour'),
      frameImage: localize('Creator.FrameImage', 'Choose ring image'),
      frameImageHintShort: localize(
        'Creator.FrameImageHintShort',
        'A ring picture with a see-through middle.',
      ),
      frameImageHint: localize(
        'Creator.FrameImageHint',
        'Any ring picture with a see-through middle. The art fills its opening; the ring is saved into the token image.',
      ),
      frameImageOver: localize('Creator.FrameImageOver', "Ring's shine over the creature"),
      frameImageOverTooltip: localize(
        'Creator.FrameImageOverTooltip',
        "Draw the ring picture's see-through middle (glass, shine) over the creature instead of behind it.",
      ),
      fillImage: localize('Creator.FillImage', 'Choose image'),
      fillMoveTooltip: localize(
        'Creator.FillMoveTooltip',
        'Move the background image: drag to move it, scroll to zoom it. Pick another tool to go back to the art.',
      ),
      fillZoom: localize('Creator.FillZoom', 'Background zoom'),
      fillReset: localize('Creator.FillReset', 'Centre and fit the background'),
      fillImageClear: localize('Creator.FillImageClear', 'Remove the background image'),
      fillImageHint: localize(
        'Creator.FillImageHint',
        'Shown behind the creature inside the frame, so it needs the background removed.',
      ),
      noImage: localize('Creator.NoImage', 'None chosen'),
      popOut: localize('Creator.PopOut', 'Pop out of frame'),
      breakoutRoom: localize('Creator.BreakoutRoom', 'Breakout room'),
      popOutShadow: localize('Creator.PopOutShadow', 'Shadow under popped parts'),
      breakoutRoomTooltip: localize(
        'Creator.BreakoutRoomTooltip',
        'Space around the frame for popped-out parts to reach past its edge. The token is scaled up in Foundry so the frame still fits the grid.',
      ),
      maskMoveTooltip: localize('Creator.MaskMoveTooltip', 'Move and zoom the art (V)'),
      maskPaintTooltip: localize(
        'Creator.MaskPaintTooltip',
        'Pop-out brush (B): drag over parts to pop them out of the frame, right-drag or Alt-drag to keep them inside',
      ),
      maskSelectTooltip: localize(
        'Creator.MaskSelectTooltip',
        'Click a part to pop it out, right-click to remove it (W). Downloads a selection model on first use.',
      ),
      maskUndoTooltip: localize('Creator.MaskUndoTooltip', 'Undo mask change (Ctrl+Z)'),
      maskRedoTooltip: localize('Creator.MaskRedoTooltip', 'Redo mask change (Ctrl+Shift+Z)'),
      maskAutoTooltip: localize(
        'Creator.MaskAutoTooltip',
        'Go back to popping out everything above the lower part of the frame (A)',
      ),
      maskClearTooltip: localize('Creator.MaskClearTooltip', 'Remove all pop-out areas.'),
      cleanupCutTooltip: localize(
        'Creator.CleanupCutTooltip',
        'Touch-up brush (Q): drag over leftovers to remove them, right-drag or Alt-drag to bring the original back',
      ),
      cleanupWandTooltip: localize(
        'Creator.CleanupWandTooltip',
        'Fill remove: click a patch of background to remove it, right-click to restore one (G)',
      ),
      cleanupReset: localize('Creator.CleanupReset', 'Reset touch-ups'),
      cleanupButton: localize('Creator.CleanupButton', 'Touch up'),
      viewOutTooltip: localize('Creator.ViewOutTooltip', 'Zoom the view out (-)'),
      viewInTooltip: localize('Creator.ViewInTooltip', 'Zoom the view in (=)'),
      viewResetTooltip: localize('Creator.ViewResetTooltip', 'Reset the view (0)'),
      viewLabel: `${Math.round(app.viewport.scale * 100)}%`,
      brushSize: localize('Creator.BrushSize', 'Brush size'),
      brushHardness: localize('Creator.BrushHardness', 'Hardness'),
      brushHardnessTooltip: localize(
        'Creator.BrushHardnessTooltip',
        'How sharp the pop-out brush edge is: lower values fade what pops out into the art.',
      ),
      maskShowTooltip: localize(
        'Creator.MaskShowTooltip',
        'Show what pops out even when no brush is in hand (M)',
      ),
      maskHintShort: localize(
        'Creator.MaskHintShort',
        'Outlined parts pop out; strokes may cross the frame edge.',
      ),
      maskHint: localize(
        'Creator.MaskHint',
        'Only the art outside the frame can pop out, so brush strokes may cross the frame edge. With a mask tool active, outlined parts pop out and faded parts stay inside.',
      ),
      shortcutsHeading: localize('Creator.Shortcuts', 'Shortcuts'),
      shortcuts: [
        {
          keys: `${kbd('-')} ${kbd('=')} ${kbd('0')} / ${kbd('Alt')} ${localize('Creator.ShortcutWheel', 'wheel')}`,
          label: localize('Creator.ShortcutView', 'View zoom'),
        },
        {
          keys: `${kbd('Middle')} ${localize('Creator.ShortcutDrag', 'drag')}`,
          label: localize('Creator.ShortcutViewPan', 'Pan view'),
        },
        {
          keys: `${kbd('Q')} ${kbd('G')}`,
          label: localize('Creator.ShortcutCleanup', 'Touch-up brush, fill remove'),
        },
        {
          keys: `${kbd('P')}`,
          label: localize(
            'Creator.ShortcutPin',
            'Pins: click to add, drag to move or keyframe, right-click to remove',
          ),
          tokenOnly: true,
        },
        {
          keys: `${kbd('F')}`,
          label: localize(
            'Creator.ShortcutRegion',
            'Effect region brush: paint where the selected effect applies',
          ),
          tokenOnly: true,
        },
        {
          keys: `${kbd('Shift')} ${localize('Creator.ShortcutDrag', 'drag')}`,
          label: localize('Creator.ShortcutPaint', 'Pop parts out (any tool)'),
          popOut: true,
        },
        {
          keys: `${kbd('Alt')} / ${kbd('Right')} ${localize('Creator.ShortcutDrag', 'drag')}`,
          label: localize('Creator.ShortcutErase', 'Keep parts inside (any tool)'),
          popOut: true,
        },
        {
          keys: `${kbd('B')} ${kbd('V')}`,
          label: localize('Creator.ShortcutTools', 'Pop-out brush, move'),
          popOut: true,
        },
        ...(areAiToolsEnabled()
          ? [
              {
                keys: `${kbd('W')} ${localize('Creator.ShortcutClick', 'click')}`,
                label: localize('Creator.ShortcutSelect', 'Select part (right-click removes)'),
                popOut: true,
              },
            ]
          : []),
        {
          keys: `${kbd('M')}`,
          label: localize('Creator.ShortcutShowMask', 'Show or hide what pops out'),
          popOut: true,
        },
        {
          keys: `${kbd('[')} ${kbd(']')} / ${kbd('Ctrl')} ${localize('Creator.ShortcutWheel', 'wheel')}`,
          label: localize('Creator.ShortcutBrush', 'Brush size'),
          popOut: true,
        },
        {
          keys: `${kbd('←')} ${kbd('→')} ${kbd('↑')} ${kbd('↓')} / ${kbd('Shift')}`,
          label: localize('Creator.ShortcutNudge', 'Nudge the active picture layer'),
          tokenOnly: true,
        },
        {
          keys: `${kbd('Ctrl')} ${kbd('Z')} / ${kbd('Ctrl')} ${kbd('Shift')} ${kbd('Z')}`,
          label: localize('Creator.ShortcutUndo', 'Undo / redo'),
          popOut: true,
        },
      ],
      ringHintShort: localize(
        'Creator.RingHintShort',
        'Foundry draws the ring around a see-through creature.',
      ),
      ringHint: localize(
        'Creator.RingHint',
        'Saves a transparent subject and enables the dynamic token ring. Foundry draws the ring.',
      ),
      ringEffectsTitle: localize('Creator.RingEffects.Title', 'Ring effects'),
      ringEffectsHint: localize(
        'Creator.RingEffects.Hint',
        'Foundry animates the ring itself, so these work without video.',
      ),
      ringEffectPulse: localize('Creator.RingEffects.Pulse', 'Pulse'),
      ringEffectGradient: localize('Creator.RingEffects.Gradient', 'Gradient'),
      ringEffectWave: localize('Creator.RingEffects.Wave', 'Wave'),
      ringEffectSpectral: localize('Creator.RingEffects.Spectral', 'Spectral'),
      ringColors: localize('Creator.RingColors', 'Set ring colours'),
      ringColor: localize('Creator.RingColor', 'Ring'),
      ringBackgroundColor: localize('Creator.RingBackgroundColor', 'Background'),
      zoom: localize('Creator.Zoom', 'Art size'),
      artSizeTooltip: localize(
        'Creator.ArtSizeTooltip',
        'How big the art is inside the token. The preview zoom is separate.',
      ),
      resetView: localize('Creator.ResetView', 'Reset position'),
      output: localize('Creator.Output', 'Output'),
      portraitHeading: localize('Creator.PortraitHeading', 'Portrait'),
      portraitImage: localize('Creator.PortraitImageLabel', 'Image'),
      portraitSeparateHint: localize(
        'Creator.PortraitSeparateHint',
        'Loading an image here changes the portrait only.',
      ),
      fromPortrait: localize('Creator.FromPortrait', 'Edited portrait'),
      autoCompose: localize('Creator.AutoCompose', 'Auto compose'),
      autoComposeTooltip: localize(
        'Creator.AutoComposeTooltip',
        'Frame the art and choose what pops out automatically, then pick from a few alternatives.',
      ),
      topDown: localize('Creator.TopDownGenerate', 'Generate top-down token'),
      topDownHeading: localize('Creator.TopDownHeading', 'Top-down token'),
      topDownStance: localize('Creator.TopDownStanceLabel', 'Stance'),
      topDownHighDetail: localize('Creator.TopDownHighDetail', 'High detail'),
      topDownPose: localize('Creator.TopDownPose', 'Pose'),
      pickCreature: localize('Creator.TopDownPickCreature', 'Pick the creature'),
      pickCreatureTooltip: localize(
        'Creator.TopDownPickCreatureTooltip',
        'Show the picture and click the creature to use only it (for scenes and group art). Shift-click adds more of it.',
      ),
      pickClick: localize('Creator.TopDownPickClick', 'Click'),
      pickClickTooltip: localize(
        'Creator.TopDownPickClickTooltip',
        'Click the creature to select all of it. Shift-click adds, right-click or Alt-click removes the part clicked.',
      ),
      pickWand: localize('Creator.TopDownPickWand', 'Wand'),
      pickWandTooltip: localize(
        'Creator.TopDownPickWandTooltip',
        'Click a part (a wing, a leg, the rock) to add just it; right-click or Alt removes it.',
      ),
      pickBrush: localize('Creator.TopDownPickBrush', 'Brush'),
      pickBrushTooltip: localize(
        'Creator.TopDownPickBrushTooltip',
        'Paint the selection on; right-drag or Alt erases it. Ctrl+wheel changes the size.',
      ),
      pickAuto: localize('Creator.TopDownPickAutoButton', 'Auto'),
      pickAutoTooltip: localize(
        'Creator.TopDownPickAutoTooltip',
        'Find the creature automatically again.',
      ),
      repaintTooltip: localize(
        'Creator.RepaintTooltip',
        'Repaint brush: paint the area to change (right-click erases), then write the change below.',
      ),
      repaintChange: localize('Creator.TopDownChange', 'Change'),
      repaintChangePlaceholder: localize(
        'Creator.TopDownChangePlaceholder',
        'e.g. a second, smaller pair of wings',
      ),
      repaintButton: localize('Creator.TopDownRepaint', 'Repaint the painted area'),
      repaintClear: localize('Creator.TopDownRepaintClear', 'Clear the painted area'),
      repaintHintShort: localize(
        'Creator.TopDownRepaintHintShort',
        'Paint where the change goes and describe it: only that area is redrawn.',
      ),
      repaintHint: localize(
        'Creator.TopDownRepaintHint',
        'Paint with the Repaint brush where the change goes (for a new part, from the body outwards), describe it, and only that area is redrawn.',
      ),
      topDownPosePlaceholder: localize(
        'Creator.TopDownPosePlaceholder',
        'e.g. rearing up, wings raised, roaring',
      ),
      topDownHighDetailTooltip: localize(
        'Creator.TopDownHighDetailTooltip',
        'Draws at 640 px instead of 512: finer hair, scales and gear, about twice as slow and needing more graphics memory. On by default for Large and bigger creatures.',
      ),
      topDownStanceTooltip: localize(
        'Creator.TopDownStanceTooltip',
        'Make the token in more stances: each keeps its own versions, and saving keeps every stance made, so the Token HUD can switch between them.',
      ),
      topDownHintShort: localize(
        'Creator.TopDownHintShort',
        'Redraws the portrait as seen from above. Saving makes both tokens.',
      ),
      topDownHint: localize(
        'Creator.TopDownHint',
        "The Portrait tab's image is redrawn as seen from directly above, with no frame or ring; the picture decides how it looks. Its background is removed with AI (RMBG-1.4, ~44 MB, non-commercial license). Saving makes both tokens; the Token HUD switches between them.",
      ),
      topDownLooks: localize('Creator.TopDownLooks', 'Image shows'),
      topDownLooksTooltip: localize(
        'Creator.TopDownLooksTooltip',
        'A few words saying what the picture shows, to help the AI recognise unusual creatures. It never replaces the picture. Left empty, the picture is described for you.',
      ),
      topDownLooksPlaceholder: localize(
        'Creator.TopDownLooksPlaceholder',
        'optional, e.g. a giant spider with a goblin rider',
      ),
      topDownDescribeTooltip: localize(
        'Creator.TopDownDescribeTooltip',
        'Describe the creature from the image (AI, ~1.4 GB download on first use).',
      ),
      topDownTooltip: localize(
        'Creator.TopDownTooltip',
        'Redraw the token image as seen from directly above (AI, runs on your graphics card), then pick one of three versions. The portrait keeps the regular image.',
      ),
      fromPortraitTooltip: localize(
        'Creator.FromPortraitTooltip',
        'Use the edited portrait as a new token image to frame and play with. The portrait keeps its own image.',
      ),
      portraitAspect: localize('Creator.PortraitAspectLabel', 'Shape'),
      portraitBackground: localize('Creator.PortraitBackgroundLabel', 'Background'),
      animatePortrait: localize('Creator.AnimatePortrait', 'Animate portrait'),
      animatePortraitTooltip: localize(
        'Creator.AnimatePortraitTooltip',
        'Save the portrait as an animated WebP that plays the token animation (15 fps, up to 512 px).',
      ),
      portraitHint: localize(
        'Creator.PortraitHint',
        'Actor, Portrait and Both save this portrait. Left untouched, the original image is used.',
      ),
      saveMore: localize('Creator.SaveMore', 'More ways to save'),
    },
  };
}

/**
 * The save button: the main part repeats the last choice (Token by default), the arrow opens a
 * menu of every place to save with what each one changes.
 */
function getSaveMenu(app, actions) {
  const byAction = new Map(actions.map((option) => [option.action, option]));
  const describe = (action) => ({
    action,
    label: localize(`Creator.SaveTo.${action}`, SAVE_LABELS[action] ?? action),
    description:
      action === 'save'
        ? localize(
            'Creator.SaveFileHint',
            'Write the image to your token art folder without changing the token or actor.',
          )
        : (byAction.get(action)?.tooltip ?? ''),
  });
  const main = resolveSaveChoice(app.creatorOptions.saveTarget, actions);
  return {
    main: describe(main),
    choices: getSaveChoices(actions).map((action) => ({
      ...describe(action),
      selected: action === main,
    })),
  };
}

const SAVE_LABELS = Object.freeze({
  token: 'Save to token',
  actor: 'Save to actor',
  portrait: 'Save as portrait',
  both: 'Save to token and actor',
  save: 'Save file only',
});

function isSaveMenuOpen(app) {
  return Boolean(getCreatorRoot(app)?.querySelector('[data-save-menu]:not([hidden])'));
}

function setSaveMenuOpen(app, open) {
  const root = getCreatorRoot(app);
  const menu = root?.querySelector('[data-save-menu]');
  if (!menu) return;
  menu.toggleAttribute('hidden', !open);
  root
    .querySelector('[data-creator-action="save-menu"]')
    ?.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (open) menu.querySelector('.is-selected, [data-save-action]')?.focus?.();
}

/** Saves to a menu choice and makes it the main button's choice from now on. */
async function chooseSave(app, action) {
  setSaveMenuOpen(app, false);
  const target = normalizeSaveTarget(action);
  if (!target) return;
  if (app.creatorOptions.saveTarget !== target) {
    app.creatorOptions = normalizeTokenCreatorOptions({
      ...app.creatorOptions,
      saveTarget: target,
    });
    saveCreatorDefaults(app.creatorOptions);
    syncSaveButton(app);
  }
  await runSave(app, target);
}

function syncSaveButton(app) {
  const root = getCreatorRoot(app);
  if (!root) return;
  const menu = getSaveMenu(app, getCreatedTokenApplyActions(app.tokenDocument));
  const main = root.querySelector('[data-creator-action="save-main"]');
  if (main) {
    main.dataset.saveAction = menu.main.action;
    main.dataset.tooltip = menu.main.description;
    const label = main.querySelector('[data-save-label]');
    if (label) label.textContent = menu.main.label;
  }
  root.querySelectorAll('[data-creator-action="save-choice"]').forEach((item) => {
    item.classList.toggle('is-selected', item.dataset.saveAction === menu.main.action);
  });
}

function runSave(app, action) {
  return createToken(app, action === 'save' ? null : action);
}

function activateCreatorListeners(app) {
  const root = normalizeHudElement(app.parts?.main) ?? normalizeHudElement(app.element);
  if (!root || root.dataset.pf2eTokenerCreatorBound) return;
  root.dataset.pf2eTokenerCreatorBound = 'true';

  globalThis.removeEventListener?.('paste', app._onPaste);
  globalThis.addEventListener?.('paste', app._onPaste);
  globalThis.removeEventListener?.('keydown', app._onKeyDown, true);
  globalThis.addEventListener?.('keydown', app._onKeyDown, true);
  globalThis.removeEventListener?.('keyup', app._onKeyUp, true);
  globalThis.addEventListener?.('keyup', app._onKeyUp, true);
  root.addEventListener('input', (event) => handleCreatorInput(app, event));
  root.addEventListener('change', (event) => void handleCreatorChange(app, event));
  root.addEventListener('click', (event) => void handleCreatorClick(app, event));
  bindLayerDragging(app, root);

  const canvas = root.querySelector('.pf2e-tokener-creator-preview');
  if (canvas) bindPreviewInteractions(app, canvas);
  syncMaskControls(app);
  syncAnimationControls(app);
}

/** Layer rows drag up and down the list to change the stack order, as in Photoshop. */
function bindLayerDragging(app, root) {
  const clearMarks = () =>
    root
      .querySelectorAll('.is-drop-above, .is-drop-below, .is-dragging')
      .forEach((row) => row.classList.remove('is-drop-above', 'is-drop-below', 'is-dragging'));
  const rowAt = (event) => event.target?.closest?.('[data-layer-row]');
  const isBelow = (row, event) => {
    const box = row.getBoundingClientRect();
    return event.clientY > box.top + box.height / 2;
  };
  // A drop only shows where the layer can draw: sparkles never go under the frame, say.
  const canDrop = (row, event) =>
    Boolean(
      moveLayerInStack(
        app.creatorOptions.layers,
        app._dragLayerId,
        row.dataset.layerRow,
        isBelow(row, event),
      ),
    );
  root.addEventListener('dragstart', (event) => {
    const row = rowAt(event);
    if (!row || row.classList.contains('is-fixed')) return;
    app._dragLayerId = row.dataset.layerRow;
    row.classList.add('is-dragging');
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', app._dragLayerId);
    }
  });
  root.addEventListener('dragover', (event) => {
    const row = rowAt(event);
    if (!row || !app._dragLayerId) return;
    const allowed = canDrop(row, event);
    root.querySelectorAll('.is-drop-above, .is-drop-below').forEach((other) => {
      if (other !== row || !allowed) other.classList.remove('is-drop-above', 'is-drop-below');
    });
    if (!allowed) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    const below = isBelow(row, event);
    row.classList.toggle('is-drop-above', !below);
    row.classList.toggle('is-drop-below', below);
  });
  root.addEventListener('drop', (event) => {
    const row = rowAt(event);
    const id = app._dragLayerId;
    if (!row || !id) return;
    event.preventDefault();
    event.stopPropagation();
    const below = isBelow(row, event);
    app._dragLayerId = null;
    clearMarks();
    moveLayerTo(app, id, row.dataset.layerRow, below);
  });
  root.addEventListener('dragend', () => {
    app._dragLayerId = null;
    clearMarks();
  });
  // Double-clicking a layer edits its name, as in Photoshop.
  root.addEventListener('dblclick', (event) => {
    const row = rowAt(event);
    if (!row || row.classList.contains('is-fixed')) return;
    const input = root.querySelector('[data-layer-name]');
    input?.focus?.();
    input?.select?.();
  });
}

function bindPreviewInteractions(app, canvas) {
  let drag = null;
  const updatePointer = (event) => {
    app._pointer = {
      ...getTokenPoint(app, canvas, event),
      mode: getPointerMode(app, event),
    };
  };

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener('mousedown', (event) => {
    if (event.button === 1) event.preventDefault();
  });
  canvas.addEventListener('pointerdown', (event) => {
    // The picker shows the portrait's image, so it takes clicks before the Top-down tab has one.
    const picking = app._topDownPicking && app.editTarget === 'topdown';
    if (!app.source && !picking) return;
    canvas.focus?.({ preventScroll: true });
    if (event.button === 1) {
      event.preventDefault();
      drag = {
        view: true,
        x: event.clientX,
        y: event.clientY,
        panX: app.viewport.panX,
        panY: app.viewport.panY,
      };
      canvas.setPointerCapture?.(event.pointerId);
      return;
    }
    if (isMovingFill(app)) {
      if (event.button !== 0) return;
      event.preventDefault();
      drag = {
        fill: true,
        x: event.clientX,
        y: event.clientY,
        offsetX: app.creatorOptions.fillOffsetX,
        offsetY: app.creatorOptions.fillOffsetY,
      };
      canvas.setPointerCapture?.(event.pointerId);
      return;
    }
    if (app.maskTool === 'pin') {
      event.preventDefault();
      if (!canEditPins(app)) return;
      drag = startPinDrag(app, getTokenPoint(app, canvas, event), event.button, event.shiftKey);
      if (drag) {
        drag.press = { x: event.clientX, y: event.clientY };
        canvas.setPointerCapture?.(event.pointerId);
      }
      return;
    }
    if (app.maskTool === 'region') {
      event.preventDefault();
      const key = startRegionStroke(app);
      if (!key) return;
      const mode = getStrokeMode({
        tool: 'region',
        button: event.button,
        shiftKey: event.shiftKey,
        altKey: event.altKey,
      });
      const point = getTokenPoint(app, canvas, event);
      if (app.regionLasso) {
        drag = { mode, region: key, lasso: [point] };
        app._lasso = drag;
        renderCreatorPreview(app);
      } else {
        drag = { mode, region: key, last: point };
        paintEffectRegion(app, key, point, point, mode);
      }
      canvas.setPointerCapture?.(event.pointerId);
      return;
    }
    // In the Layers panel the active picture moves and resizes on the preview, as in Photoshop.
    const layerHit =
      event.button === 0 ? hitLayerBox(app, getTokenPoint(app, canvas, event)) : null;
    if (layerHit) {
      event.preventDefault();
      stopAnimationPlayback(app);
      pushLayerHistory(app);
      drag = startLayerDrag(layerHit, getTokenPoint(app, canvas, event));
      canvas.setPointerCapture?.(event.pointerId);
      return;
    }
    // Painting an image layer's pop-out takes the brush from every other tool.
    if (getMaskLayer(app) && (event.button === 0 || event.button === 2)) {
      event.preventDefault();
      stopAnimationPlayback(app);
      const mode = getLayerMaskStrokeMode(event);
      const point = getTokenPoint(app, canvas, event);
      pushLayerHistory(app);
      drag = { mode, layerMask: true, last: point };
      paintLayerMask(app, point, point, mode);
      canvas.setPointerCapture?.(event.pointerId);
      return;
    }
    if (picking) {
      event.preventDefault();
      const pick = startTopDownPick(app, getTokenPoint(app, canvas, event), event);
      if (pick) {
        drag = pick;
        canvas.setPointerCapture?.(event.pointerId);
      }
      return;
    }
    if (app.maskTool === 'repaint' && app.editTarget === 'topdown' && app.cutout) {
      event.preventDefault();
      const point = getTokenPoint(app, canvas, event);
      const mode = event.button === 2 || event.altKey ? 'erase' : 'paint';
      drag = { mode, repaint: true, last: point };
      paintRepaintMask(app, point, point, mode);
      canvas.setPointerCapture?.(event.pointerId);
      return;
    }
    if (isCleanupTool(app.maskTool) && app.cutout) {
      event.preventDefault();
      const point = getTokenPoint(app, canvas, event);
      if (app.maskTool === 'wand') {
        fillCleanup(app, point, event.button === 2 || event.altKey ? 'restore' : 'cut');
        return;
      }
      const mode = getStrokeMode({
        tool: app.maskTool,
        button: event.button,
        shiftKey: event.shiftKey,
        altKey: event.altKey,
      });
      pushMaskHistory(app, 'cleanup');
      drag = { mode, cleanup: true, last: point };
      paintCleanup(app, point, point, mode);
      canvas.setPointerCapture?.(event.pointerId);
      return;
    }
    if (app.maskTool === 'select' && canMask(app) && !event.shiftKey) {
      event.preventDefault();
      void selectPopOutPart(app, getTokenPoint(app, canvas, event), {
        remove: event.button === 2 || event.altKey,
      });
      return;
    }
    const mode = canMask(app)
      ? getStrokeMode({
          tool: app.maskTool,
          button: event.button,
          shiftKey: event.shiftKey,
          altKey: event.altKey,
        })
      : null;
    if (mode) {
      event.preventDefault();
      stopAnimationPlayback(app);
      pushMaskHistory(app);
      const point = getTokenPoint(app, canvas, event);
      drag = { mode, last: point };
      paintPopOutMask(app, point, point, mode);
    } else if (event.button === 0) {
      const view = getActiveView(app);
      drag = {
        x: event.clientX,
        y: event.clientY,
        offsetX: view.offsetX,
        offsetY: view.offsetY,
      };
    } else {
      return;
    }
    canvas.setPointerCapture?.(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    updatePointer(event);
    if (!drag) {
      syncLayerCursor(app, canvas, getTokenPoint(app, canvas, event));
      syncBrushCursor(app);
      renderCreatorPreviewSoon(app);
      return;
    }
    if (drag.layerMove) {
      dragLayer(app, drag, getTokenPoint(app, canvas, event));
      return;
    }
    if (drag.view) {
      const ratio = canvas.width / (canvas.clientWidth || canvas.width);
      app.viewport.panX = drag.panX + (event.clientX - drag.x) * ratio;
      app.viewport.panY = drag.panY + (event.clientY - drag.y) * ratio;
      renderCreatorPreviewSoon(app);
      return;
    }
    if (drag.fill) {
      // Offsets are fractions of the opening, so the picture follows the pointer.
      const ratio = canvas.width / (canvas.clientWidth || canvas.width) / app.viewport.scale;
      const side = Math.max(1, getPopOutRadius(app, canvas.width) * 2);
      setFillView(
        app,
        {
          fillOffsetX: drag.offsetX + ((event.clientX - drag.x) * ratio) / side,
          fillOffsetY: drag.offsetY + ((event.clientY - drag.y) * ratio) / side,
        },
        { save: false },
      );
      return;
    }
    if (drag.pinId) {
      // A small tremor on a press is still a click: it neither keyframes nor keeps the selection.
      if (!drag.moved && !isPastDragDeadZone(drag.press, { x: event.clientX, y: event.clientY }))
        return;
      dragPin(app, drag, getTokenPoint(app, canvas, event));
      return;
    }
    if (drag.lasso) {
      const point = getTokenPoint(app, canvas, event);
      const last = drag.lasso.at(-1);
      if (Math.hypot(point.x - last.x, point.y - last.y) >= LASSO_SPACING) {
        drag.lasso.push(point);
        renderCreatorPreviewSoon(app);
      }
      return;
    }
    if (drag.mode) {
      const point = getTokenPoint(app, canvas, event);
      if (drag.layerMask) paintLayerMask(app, drag.last, point, drag.mode);
      else if (drag.pick) paintTopDownPick(app, drag.last, point, drag.mode);
      else if (drag.repaint) paintRepaintMask(app, drag.last, point, drag.mode);
      else if (drag.cleanup) paintCleanup(app, drag.last, point, drag.mode);
      else if (drag.region) paintEffectRegion(app, drag.region, drag.last, point, drag.mode);
      else paintPopOutMask(app, drag.last, point, drag.mode);
      drag.last = point;
      return;
    }
    const ratio = canvas.width / (canvas.clientWidth || canvas.width) / app.viewport.scale;
    const frame = getEditFrameSize(app, canvas.width);
    const view = getActiveView(app);
    view.offsetX = drag.offsetX + ((event.clientX - drag.x) * ratio) / frame.width;
    view.offsetY = drag.offsetY + ((event.clientY - drag.y) * ratio) / frame.height;
    renderCreatorPreviewSoon(app);
  });
  const endDrag = () => {
    const wasPin = Boolean(drag?.pinId);
    if (wasPin && drag.narrow && !drag.moved) {
      app.selectedPinIds = [drag.pinId];
      renderCreatorPreview(app);
    }
    if (drag?.fill) saveCreatorDefaults(app.creatorOptions);
    if (drag?.lasso) fillEffectRegionLasso(app, drag.region, drag.lasso, drag.mode);
    app._lasso = null;
    if (drag?.region) finishRegionStroke(app);
    if (drag?.layerMask) commitLayerMask(app);
    if (drag?.layerMove) {
      saveCreatorDefaults(app.creatorOptions);
      renderLayerList(app);
    }
    if (drag?.pick) {
      app._pickErasing = false;
      const source = getPortraitWorkspace(app)?.source;
      if (source) updatePickBox(app, source);
      renderCreatorPreview(app);
    }
    drag = null;
    syncMaskControls(app);
    if (wasPin) syncAnimationControls(app);
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('pointerleave', () => {
    if (drag) return;
    app._pointer = null;
    syncBrushCursor(app);
    renderCreatorPreview(app);
  });
  canvas.addEventListener(
    'wheel',
    (event) => {
      const picking = app._topDownPicking && app.editTarget === 'topdown';
      if (!app.source && !picking) return;
      event.preventDefault();
      if (picking) {
        if ((event.ctrlKey || event.metaKey) && app._topDownPickTool === 'brush')
          setBrushSize(app, stepBrushSize(app.brushSize, event.deltaY < 0 ? 1 : -1));
        renderCreatorPreview(app);
        return;
      }
      if (event.altKey) {
        setViewScale(app, stepViewScale(app.viewport.scale, event.deltaY < 0 ? 1 : -1));
        return;
      }
      if (isMovingFill(app)) {
        setFillView(app, {
          fillZoom: app.creatorOptions.fillZoom * (event.deltaY < 0 ? 1.05 : 1 / 1.05),
        });
        return;
      }
      if ((event.ctrlKey || event.metaKey) && (canMask(app) || app.maskTool === 'region')) {
        setBrushSize(app, stepBrushSize(app.brushSize, event.deltaY < 0 ? 1 : -1));
        return;
      }
      setCreatorZoom(app, getActiveView(app).zoom * (event.deltaY < 0 ? 1.05 : 1 / 1.05));
    },
    { passive: false },
  );
  canvas.addEventListener('dragover', (event) => event.preventDefault());
  canvas.addEventListener('drop', (event) => void handleCreatorDrop(app, event));
}

function handleCreatorKeyDown(app, event) {
  if (!app.rendered) return;
  if (event.key === 'Escape' && isSaveMenuOpen(app)) {
    event.preventDefault();
    event.stopPropagation();
    setSaveMenuOpen(app, false);
    return;
  }
  if (event.target?.dataset && 'layerName' in event.target.dataset) {
    // Enter keeps the new name, Esc goes back to the old one.
    if (event.key === 'Escape') event.target.value = getSelectedLayer(app)?.name ?? '';
    if (event.key === 'Enter' || event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      event.target.blur?.();
    }
    return;
  }
  if (!isCreatorKeyboardTarget(app, event)) return;
  if (nudgeActiveLayer(app, event)) return;
  const command = getMaskShortcut(event);
  if (!command) {
    if (event.key === 'Shift' || event.key === 'Alt') refreshPointerMode(app, event);
    return;
  }
  // Esc leaves layer painting or background moving before it does anything else.
  if (event.key === 'Escape' && leaveCreatorMode(app)) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  if (command === 'tool-move' && event.key === 'Escape' && !app.maskTool) return;
  if (!app.cutout) return;

  event.preventDefault();
  event.stopPropagation();
  switch (command) {
    case 'tool-paint':
      selectMaskTool(app, 'paint');
      return;
    case 'tool-erase':
      selectMaskTool(app, 'erase');
      return;
    case 'tool-select':
      if (areAiToolsEnabled()) selectMaskTool(app, 'select');
      return;
    case 'tool-cut':
    case 'tool-restore':
    case 'tool-wand':
      selectMaskTool(app, command.replace('tool-', ''));
      return;
    case 'tool-move':
      if (
        event.key === 'Escape' &&
        getPinToolEscapeAction({
          maskTool: app.maskTool,
          selectedCount: app.selectedPinIds.length,
        }) === 'clear-selection'
      ) {
        app.selectedPinIds = [];
        syncAnimationControls(app);
        renderCreatorPreview(app);
        return;
      }
      setMaskTool(app, null);
      return;
    case 'tool-pin':
      selectPinTool(app);
      return;
    case 'tool-region':
      selectRegionTool(app);
      return;
    case 'swap':
      if (app.maskTool === 'region') return;
      if (isCleanupTool(app.maskTool))
        selectMaskTool(app, app.maskTool === 'cut' ? 'restore' : 'cut');
      else selectMaskTool(app, app.maskTool === 'paint' ? 'erase' : 'paint');
      return;
    case 'auto':
      resetPopOutMask(app);
      return;
    case 'mask-show':
      toggleShowMask(app);
      return;
    case 'brush-smaller':
    case 'brush-larger':
      setBrushSize(app, stepBrushSize(app.brushSize, command === 'brush-larger' ? 1 : -1));
      return;
    case 'undo':
      undoMask(app);
      return;
    case 'redo':
      redoMask(app);
      return;
    case 'view-in':
    case 'view-out':
      setViewScale(app, stepViewScale(app.viewport.scale, command === 'view-in' ? 1 : -1));
      return;
    case 'view-reset':
      resetViewport(app);
      return;
  }
}

function isCreatorKeyboardTarget(app, event) {
  const root = getCreatorRoot(app);
  if (!root) return false;
  if (event.target?.closest?.(TEXT_ENTRY_SELECTOR)) return false;
  const active = globalThis.document?.activeElement;
  if (active && root.contains(active)) return true;
  return Boolean(app._pointer);
}

function refreshPointerMode(app, event) {
  if (!app._pointer) return;
  app._pointer.mode = getPointerMode(app, event);
  syncBrushCursor(app);
  renderCreatorPreview(app);
}

export function handleCreatorInput(app, event) {
  const target = event.target;
  const name = target?.name;
  if (target?.dataset?.effectParam) {
    updateEffectParam(app, target);
    return;
  }
  if (target?.dataset?.layerParam) {
    beginLayerGesture(app);
    updateLayerParam(app, target);
    return;
  }
  if (name === 'layerOpacity') {
    beginLayerGesture(app);
    const layer = getSelectedLayer(app);
    const value = Number(target.value);
    if (layer && Number.isFinite(value))
      setLayerValues(app, layer.id, { opacity: clamp(value, 0, 100) / 100 });
    return;
  }
  if (name === 'zoom') {
    setCreatorZoom(app, Number(target.value));
    return;
  }
  if (name === 'topDownLooks') {
    app._topDownLooks = target.value;
    return;
  }
  if (name === 'topDownStance') {
    if (TOP_DOWN_STANCES.includes(target.value) && !app.busy) setTopDownStance(app, target.value);
    else syncTopDownStances(app);
    return;
  }
  if (name === 'topDownChange') {
    app._topDownChange = target.value;
    return;
  }
  if (name === 'topDownPose') {
    app._topDownPose = target.value;
    return;
  }
  if (name === 'topDownHighDetail') {
    app._topDownHighDetail = Boolean(target.checked);
    return;
  }
  if (name === 'topDownFacing') {
    if (TOP_DOWN_FACINGS.includes(target.value)) app._topDownFacing = target.value;
    return;
  }
  if (name === 'brushSize') {
    setBrushSize(app, Number(target.value));
    return;
  }
  if (name === 'brushHardness') {
    app.brushHardness = clamp(Number(target.value) / 100, 0, 1);
    return;
  }
  if (name === 'animationTime') {
    stopAnimationPlayback(app);
    setAnimationTime(app, Number(target.value) / 100);
    return;
  }
  if (name === 'animationRotation') {
    const degrees = Math.max(
      -MAX_KEYFRAME_ROTATION,
      Math.min(MAX_KEYFRAME_ROTATION, Number(target.value) || 0),
    );
    setPrimaryKeyframe(app, { rot: (degrees * Math.PI) / 180 });
    return;
  }
  if (!getCreatorOptionKey(name, app.creatorOptions)) return;

  const room = app.creatorOptions.breakoutRoom;
  // Dragging the background's zoom slider; the change event ends it.
  app._fillAdjusting = name === 'fillZoom';
  updateCreatorOption(app, target);
  updateValueLabel(target);
  // The art shrinks or grows with the frame, so more room only adds space around it.
  if (name === 'breakoutRoom' && isPopOutEnabled(app)) {
    app.view = scaleViewForRoom(app.view, room, app.creatorOptions.breakoutRoom);
    syncZoomInput(app);
  }
  if (name === 'tolerance' || name === 'feather') scheduleCutout(app);
  else renderCreatorPreview(app);
}

export async function handleCreatorChange(app, event) {
  const target = event.target;
  if (target?.name === 'upload') {
    const file = target.files?.[0];
    target.value = '';
    if (file) await loadCreatorSource(app, { file });
    return;
  }
  if (target?.name === 'editTarget') {
    setEditTarget(app, target.value);
    return;
  }
  if (target?.name === 'portraitImage') {
    setPortraitImageMode(app, target.value);
    return;
  }
  if (target?.name === 'animationDuration') {
    app.animation = normalizeAnimation({ ...app.animation, duration: Number(target.value) });
    syncAnimationControls(app);
    return;
  }
  if (target?.name === 'animationMode') {
    if (!ANIMATION_MODES.includes(target.value)) return;
    app.animation = normalizeAnimation({ ...app.animation, mode: target.value });
    syncAnimationControls(app);
    renderCreatorPreview(app);
    return;
  }
  if (target?.name === 'effectType') {
    syncEffectControls(app);
    return;
  }
  if (target?.name === 'effectRegion') {
    setEffectRegionMode(app, target.value === 'painted');
    return;
  }
  if (target?.dataset?.effectParam) return;
  if (target?.name === 'layerOpacity' || target?.name === 'layerBlend') {
    if (target.name === 'layerBlend') beginLayerGesture(app);
    app._layerGesture = false;
    const layer = getSelectedLayer(app);
    if (layer && target.name === 'layerBlend')
      setLayerValues(app, layer.id, { blend: target.value });
    saveCreatorDefaults(app.creatorOptions);
    // The row names a blend mode other than Normal; the opacity box shows what was kept.
    renderLayerList(app);
    return;
  }
  if (target?.name === 'layerPreset') {
    applyLayerPreset(app, target.value === '' ? -1 : Number(target.value));
    return;
  }
  if (target?.dataset && 'layerName' in target.dataset) {
    renameLayer(app, target.dataset.layerId, target.value);
    return;
  }
  if (target?.dataset && 'layerPopout' in target.dataset) {
    const id = target.dataset.layerId;
    const place = target.checked ? 'popout' : 'behind';
    setLayers(
      app,
      app.creatorOptions.layers.map((layer) => (layer.id === id ? { ...layer, place } : layer)),
      { keepVariants: true },
    );
    return;
  }
  if (target?.dataset?.layerParam) {
    beginLayerGesture(app);
    app._layerGesture = false;
    updateLayerParam(app, target);
    saveCreatorDefaults(app.creatorOptions);
    // A new style or place changes which settings the layer shows.
    if (target.type === 'radio') syncLayerControls(app);
    return;
  }
  if (target?.name === 'animationEase') {
    if (KEYFRAME_EASES.includes(target.value)) setPrimaryKeyframe(app, { ease: target.value });
    return;
  }
  if (!getCreatorOptionKey(target?.name, app.creatorOptions)) return;
  updateCreatorOption(app, target);
  saveCreatorDefaults(app.creatorOptions);
  if (app._fillAdjusting) {
    app._fillAdjusting = false;
    renderCreatorPreview(app);
  }
  if (target.name === 'portraitBackground') syncPortraitControls(app);
  if (target.name === 'frameStyle' || target.name === 'frameInside') {
    syncFrameControls(app);
    syncMaskControls(app);
    renderCreatorPreview(app);
  }
  if (
    target.name === 'popOut' ||
    target.name === 'breakoutRoom' ||
    target.name === 'popOutShadow'
  ) {
    if (!app.creatorOptions.popOut) setMaskTool(app, null);
    syncFrameControls(app);
    syncMaskControls(app);
    renderCreatorPreview(app);
  }
  if (target.name === 'backgroundMode') {
    syncBackgroundControls(app);
    if (!canUsePopOutTools(app) && ['paint', 'erase', 'select'].includes(app.maskTool))
      setMaskTool(app, null);
    await updateAllCutouts(app);
    syncMaskControls(app);
  }
  if (target.name === 'portraitImage') return;
}

async function handleCreatorClick(app, event) {
  // A click anywhere outside the save button closes its menu.
  if (!event.target?.closest?.('[data-save-group]') && isSaveMenuOpen(app))
    setSaveMenuOpen(app, false);
  const button = event.target?.closest?.('[data-creator-action]');
  if (!button) return;
  event.preventDefault();
  if (app.busy) return;

  switch (button.dataset.creatorAction) {
    case 'browse':
      openCreatorFilePicker(app);
      return;
    case 'open-project':
      openProjectFilePicker(app);
      return;
    case 'browse-frame-image':
      openFrameAssetPicker(app, 'frameImage');
      return;
    case 'use-frame-image':
      if (button.dataset.path) setFrameAssetPath(app, 'frameImage', button.dataset.path);
      return;
    case 'browse-fill-image':
      openFrameAssetPicker(app, 'fillImage');
      return;
    case 'clear-fill-image':
      setFrameAssetPath(app, 'fillImage', '');
      return;
    case 'fill-move':
      setFillMove(app, !app.fillMove);
      return;
    case 'fill-reset':
      setFillView(app, { fillZoom: 1, fillOffsetX: 0, fillOffsetY: 0 });
      return;
    case 'panel':
      setCreatorPanel(app, button.dataset.panelButton);
      return;
    case 'layer-menu':
      toggleLayerMenu(app);
      return;
    case 'layer-add':
      addLayer(app, button.dataset.type);
      return;
    case 'layer-image-browse':
      openLayerImagePicker(app, button.dataset.layerId);
      return;
    case 'layer-mask-paint':
      setMaskLayer(
        app,
        app._maskLayerId === button.dataset.layerId ? null : button.dataset.layerId,
      );
      return;
    case 'mode-done':
      leaveCreatorMode(app);
      return;
    case 'layer-mask-reset':
      resetLayerMask(app, button.dataset.layerId);
      return;
    case 'layer-fixed-open':
      if (event.target?.closest?.('[data-creature-mask-thumb]')) {
        toggleMaskPainting(app, 'creature');
        return;
      }
      setCreatorPanel(app, button.dataset.panel);
      return;
    case 'layer-open':
      app._openLayerId = button.dataset.layerId;
      // As in Photoshop, clicking a layer's mask thumbnail picks the layer and paints its mask.
      if (event.target?.closest?.('[data-layer-mask-thumb]')) {
        toggleMaskPainting(app, button.dataset.layerId);
        return;
      }
      renderLayerList(app);
      renderCreatorPreview(app);
      return;
    case 'layer-preset-confirm':
      saveLayerPreset(app);
      return;
    case 'layers-generate':
      setLayers(app, generateLayerStack(randomSeed()));
      return;
    case 'layer-toggle':
    case 'layer-up':
    case 'layer-down':
    case 'layer-reseed':
    case 'layer-remove':
    case 'layer-duplicate':
    case 'layer-lock':
      editLayer(app, button.dataset.layerId, button.dataset.creatorAction);
      return;
    case 'layers-variants':
      rollLayerVariants(app);
      return;
    case 'layer-variant': {
      const variant = app._layerVariants?.[Number(button.dataset.index)];
      if (variant) setLayers(app, variant, { keepVariants: true });
      return;
    }
    case 'layer-preset-save':
      toggleLayerPresetName(app);
      return;
    case 'layer-preset-delete':
      deleteLayerPreset(app, app._layerPresetIndex);
      return;
    case 'upload':
      getCreatorRoot(app)?.querySelector('input[name="upload"]')?.click();
      return;
    case 'flip-x':
    case 'flip-y':
      if (canFlip(app)) flipWorkspace(app, button.dataset.creatorAction === 'flip-x' ? 'x' : 'y');
      return;
    case 'portrait': {
      const portrait = getDocumentActor(app.tokenDocument)?.img;
      if (portrait) await loadCreatorSource(app, { path: portrait });
      return;
    }
    case 'current-token': {
      const tokenSrc = app.tokenDocument?._source?.texture?.src ?? app.tokenDocument?.texture?.src;
      if (tokenSrc) await loadCreatorSource(app, { path: tokenSrc });
      return;
    }
    case 'mask-move':
      setMaskTool(app, null);
      return;
    case 'mask-pin':
      selectPinTool(app);
      return;
    case 'mask-region':
      selectRegionTool(app);
      return;
    case 'pin-region':
      selectPinRegionTool(app);
      return;
    case 'pin-region-lasso':
      selectPinRegionTool(app, { lasso: true });
      return;
    case 'pin-lock':
      togglePinLock(app);
      return;
    case 'pin-region-clear':
      clearPinRegion(app);
      return;
    case 'effect-add':
      await addCreatorEffect(app);
      return;
    case 'effect-sequencer-pick':
      await changeSequencerClip(app);
      return;
    case 'effect-select':
      selectCreatorEffect(app, button.dataset.effectId);
      return;
    case 'effect-remove':
      removeCreatorEffect(app, button.dataset.effectId);
      return;
    case 'animation-play':
      if (app.animationPlaying) stopAnimationPlayback(app);
      else startAnimationPlayback(app);
      return;
    case 'keyframe-add':
      addKeyframeAtTime(app);
      return;
    case 'keyframe-remove':
      removeKeyframeAtTime(app);
      return;
    case 'keyframe-seek':
      stopAnimationPlayback(app);
      setAnimationTime(app, Number(button.dataset.time));
      return;
    case 'animation-preset':
      applyAnimationPreset(app, button.dataset.preset);
      return;
    case 'animation-auto':
      await runAutoAnimate(app);
      if (app.editTarget === 'topdown') void keepTopDown(app, { images: false });
      return;
    case 'mask-paint':
    case 'mask-select':
    case 'mask-cut':
    case 'mask-wand':
      selectMaskTool(app, button.dataset.creatorAction.replace('mask-', ''));
      return;
    case 'mask-undo':
      undoMask(app);
      return;
    case 'mask-redo':
      redoMask(app);
      return;
    case 'auto-compose':
      await runAutoCompose(app);
      return;
    case 'compose-pick':
      await applyComposeCandidate(app, Number(button.dataset.composeIndex));
      return;
    case 'token-from-portrait':
      await useEditedPortraitAsToken(app);
      return;
    case 'top-down':
      await runTopDown(app);
      return;
    case 'top-down-describe':
      await describeTopDownCreature(app);
      return;
    case 'mask-repaint':
      if (app.editTarget === 'topdown' && app.cutout)
        setMaskTool(app, app.maskTool === 'repaint' ? null : 'repaint');
      return;
    case 'top-down-pick-creature':
      setTopDownPicking(app, !app._topDownPicking);
      return;
    case 'top-down-pick-tool':
      setTopDownPickTool(app, button.dataset.pickTool);
      return;
    case 'top-down-pick-auto':
      resetTopDownPick(app);
      return;
    case 'top-down-repaint':
      await runTopDownRepaint(app);
      return;
    case 'top-down-repaint-clear':
      if (app.workspaces.topDown) app.workspaces.topDown.repaintMask = null;
      renderCreatorPreview(app);
      return;
    case 'top-down-pick':
      await applyTopDownOption(app, Number(button.dataset.topDownIndex));
      void keepTopDown(app, { images: false });
      return;
    case 'cleanup-reset':
      if (!app.cleanup.keep && !app.cleanup.remove) return;
      pushMaskHistory(app, 'cleanup');
      app.cleanup = { keep: null, remove: null };
      refreshCleanCutout(app);
      return;
    case 'mask-auto':
      resetPopOutMask(app);
      return;
    case 'mask-show':
      toggleShowMask(app);
      return;
    case 'mask-clear':
      if (!app.cutout) return;
      pushMaskHistory(app, 'popout');
      app.popOutMask = createCanvas(app.cutout.width, app.cutout.height);
      app._maskVersion += 1;
      syncMaskControls(app);
      renderCreatorPreview(app);
      return;
    case 'view-in':
    case 'view-out':
      setViewScale(
        app,
        stepViewScale(app.viewport.scale, button.dataset.creatorAction === 'view-in' ? 1 : -1),
      );
      return;
    case 'view-reset':
      resetViewport(app);
      return;
    case 'reset-view':
      if (app.editTarget === 'portrait') app.portraitView = { zoom: 1, offsetX: 0, offsetY: 0 };
      else if (app.editTarget === 'topdown') app.topDownView = { zoom: 1, offsetX: 0, offsetY: 0 };
      else app.view = { zoom: 1, offsetX: 0, offsetY: 0 };
      syncZoomInput(app);
      renderCreatorPreview(app);
      return;
    case 'save-main':
      setSaveMenuOpen(app, false);
      await runSave(app, button.dataset.saveAction);
      return;
    case 'save-menu':
      setSaveMenuOpen(app, !isSaveMenuOpen(app));
      return;
    case 'save-choice':
      await chooseSave(app, button.dataset.saveAction);
      return;
  }
}

async function handleCreatorPaste(app, event) {
  if (!app.rendered) return;
  const active = globalThis.document?.activeElement;
  const root = getCreatorRoot(app);
  if (active && root && !root.contains(active) && active !== globalThis.document.body) return;
  const file = [...(event.clipboardData?.items ?? [])]
    .find((item) => item.type?.startsWith('image/'))
    ?.getAsFile?.();
  if (!file) return;
  event.preventDefault();
  await loadCreatorSource(app, { file });
}

async function handleCreatorDrop(app, event) {
  event.preventDefault();
  const file = [...(event.dataTransfer?.files ?? [])].find(
    (entry) => entry.type?.startsWith('image/') || isVideoFile(entry),
  );
  if (file) {
    await loadCreatorSource(app, { file });
    return;
  }
  const path = readDroppedImagePath(event.dataTransfer);
  if (path) await loadCreatorSource(app, { path });
}

function readDroppedImagePath(dataTransfer) {
  const text = dataTransfer?.getData?.('text/plain');
  if (!text) return '';
  try {
    const data = JSON.parse(text);
    return data?.texture?.src ?? data?.src ?? data?.img ?? '';
  } catch {
    return /\.(avif|webp|png|jpe?g|gif|webm)(\?.*)?$/i.test(text) ? text : '';
  }
}

function openCreatorFilePicker(app) {
  const FilePicker = getFilePickerImplementation();
  if (!FilePicker) return;
  const current = app.source?.path ?? getDocumentActor(app.tokenDocument)?.img ?? '';
  new FilePicker({
    type: 'imagevideo',
    current,
    callback: (path) => void loadCreatorSource(app, { path }),
  }).render(true);
}

/** Browses for the custom ring image or the background image drawn into the token. */
function openFrameAssetPicker(app, key) {
  const FilePicker = getFilePickerImplementation();
  if (!FilePicker) return;
  new FilePicker({
    type: 'image',
    current: app.creatorOptions[key] || '',
    callback: (path) => {
      if (key === 'frameImage') saveRecentRings(addRecentPath(readRecentRings(), path));
      setFrameAssetPath(app, key, path);
    },
  }).render(true);
}

/** `list` with `path` put first: no repeats, no empty entries, at most `limit` long. */
export function addRecentPath(list, path, limit = RECENT_RINGS_LIMIT) {
  const paths = [path, ...(Array.isArray(list) ? list : [])]
    .map((entry) => normalizePath(entry))
    .filter(Boolean);
  return [...new Set(paths)].slice(0, limit);
}

function readRecentRings() {
  return addRecentPath(readSetting(TOKEN_CREATOR_RECENT_RINGS_SETTING_KEY), '');
}

function saveRecentRings(list) {
  try {
    void globalThis.game?.settings?.set?.(MODULE_ID, TOKEN_CREATOR_RECENT_RINGS_SETTING_KEY, list);
  } catch {}
}

/**
 * The rings to offer: those picked before, in the order they were picked, plus the one in use
 * when it was chosen before the list existed. Using one from the list does not reorder it.
 */
function getRecentRings(options) {
  const recent = readRecentRings();
  const current = options.frameImage;
  const paths = current && !recent.includes(current) ? addRecentPath(recent, current) : recent;
  return paths.map((path) => ({
    path,
    src: getAssetRoute(path),
    name: getFileLabel(path),
    selected: path === current,
  }));
}

/* -------------------------------------------- */
/*  Side panels                                 */
/* -------------------------------------------- */

/**
 * The side panels, in rail order, and the tabs each one belongs to. Only one panel shows at a
 * time; the rail switches between them.
 */
export const CREATOR_PANELS = Object.freeze([
  { value: 'topdown', icon: 'fa-circle-down', targets: ['topdown'] },
  { value: 'image', icon: 'fa-image', targets: ['token', 'portrait'] },
  { value: 'cutout', icon: 'fa-scissors', targets: ['token', 'portrait'] },
  { value: 'portrait', icon: 'fa-image-portrait', targets: ['portrait'] },
  { value: 'frame', icon: 'fa-circle-dot', targets: ['token'] },
  { value: 'layers', icon: 'fa-layer-group', targets: ['token'] },
  { value: 'animate', icon: 'fa-person-running', targets: ['token', 'topdown'] },
]);

/** The panels a tab shows, in rail order. */
export function getAvailablePanels(editTarget, { topDown = true } = {}) {
  return CREATOR_PANELS.filter(
    (panel) => panel.targets.includes(editTarget) && (panel.value !== 'topdown' || topDown),
  ).map((panel) => panel.value);
}

/** The panel to show on a tab: the one asked for when the tab has it, else the tab's first. */
export function resolveCreatorPanel(panel, editTarget, options) {
  const available = getAvailablePanels(editTarget, options);
  return available.includes(panel) ? panel : (available[0] ?? 'image');
}

function getCreatorPanel(app) {
  return resolveCreatorPanel(app._panel, app.editTarget ?? 'token', {
    topDown: isTopDownEnabled(),
  });
}

/** "More options" in Frame holds ring effects and pop-out extras; hidden when neither applies. */
function syncMoreOptions(app) {
  const { frameStyle, popOut } = app.creatorOptions;
  getCreatorRoot(app)
    ?.querySelector('[data-more-options]')
    ?.toggleAttribute('hidden', !(frameStyle === 'ring' || popOut));
}

function setCreatorPanel(app, panel) {
  if (panel) app._panel = panel;
  const shown = getCreatorPanel(app);
  const root = getCreatorRoot(app);
  getCreatorSection(app)?.setAttribute('data-panel', shown);
  const available = getAvailablePanels(app.editTarget ?? 'token', { topDown: isTopDownEnabled() });
  root?.querySelectorAll('[data-panel-button]').forEach((button) => {
    const value = button.dataset.panelButton;
    button.toggleAttribute('hidden', !available.includes(value));
    button.classList.toggle('is-active', value === shown);
    button.setAttribute('aria-pressed', value === shown ? 'true' : 'false');
  });
  // The toolbar only shows this panel's tools, so a tool from another panel stops here.
  if (app.maskTool && !isToolInPanel(app.maskTool, shown)) setMaskTool(app, null);
  if (app._maskLayerId && shown !== 'layers') setMaskLayer(app, null);
  if (app.fillMove && !['image', 'frame'].includes(shown)) setFillMove(app, false);
  // Each panel starts at its top.
  if (panel) {
    const controls = root?.querySelector('.pf2e-tokener-creator-controls');
    if (controls) controls.scrollTop = 0;
    // The Layers panel draws the active picture's move box on the preview.
    renderCreatorPreview(app);
  }
}

/* -------------------------------------------- */
/*  Procedural layers panel                     */
/* -------------------------------------------- */

const LAYER_VARIANT_COUNT = 6;
const LAYER_VARIANT_SIZE = 72;
const LAYER_PRESET_LIMIT = 24;
const LAYER_ICONS = Object.freeze({
  aura: 'fa-sun',
  pattern: 'fa-border-all',
  runes: 'fa-circle-notch',
  sparkles: 'fa-star',
  vignette: 'fa-circle-half-stroke',
  shadow: 'fa-cloud',
  outline: 'fa-pen',
  tint: 'fa-droplet',
  image: 'fa-image',
});

function setLayers(app, layers, { keepVariants = false } = {}) {
  pushLayerHistory(app);
  app.creatorOptions = normalizeTokenCreatorOptions({ ...app.creatorOptions, layers });
  if (!keepVariants) app._layerVariants = null;
  saveCreatorDefaults(app.creatorOptions);
  syncLayerControls(app);
  renderCreatorPreview(app);
}

/** One undo step for the layer stack, taken before it changes. */
function pushLayerHistory(app) {
  if (app._maskHistory) pushMaskHistory(app, 'layers');
}

/**
 * Slider drags, colour picks and typing send many inputs: the first one of a gesture takes the
 * undo step, and the closing change event ends the gesture.
 */
function beginLayerGesture(app) {
  if (app._layerGesture) return;
  app._layerGesture = true;
  pushLayerHistory(app);
}

function toggleLayerMenu(app, open) {
  const root = getCreatorRoot(app);
  const menu = root?.querySelector('[data-layer-menu]');
  if (!menu) return;
  const show = open ?? menu.hasAttribute('hidden');
  menu.toggleAttribute('hidden', !show);
  root
    .querySelector('[data-creator-action="layer-menu"]')
    ?.setAttribute('aria-expanded', show ? 'true' : 'false');
}

function addLayer(app, type) {
  toggleLayerMenu(app, false);
  const layers = app.creatorOptions.layers;
  if (layers.length >= MAX_LAYERS) {
    setCreatorStatus(
      app,
      localize('Creator.Layers.Full', 'A token can have up to {count} layers.').replace(
        '{count}',
        String(MAX_LAYERS),
      ),
      true,
    );
    return;
  }
  const layer = createLayer(LAYER_TYPES.includes(type) ? type : LAYER_TYPES[0]);
  // New layers go on top of the stack and open, ready to tune.
  app._openLayerId = layer.id;
  setLayers(app, [...layers, layer]);
  if (layer.type === 'image') openLayerImagePicker(app, layer.id);
}

function openLayerImagePicker(app, id) {
  const FilePicker = getFilePickerImplementation();
  const layer = app.creatorOptions.layers.find((entry) => entry.id === id);
  if (!FilePicker || !layer) return;
  new FilePicker({
    type: 'image',
    current: layer.path || '',
    callback: (path) =>
      setLayers(
        app,
        app.creatorOptions.layers.map((entry) =>
          entry.id === id ? { ...entry, path: normalizePath(path) } : entry,
        ),
        { keepVariants: true },
      ),
  }).render(true);
}

/** The panel lists the top layer first; the stack is kept bottom first, so "up" moves later. */
function editLayer(app, id, action) {
  const layers = [...app.creatorOptions.layers];
  const index = layers.findIndex((layer) => layer.id === id);
  if (index < 0) return;
  const layer = layers[index];
  // A locked layer can still be shown, hidden, moved in the stack, copied or unlocked.
  if (layer.locked && (action === 'layer-remove' || action === 'layer-reseed')) return;
  if (action === 'layer-remove') layers.splice(index, 1);
  else if (action === 'layer-toggle') layers[index] = { ...layer, enabled: !layer.enabled };
  else if (action === 'layer-reseed') layers[index] = { ...layer, seed: randomSeed() };
  else if (action === 'layer-lock') {
    layers[index] = { ...layer, locked: !layer.locked };
    setLayers(app, layers, { keepVariants: true });
    // Locking the layer whose mask is being painted puts the brush down.
    if (!layer.locked && app._maskLayerId === id) setMaskLayer(app, null);
    return;
  } else if (action === 'layer-duplicate') {
    const copy = duplicateLayer(layers, id, {
      id: createLayer(layer.type).id,
      name: localize('Creator.Layers.CopyName', '{name} copy')
        .replace('{name}', getLayerName(layer))
        .slice(0, LAYER_NAME_MAX),
    });
    if (!copy) {
      setCreatorStatus(
        app,
        localize('Creator.Layers.Full', 'A token can have up to {count} layers.').replace(
          '{count}',
          String(MAX_LAYERS),
        ),
        true,
      );
      return;
    }
    app._openLayerId = copy[index + 1].id;
    setLayers(app, copy, { keepVariants: true });
    return;
  } else {
    // Up and down follow the panel's stack, across the frame where the layer can draw there.
    const moved = stepLayerInStack(layers, id, action === 'layer-up' ? -1 : 1);
    if (!moved) return;
    setLayers(app, moved);
    return;
  }
  setLayers(app, layers);
}

/** The layer's own name, or its type when it has none. */
function getLayerName(layer) {
  return layer.name || localize(`Creator.Layers.Type.${layer.type}`, layer.type);
}

function renameLayer(app, id, value) {
  const name = String(value ?? '')
    .trim()
    .slice(0, LAYER_NAME_MAX);
  const layer = app.creatorOptions.layers.find((entry) => entry.id === id);
  if (!layer || layer.name === name) return;
  setLayers(
    app,
    app.creatorOptions.layers.map((entry) => (entry.id === id ? { ...entry, name } : entry)),
    { keepVariants: true },
  );
}

/**
 * Arrow keys nudge the active picture on the Layers panel, Shift for bigger steps. A held key
 * is one undo step.
 */
function nudgeActiveLayer(app, event) {
  if (app.editTarget !== 'token' || getCreatorPanel(app) !== 'layers') return false;
  if (event.ctrlKey || event.metaKey || event.altKey) return false;
  // Sliders, menus and text boxes keep their own arrow keys.
  if (event.target?.closest?.('input, select, textarea, [contenteditable="true"]')) return false;
  const layer = getSelectedLayer(app);
  const offsets = layer?.enabled ? getImageLayerNudge(layer, event.key, event) : null;
  if (!offsets) return false;
  event.preventDefault();
  event.stopPropagation();
  if (!event.repeat) pushLayerHistory(app);
  setLayerValues(app, layer.id, offsets);
  saveCreatorDefaults(app.creatorOptions);
  renderLayerList(app);
  return true;
}

function updateLayerParam(app, input) {
  const id = input.dataset.layerId;
  const key = input.dataset.layerParam;
  const value = input.type === 'range' ? Number(input.value) : input.value;
  const layers = app.creatorOptions.layers.map((layer) =>
    layer.id === id ? { ...layer, [key]: value } : layer,
  );
  app.creatorOptions = normalizeTokenCreatorOptions({ ...app.creatorOptions, layers });
  const label = input
    .closest?.('.pf2e-tokener-creator-slider')
    ?.querySelector('.pf2e-tokener-creator-value');
  if (label) label.textContent = formatLayerValue(key, value);
  // The row's thumbnail follows the layer's settings.
  drawLayerThumbs(app, id);
  renderCreatorPreview(app);
}

function formatLayerValue(key, value) {
  if (key === 'scale') return `${Number(value).toFixed(2)}x`;
  if (key === 'offsetX' || key === 'offsetY') {
    const percent = Math.round(Number(value) * 100);
    return `${percent > 0 ? '+' : ''}${percent}%`;
  }
  return `${Math.round(Number(value) * 100)}%`;
}

/** Variants of the current layers, or made-up sets when there are none yet. */
function rollLayerVariants(app) {
  const seed = randomSeed();
  const layers = app.creatorOptions.layers;
  app._layerVariants = layers.length
    ? rollVariants(layers, seed, LAYER_VARIANT_COUNT)
    : Array.from({ length: LAYER_VARIANT_COUNT }, (_, index) =>
        generateLayerStack(seed + index * 7919),
      );
  renderLayerVariants(app);
}

function readLayerPresets() {
  const presets = readSetting(TOKEN_CREATOR_LAYER_PRESETS_SETTING_KEY);
  return Array.isArray(presets)
    ? presets
        .filter((preset) => preset && typeof preset.name === 'string')
        .map((preset) => ({ name: preset.name, layers: normalizeLayers(preset.layers) }))
    : [];
}

function writeLayerPresets(presets) {
  try {
    void globalThis.game?.settings?.set?.(
      MODULE_ID,
      TOKEN_CREATOR_LAYER_PRESETS_SETTING_KEY,
      presets.slice(0, LAYER_PRESET_LIMIT),
    );
  } catch {}
}

function toggleLayerPresetName(app) {
  const root = getCreatorRoot(app);
  const row = root?.querySelector('[data-layer-preset-name]');
  if (!row) return;
  if (!app.creatorOptions.layers.length) {
    setCreatorStatus(app, localize('Creator.Layers.PresetEmpty', 'Add a layer first.'), true);
    return;
  }
  const show = row.hasAttribute('hidden');
  row.toggleAttribute('hidden', !show);
  if (show) row.querySelector('input')?.focus?.();
}

function saveLayerPreset(app) {
  const layers = app.creatorOptions.layers;
  if (!layers.length) {
    setCreatorStatus(app, localize('Creator.Layers.PresetEmpty', 'Add a layer first.'), true);
    return;
  }
  const root = getCreatorRoot(app);
  const input = root?.querySelector('input[name="layerPresetName"]');
  const presets = readLayerPresets();
  const name =
    String(input?.value ?? '')
      .trim()
      .slice(0, 40) ||
    localize('Creator.Layers.PresetDefaultName', 'Preset {count}').replace(
      '{count}',
      String(presets.length + 1),
    );
  // A preset with the same name is replaced.
  const next = [{ name, layers }, ...presets.filter((preset) => preset.name !== name)];
  writeLayerPresets(next);
  app._layerPresets = next.slice(0, LAYER_PRESET_LIMIT);
  app._layerPresetIndex = 0;
  if (input) input.value = '';
  root?.querySelector('[data-layer-preset-name]')?.setAttribute('hidden', '');
  renderLayerPresets(app);
}

function applyLayerPreset(app, index) {
  const preset = (app._layerPresets ?? readLayerPresets())[index];
  app._layerPresetIndex = preset ? index : -1;
  if (preset)
    setLayers(
      app,
      preset.layers.map((layer) => ({ ...layer, id: undefined })),
    );
  else renderLayerPresets(app);
}

function deleteLayerPreset(app, index) {
  const presets = [...(app._layerPresets ?? readLayerPresets())];
  if (!presets[index]) return;
  presets.splice(index, 1);
  writeLayerPresets(presets);
  app._layerPresets = presets;
  app._layerPresetIndex = -1;
  renderLayerPresets(app);
}

function syncLayerControls(app) {
  renderLayerList(app);
  renderLayerVariants(app);
  renderLayerPresets(app);
}

function renderLayerList(app) {
  const root = getCreatorRoot(app);
  const list = root?.querySelector('[data-layer-list]');
  if (!list) return;
  const layers = app.creatorOptions.layers ?? [];
  // Top first, as in an image editor, with the frame and the creature as fixed rows among them.
  const rows = getLayerStackRows(layers);
  // As in Photoshop, one layer is always the active one while there are any: the top one by default.
  if (!layers.some((layer) => layer.id === app._openLayerId))
    app._openLayerId = rows.find((row) => row.kind === 'layer')?.layer.id ?? null;
  const selected = getSelectedLayer(app);
  list.innerHTML = rows
    .map((row) =>
      row.kind === 'layer'
        ? renderLayerRow(
            row.layer,
            row.layer.id === app._openLayerId,
            row.layer.id === app._maskLayerId,
          )
        : renderFixedLayerRow(row.kind, {
            mask: row.kind === 'creature' && canUsePopOutTools(app),
            painting: isPaintingCreatureMask(app),
          }),
    )
    .join('');
  root.querySelector('[data-layer-empty]')?.toggleAttribute('hidden', layers.length > 0);
  syncLayerToolbar(app, selected);
  const props = root.querySelector('[data-layer-props]');
  if (props) {
    props.innerHTML = selected
      ? renderLayerProps(
          selected,
          {
            up: Boolean(stepLayerInStack(layers, selected.id, -1)),
            down: Boolean(stepLayerInStack(layers, selected.id, 1)),
          },
          selected.id === app._maskLayerId,
        )
      : '';
    props.toggleAttribute('hidden', !selected);
  }
  drawLayerThumbs(app);
  drawCreatureMaskThumb(app);
}

function getSelectedLayer(app) {
  return app.creatorOptions.layers?.find((layer) => layer.id === app._openLayerId) ?? null;
}

/** Blend mode and opacity above the list act on the active layer, as in Photoshop. */
function syncLayerToolbar(app, layer = getSelectedLayer(app)) {
  const root = getCreatorRoot(app);
  const toolbar = root?.querySelector('[data-layer-toolbar]');
  if (!toolbar) return;
  toolbar.toggleAttribute('hidden', !layer);
  const blend = toolbar.querySelector('[data-layer-blend]');
  if (blend) {
    const usable = Boolean(layer && !layer.locked && getLayerFields(layer.type).blend);
    blend.value = usable ? layer.blend : 'normal';
    blend.disabled = !usable;
  }
  const opacity = toolbar.querySelector('[data-layer-opacity]');
  if (opacity) opacity.disabled = Boolean(layer?.locked);
  if (opacity && layer && globalThis.document?.activeElement !== opacity)
    opacity.value = String(Math.round(layer.opacity * 100));
}

/** Sets settings of one layer while dragging or typing, without rebuilding the panel. */
function setLayerValues(app, id, values) {
  app.creatorOptions = normalizeTokenCreatorOptions({
    ...app.creatorOptions,
    layers: app.creatorOptions.layers.map((layer) =>
      layer.id === id ? { ...layer, ...values } : layer,
    ),
  });
  drawLayerThumbs(app, id);
  renderCreatorPreview(app);
}

/**
 * One line of the list, as in Photoshop: show/hide, a thumbnail of the layer (and of its pop-out
 * mask), its name. Clicking it makes it the active layer; rows drag to reorder.
 */
function renderLayerRow(layer, selected = false, painting = false) {
  const id = escapeAttribute(layer.id);
  const name = getLayerName(layer);
  const typeName = layer.name ? localize(`Creator.Layers.Type.${layer.type}`, layer.type) : '';
  const detail =
    layer.type === 'image'
      ? layer.path
        ? getFileLabel(layer.path)
        : localize('Creator.Layers.NoImage', 'No image chosen')
      : layer.type === 'pattern'
        ? localize(`Creator.Layers.Style.${layer.style}`, layer.style)
        : '';
  const toggle = escapeAttribute(localize('Creator.Layers.Toggle', 'Show or hide'));
  const thumb =
    getLayerStage(layer) === 'creature'
      ? `<span class="pf2e-tokener-creator-layer-thumb is-icon" aria-hidden="true"><i class="fas ${LAYER_ICONS[layer.type]}"></i></span>`
      : `<canvas class="pf2e-tokener-creator-layer-thumb" data-layer-thumb="${id}" width="${LAYER_THUMB_SIZE}" height="${LAYER_THUMB_SIZE}" aria-hidden="true"></canvas>`;
  const maskThumb =
    layer.type === 'image' && layer.place === 'popout'
      ? `<canvas class="pf2e-tokener-creator-layer-thumb is-mask${painting ? ' is-painting' : ''}" data-layer-mask-thumb="${id}" width="${LAYER_THUMB_SIZE}" height="${LAYER_THUMB_SIZE}" aria-hidden="true"></canvas>`
      : '';
  const blend =
    layer.blend && layer.blend !== 'normal'
      ? localize(`Creator.Layers.Blend.${layer.blend}`, layer.blend)
      : '';
  const effect = getLayerZone(layer) === 'creature' ? ' is-effect' : '';
  return `<div class="pf2e-tokener-creator-layer${selected ? ' is-selected' : ''}${layer.enabled ? '' : ' is-hidden'}${effect}" data-layer-row="${id}" draggable="true">
      <button type="button" class="pf2e-tokener-creator-icon-button pf2e-tokener-creator-layer-eye" data-creator-action="layer-toggle" data-layer-id="${id}" data-tooltip="${toggle}" aria-label="${toggle}" aria-pressed="${layer.enabled ? 'true' : 'false'}"><i class="fas ${layer.enabled ? 'fa-eye' : 'fa-eye-slash'}"></i></button>
      <button type="button" class="pf2e-tokener-creator-layer-title" data-creator-action="layer-open" data-layer-id="${id}" aria-pressed="${selected ? 'true' : 'false'}">
        ${thumb}${maskThumb}
        <span class="pf2e-tokener-creator-layer-text">
          <span class="pf2e-tokener-creator-layer-name">${escapeText(name)}</span>
          ${typeName || detail || blend ? `<span class="pf2e-tokener-creator-layer-detail">${escapeText([typeName, detail, blend].filter(Boolean).join(' · '))}</span>` : ''}
        </span>
        ${layer.locked ? `<i class="fas fa-lock pf2e-tokener-creator-layer-locked" data-tooltip="${escapeAttribute(localize('Creator.Layers.Locked', 'Locked'))}" aria-label="${escapeAttribute(localize('Creator.Layers.Locked', 'Locked'))}"></i>` : ''}
      </button>
    </div>`;
}

/**
 * The frame or the creature: fixed rows in the stack that layers sit above or below. They do not
 * move; clicking one opens its own panel.
 */
function renderFixedLayerRow(kind, { mask = false, painting = false } = {}) {
  const frame = kind === 'frame';
  const maskTip = escapeAttribute(
    localize('Creator.Layers.CreatureMaskHint', 'Paint what pops out of the frame'),
  );
  const maskThumb = mask
    ? `<canvas class="pf2e-tokener-creator-layer-thumb is-mask${painting ? ' is-painting' : ''}" data-creature-mask-thumb width="${LAYER_THUMB_SIZE}" height="${LAYER_THUMB_SIZE}" data-tooltip="${maskTip}" aria-label="${maskTip}" role="img"></canvas>`
    : '';
  const name = frame
    ? localize('Creator.Layers.Fixed.frame', 'Frame')
    : localize('Creator.Layers.Fixed.creature', 'Creature');
  const tooltip = escapeAttribute(
    frame
      ? localize('Creator.Layers.Fixed.frameHint', 'Open the Frame settings')
      : localize('Creator.Layers.Fixed.creatureHint', 'Open the Image settings'),
  );
  return `<div class="pf2e-tokener-creator-layer is-fixed" data-layer-row="${kind}">
      <span class="pf2e-tokener-creator-layer-eye pf2e-tokener-creator-layer-lock" aria-hidden="true"><i class="fas fa-lock"></i></span>
      <button type="button" class="pf2e-tokener-creator-layer-title" data-creator-action="layer-fixed-open" data-panel="${frame ? 'frame' : 'image'}" data-tooltip="${tooltip}" aria-label="${escapeAttribute(name)}">
        <span class="pf2e-tokener-creator-layer-thumb is-icon" aria-hidden="true"><i class="fas ${frame ? 'fa-circle-dot' : 'fa-dragon'}"></i></span>${maskThumb}
        <span class="pf2e-tokener-creator-layer-text"><span class="pf2e-tokener-creator-layer-name">${escapeText(name)}</span></span>
      </button>
    </div>`;
}

/** The active layer's settings, below the list (Photoshop's Properties panel). */
function renderLayerProps(layer, can = {}, painting = false) {
  const id = escapeAttribute(layer.id);
  const fields = getLayerFields(layer.type);
  const typeName = localize(`Creator.Layers.Type.${layer.type}`, layer.type);
  const locked = layer.locked;
  const iconButton = (action, icon, tooltip, disabled = false, pressed = null) => {
    const text = escapeAttribute(tooltip);
    const state = pressed === null ? '' : ` aria-pressed="${pressed ? 'true' : 'false'}"`;
    return `<button type="button" class="pf2e-tokener-creator-icon-button${pressed ? ' is-active' : ''}" data-creator-action="${action}" data-layer-id="${id}" data-tooltip="${text}" aria-label="${text}"${state}${disabled ? ' disabled' : ''}><i class="fas ${icon}"></i></button>`;
  };
  const renameLabel = escapeAttribute(localize('Creator.Layers.Rename', 'Layer name'));
  const param = (key) => `data-layer-id="${id}" data-layer-param="${key}"`;
  const slider = (key, min, max, step, label) =>
    `<label class="pf2e-tokener-creator-slider"><span>${escapeText(label)}</span><span class="pf2e-tokener-creator-value">${formatLayerValue(key, layer[key])}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${layer[key]}" ${param(key)} /></label>`;
  const swatch = (key, label) =>
    `<label class="pf2e-tokener-creator-swatch"><input type="color" value="${layer[key]}" ${param(key)} /><span>${escapeText(label)}</span></label>`;
  // A short list of choices as pills: one click, every option in view.
  const pills = (key, values, prefix) =>
    `<div class="pf2e-tokener-creator-pills" role="radiogroup" aria-label="${escapeAttribute(localize(`Creator.Layers.Field.${key}`, key))}">${values
      .map(
        (value) =>
          `<label><input type="radio" name="layer-${id}-${key}" value="${value}"${layer[key] === value ? ' checked' : ''} ${param(key)} /><span>${escapeText(localize(`${prefix}.${value}`, value))}</span></label>`,
      )
      .join('')}</div>`;
  const imageRow = fields.path
    ? `<div class="pf2e-tokener-creator-row"><button type="button" class="pf2e-tokener-creator-button" data-creator-action="layer-image-browse" data-layer-id="${id}"><i class="fas fa-image"></i> ${escapeText(localize('Creator.Layers.ChooseImage', 'Choose image'))}</button></div>`
    : '';
  const moveHint =
    fields.offset && layer.path
      ? `<p class="pf2e-tokener-creator-hint">${escapeText(localize('Creator.Layers.MoveHint', 'Drag the picture on the preview to move it; drag a corner to resize.'))}</p>`
      : '';
  const body = [
    imageRow,
    moveHint,
    fields.style ? pills('style', PATTERN_STYLES, 'Creator.Layers.Style') : '',
    // Where a layer draws is where it sits in the stack; only a picture behind the creature has
    // one more choice: whether its top also breaks out over the frame.
    fields.path && getLayerZone(layer) === 'behind'
      ? `<label class="pf2e-tokener-creator-check"><input type="checkbox" data-layer-id="${id}" data-layer-popout${layer.place === 'popout' ? ' checked' : ''} /><span class="pf2e-tokener-creator-checkbox" aria-hidden="true"></span><span>${escapeText(localize('Creator.Layers.PopOut', 'Pop out over the frame'))}</span></label>`
      : '',
    layer.place === 'popout' && fields.path ? renderLayerMaskRow(layer, id, painting) : '',
    fields.color || fields.color2
      ? `<div class="pf2e-tokener-creator-colors">${fields.color ? swatch('color', localize('Creator.Layers.Field.color', 'Colour')) : ''}${fields.color2 ? swatch('color2', localize('Creator.Layers.Field.color2', 'Second colour')) : ''}</div>`
      : '',
    fields.scale
      ? slider(
          'scale',
          LAYER_SCALE_MIN,
          LAYER_SCALE_MAX,
          0.05,
          localize('Creator.Layers.Field.scale', 'Size'),
        )
      : '',
    fields.density
      ? slider('density', 0, 1, 0.01, localize('Creator.Layers.Field.density', 'Amount'))
      : '',
    fields.offset
      ? slider(
          'offsetX',
          -LAYER_OFFSET_MAX,
          LAYER_OFFSET_MAX,
          0.01,
          localize('Creator.Layers.Field.offsetX', 'Left / right'),
        )
      : '',
    fields.offset
      ? slider(
          'offsetY',
          -LAYER_OFFSET_MAX,
          LAYER_OFFSET_MAX,
          0.01,
          localize('Creator.Layers.Field.offsetY', 'Up / down'),
        )
      : '',
  ].join('');
  const lockHint = locked
    ? `<p class="pf2e-tokener-creator-hint">${escapeText(localize('Creator.Layers.LockedHint', 'Locked: unlock the layer to change it.'))}</p>`
    : '';
  return `<div class="pf2e-tokener-creator-layer-props-head">
      <input type="text" class="pf2e-tokener-creator-layer-props-title" data-layer-name data-layer-id="${id}" value="${escapeAttribute(layer.name)}" placeholder="${escapeAttribute(typeName)}" maxlength="${LAYER_NAME_MAX}" data-tooltip="${renameLabel}" aria-label="${renameLabel}" />
      ${fields.seed ? iconButton('layer-reseed', 'fa-dice', localize('Creator.Layers.Reseed', 'New seed: a new look'), locked) : ''}
      ${iconButton('layer-duplicate', 'fa-clone', localize('Creator.Layers.Duplicate', 'Duplicate layer'))}
      ${iconButton('layer-lock', locked ? 'fa-lock' : 'fa-lock-open', locked ? localize('Creator.Layers.Unlock', 'Unlock layer') : localize('Creator.Layers.Lock', 'Lock layer'), false, locked)}
      ${iconButton('layer-up', 'fa-arrow-up', localize('Creator.Layers.Up', 'Move up'), !can.up)}
      ${iconButton('layer-down', 'fa-arrow-down', localize('Creator.Layers.Down', 'Move down'), !can.down)}
      ${iconButton('layer-remove', 'fa-trash', localize('Creator.Layers.Remove', 'Remove layer'), locked)}
    </div>
    ${lockHint}<fieldset class="pf2e-tokener-creator-layer-body"${locked ? ' disabled' : ''}>${body}</fieldset>`;
}

const LAYER_THUMB_SIZE = 64;

/**
 * Draws each row's thumbnail: the layer alone on a small token, at full strength (as Photoshop
 * shows a layer's content whatever its opacity), and the pop-out mask as white on black.
 */
function drawLayerThumbs(app, onlyId = null) {
  const root = getCreatorRoot(app);
  if (!root) return;
  const size = LAYER_THUMB_SIZE;
  const geometry = { size, center: size / 2, radius: size * 0.42, outerRadius: size / 2 };
  for (const layer of app.creatorOptions.layers ?? []) {
    if (onlyId && layer.id !== onlyId) continue;
    const key = escapeSelectorValue(layer.id);
    const thumb = root.querySelector(`[data-layer-thumb="${key}"]`);
    if (thumb?.getContext) {
      const context = thumb.getContext('2d');
      context.clearRect(0, 0, size, size);
      const stage = getLayerStage(layer);
      try {
        drawLayerStage(
          context,
          [{ ...layer, enabled: true, opacity: 1, blend: 'normal' }],
          stage,
          geometry,
          { createCanvas, getImage: (path) => getLayerImage(app, path) },
        );
      } catch (error) {
        console.warn(`${MODULE_ID} | Could not draw a layer thumbnail`, error);
      }
    }
    const maskThumb = root.querySelector(`[data-layer-mask-thumb="${key}"]`);
    if (maskThumb?.getContext) {
      const context = maskThumb.getContext('2d');
      context.fillStyle = '#000000';
      context.fillRect(0, 0, size, size);
      const mask = getLayerMask(app, layer);
      if (mask) {
        const fit = size / Math.max(mask.width, mask.height);
        const width = mask.width * fit;
        const height = mask.height * fit;
        context.drawImage(mask, (size - width) / 2, (size - height) / 2, width, height);
      } else {
        // No mask painted: the automatic area, the top part.
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, size, size * 0.4);
      }
    }
  }
}

/**
 * The creature row's mask thumbnail: what pops out of the frame, white on black, as the image
 * layers show theirs. Before any painting it shows the automatic area.
 */
function drawCreatureMaskThumb(app) {
  const thumb = getCreatorRoot(app)?.querySelector('[data-creature-mask-thumb]');
  if (!thumb?.getContext) return;
  const size = LAYER_THUMB_SIZE;
  const context = thumb.getContext('2d');
  context.fillStyle = '#000000';
  context.fillRect(0, 0, size, size);
  const mask = app.popOutMask;
  if (!mask || !app.creatorOptions.popOut) {
    if (!app.creatorOptions.popOut) return;
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, size, size * 0.4);
    return;
  }
  const fit = size / Math.max(mask.width, mask.height);
  const width = mask.width * fit;
  const height = mask.height * fit;
  context.drawImage(mask, (size - width) / 2, (size - height) / 2, width, height);
}

/**
 * Moves a layer in the stack to just above or below another, as the list shows it (top first):
 * dropping above a row puts the layer over it.
 */
function moveLayerTo(app, id, targetId, below) {
  if (!id || id === targetId) return;
  const moved = moveLayerInStack(app.creatorOptions.layers, id, targetId, below);
  if (moved) setLayers(app, moved, { keepVariants: true });
}

/** Pop-out image layers: paint which parts break out, or go back to the automatic area. */
function renderLayerMaskRow(layer, id, painting) {
  const paint = escapeText(localize('Creator.Layers.MaskPaint', 'Paint what pops out'));
  const reset = escapeAttribute(localize('Creator.Layers.MaskReset', 'Back to the automatic area'));
  const hint = escapeText(
    localize(
      'Creator.Layers.MaskHint',
      'Paint over the picture to choose what breaks out of the frame. Right click or Alt erases.',
    ),
  );
  return `<div class="pf2e-tokener-creator-row pf2e-tokener-creator-layer-mask">
      <button type="button" class="pf2e-tokener-creator-button${painting ? ' is-active' : ''}" data-creator-action="layer-mask-paint" data-layer-id="${id}" aria-pressed="${painting ? 'true' : 'false'}"><i class="fas fa-paintbrush"></i> ${paint}</button>
      ${layer.mask ? `<button type="button" class="pf2e-tokener-creator-icon-button" data-creator-action="layer-mask-reset" data-layer-id="${id}" data-tooltip="${reset}" aria-label="${reset}"><i class="fas fa-rotate-left"></i></button>` : ''}
    </div>${painting ? `<p class="pf2e-tokener-creator-hint">${hint}</p>` : ''}`;
}

function renderLayerVariants(app) {
  const box = getCreatorRoot(app)?.querySelector('[data-layer-variants]');
  if (!box) return;
  const variants = app._layerVariants ?? [];
  box.toggleAttribute('hidden', !variants.length);
  if (!variants.length || !app.cutout) {
    box.replaceChildren();
    return;
  }
  const document = box.ownerDocument;
  const scale = Math.min(2, globalThis.devicePixelRatio || 1);
  const size = Math.round(LAYER_VARIANT_SIZE * scale);
  const label = localize('Creator.Layers.UseVariant', 'Use this variant');
  box.replaceChildren(
    ...variants.map((layers, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pf2e-tokener-creator-variant';
      button.dataset.creatorAction = 'layer-variant';
      button.dataset.index = String(index);
      button.dataset.tooltip = label;
      button.setAttribute('aria-label', label);
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      try {
        drawCreatedToken(canvas.getContext('2d'), app, size, { preview: true, layers });
      } catch (error) {
        console.warn(`${MODULE_ID} | Could not draw a layer variant`, error);
      }
      button.append(canvas);
      return button;
    }),
  );
}

function renderLayerPresets(app) {
  const root = getCreatorRoot(app);
  const select = root?.querySelector('[data-layer-presets]');
  if (!select) return;
  const presets = (app._layerPresets ??= readLayerPresets());
  const index = presets[app._layerPresetIndex] ? app._layerPresetIndex : -1;
  const placeholder = localize('Creator.Layers.PresetsPlaceholder', 'None');
  select.innerHTML = [
    `<option value=""${index < 0 ? ' selected' : ''}>${escapeText(placeholder)}${presets.length ? ` (${presets.length})` : ''}</option>`,
    ...presets.map(
      (preset, position) =>
        `<option value="${position}"${position === index ? ' selected' : ''}>${escapeText(preset.name)}</option>`,
    ),
  ].join('');
  root.querySelector('[data-layer-preset-delete]')?.toggleAttribute('hidden', index < 0);
}

function escapeText(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeAttribute(value) {
  return escapeText(value).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function renderRecentRings(app) {
  const list = getCreatorRoot(app)?.querySelector('[data-recent-rings]');
  if (!list) return;
  const document = list.ownerDocument;
  const rings = getRecentRings(app.creatorOptions);
  list.replaceChildren(
    ...rings.map((ring) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pf2e-tokener-creator-recent-ring';
      button.classList.toggle('is-active', ring.selected);
      button.dataset.creatorAction = 'use-frame-image';
      button.dataset.path = ring.path;
      button.dataset.tooltip = ring.name;
      button.setAttribute('aria-label', ring.name);
      button.setAttribute('aria-pressed', ring.selected ? 'true' : 'false');
      const image = document.createElement('img');
      image.src = ring.src;
      image.alt = '';
      button.append(image);
      return button;
    }),
  );
  list.toggleAttribute('hidden', !rings.length);
}

function setFrameAssetPath(app, key, path) {
  // A new background starts centred and fitted; without one there is nothing to move.
  const reset =
    key === 'fillImage'
      ? { fillZoom: 1, fillOffsetX: 0, fillOffsetY: 0, frameInside: 'image' }
      : {};
  if (key === 'fillImage' && !path) app.fillMove = false;
  app.creatorOptions = normalizeTokenCreatorOptions({
    ...app.creatorOptions,
    ...reset,
    [key]: path,
  });
  saveCreatorDefaults(app.creatorOptions);
  syncFrameControls(app);
  syncMaskControls(app);
  renderCreatorPreview(app);
}

function getFillView(options) {
  return { zoom: options.fillZoom, offsetX: options.fillOffsetX, offsetY: options.fillOffsetY };
}

/** The background image, when that is what shows inside the frame and it has loaded. */
function getFillImageAsset(app) {
  return app.creatorOptions.frameInside === 'image' ? getFrameAsset(app, 'fillImage') : null;
}

/** A background image is showing on the token, so it can be moved and zoomed. */
function isFillMovable(app) {
  const options = app.creatorOptions;
  return (
    options.frameInside === 'image' &&
    Boolean(options.fillImage) &&
    (app.editTarget ?? 'token') === 'token'
  );
}

/**
 * The background is being placed right now: its Move tool is on, or its zoom slider is being
 * dragged. The preview then fades the creature so the background can be seen; saves never do.
 */
function isAdjustingFill(app) {
  return isMovingFill(app) || (Boolean(app._fillAdjusting) && isFillMovable(app));
}

/** True while dragging and scrolling on the preview move the background instead of the art. */
function isMovingFill(app) {
  return Boolean(app.fillMove) && isFillMovable(app);
}

/**
 * What a drag on the preview does when it is not the plain art Move: shown over the preview, so
 * the change is never silent. Returns the mode name, or null.
 */
function getCreatorMode(app) {
  if (getMaskLayer(app)) return 'layer-mask';
  if (isPaintingCreatureMask(app)) return 'creature-mask';
  if (isMovingFill(app)) return 'fill';
  if (getMoveLayer(app)) return 'layer-move';
  return null;
}

function syncCreatorMode(app) {
  const chip = getCreatorRoot(app)?.querySelector('[data-creator-mode]');
  if (!chip) return;
  const mode = getCreatorMode(app);
  const key = mode ? `${mode}:${app._maskLayerId ?? app._openLayerId ?? ''}:${app.maskTool}` : '';
  if (chip.dataset.mode === key) return;
  chip.dataset.mode = key;
  chip.toggleAttribute('hidden', !mode);
  if (!mode) {
    chip.replaceChildren();
    return;
  }
  const text = {
    'layer-mask': localize(
      'Creator.Mode.LayerMask',
      'Painting what pops out of the image layer. Right click erases.',
    ),
    'creature-mask':
      app.maskTool === 'select'
        ? localize(
            'Creator.Mode.CreatureSelect',
            'Click a part of the creature to pop it out; right click removes it.',
          )
        : localize(
            'Creator.Mode.CreatureMask',
            'Painting what pops out of the creature. Right click erases.',
          ),
    fill: localize('Creator.Mode.Fill', 'Dragging moves the background.'),
    'layer-move': localize(
      'Creator.Mode.LayerMove',
      'Dragging the picture moves the image layer; corners resize it.',
    ),
  }[mode];
  const done = mode === 'layer-move' ? '' : localize('Creator.Mode.Done', 'Done');
  chip.innerHTML = `<span>${escapeText(text)}</span>${
    done
      ? `<button type="button" class="pf2e-tokener-creator-mode-done" data-creator-action="mode-done" data-tooltip="Esc">${escapeText(done)}</button>`
      : ''
  }`;
}

/** Esc and the chip's Done: stop painting a pop-out mask, or moving the background. */
function leaveCreatorMode(app) {
  if (getMaskLayer(app)) {
    setMaskLayer(app, null);
    return true;
  }
  if (isPaintingCreatureMask(app)) {
    setMaskTool(app, null);
    return true;
  }
  if (isMovingFill(app)) {
    setFillMove(app, false);
    renderCreatorPreview(app);
    return true;
  }
  return false;
}

/** True while a pop-out brush paints the creature's own mask (not an image layer's). */
function isPaintingCreatureMask(app) {
  return !getMaskLayer(app) && isPopOutBrushTool(app.maskTool) && canMask(app);
}

/**
 * The creature row's mask thumbnail, or a layer's: one click starts painting that mask with the
 * pop-out brush, a second click (or Done, or Esc) stops. Only one mask is painted at a time.
 */
function toggleMaskPainting(app, target) {
  if (target === 'creature') {
    if (isPaintingCreatureMask(app)) setMaskTool(app, null);
    else selectMaskTool(app, 'paint');
    return;
  }
  setMaskLayer(app, app._maskLayerId === target ? null : target);
}

function setFillMove(app, active) {
  const on = Boolean(active) && isFillMovable(app);
  if (on && app.maskTool) setMaskTool(app, null);
  app.fillMove = on;
  syncMaskControls(app);
}

/** Changes the background's zoom or position; `save` keeps it for later tokens. */
function setFillView(app, view, { save = true } = {}) {
  app.creatorOptions = normalizeTokenCreatorOptions({ ...app.creatorOptions, ...view });
  if (save) saveCreatorDefaults(app.creatorOptions);
  syncFrameControls(app);
  renderCreatorPreview(app);
}

/**
 * The loaded image behind a frame asset option (`{ image, innerEdge }`), or null when none is
 * chosen, it is still loading (the preview redraws once it arrives) or it failed to load.
 */
function getFrameAsset(app, key) {
  const path = app.creatorOptions[key];
  if (!path) return null;
  const held = (app._frameAssets ??= {});
  if (held[key]?.path === path) return held[key].asset;
  const entry = (held[key] = { path, asset: null });
  void loadFrameAsset(path).then((asset) => {
    if (held[key] !== entry) return;
    entry.asset = asset;
    if (asset) renderCreatorPreview(app);
    else {
      // A ring that is gone stops being offered.
      if (key === 'frameImage') {
        saveRecentRings(readRecentRings().filter((entry) => entry !== path));
        renderRecentRings(app);
      }
      setCreatorStatus(
        app,
        localize('Creator.FrameImageFailed', 'Could not load {path}.').replace('{path}', path),
        true,
      );
    }
  });
  return null;
}

/** Waits for the chosen ring and background images, so a save or a layout never misses them. */
async function ensureFrameAssets(app) {
  const held = (app._frameAssets ??= {});
  for (const key of FRAME_ASSET_KEYS) {
    const path = app.creatorOptions[key];
    if (!path || held[key]?.asset) continue;
    const entry = (held[key] = { path, asset: null });
    entry.asset = await loadFrameAsset(path);
  }
  // Pictures on image layers, too.
  const images = (app._layerImages ??= new Map());
  for (const layer of app.creatorOptions.layers ?? []) {
    if (layer.type !== 'image' || !layer.path || images.get(layer.path)) continue;
    images.set(layer.path, (await loadFrameAsset(layer.path))?.image ?? null);
  }
  // And their painted pop-out masks.
  const masks = (app._layerMasks ??= new Map());
  for (const layer of app.creatorOptions.layers ?? []) {
    if (layer.type !== 'image' || !layer.mask || masks.get(layer.id)?.src === layer.mask) continue;
    masks.set(layer.id, { src: layer.mask, canvas: await loadLayerMask(layer.mask) });
  }
}

/**
 * The picture for an image layer, or null while it loads (the preview is redrawn when it
 * arrives). A picture that fails to load is reported once and not asked for again.
 */
function getLayerImage(app, path) {
  if (!path) return null;
  const images = (app._layerImages ??= new Map());
  if (images.has(path)) return images.get(path);
  images.set(path, null);
  void loadFrameAsset(path).then((asset) => {
    if (asset?.image) {
      images.set(path, asset.image);
      renderCreatorPreview(app);
      renderLayerVariants(app);
    } else {
      setCreatorStatus(
        app,
        localize('Creator.FrameImageFailed', 'Could not load {path}.').replace('{path}', path),
        true,
      );
    }
  });
  return null;
}

/** Long side, in px, of a painted pop-out mask; it covers the layer's picture. */
const LAYER_MASK_SIZE = 512;

/**
 * The image layer whose pop-out the brush is painting, or null. Painting stops by itself when that
 * layer is removed, hidden or no longer set to pop out, or another tab is edited.
 */
function getMaskLayer(app) {
  const id = app._maskLayerId;
  if (!id) return null;
  const layer = app.creatorOptions.layers?.find((entry) => entry.id === id);
  if (
    layer?.enabled &&
    !layer.locked &&
    layer.type === 'image' &&
    layer.place === 'popout' &&
    app.editTarget === 'token'
  )
    return layer;
  app._maskLayerId = null;
  return null;
}

function setMaskLayer(app, id) {
  app._maskLayerId = id || null;
  if (getMaskLayer(app)) stopAnimationPlayback(app);
  if (app._pointer) app._pointer.mode = app._maskLayerId ? 'paint' : null;
  syncMaskControls(app);
  syncBrushCursor(app);
  renderLayerList(app);
  renderCreatorPreview(app);
}

/** The same gestures as the creature's pop-out brush: left paints, right click or Alt erases. */
function getLayerMaskStrokeMode(event) {
  return getStrokeMode({
    tool: 'paint',
    button: event.button,
    shiftKey: event.shiftKey,
    altKey: event.altKey,
  });
}

/** Where a pop-out picture was last drawn in the preview, as fractions of the token's size. */
function recordLayerRect(app, layer, rect, { cutoff, size, radius }) {
  if (!size) return;
  const rects = (app._layerRects ??= new Map());
  const held = rects.get(layer.id);
  rects.set(layer.id, {
    x: rect.x / size,
    y: rect.y / size,
    width: rect.width / size,
    height: rect.height / size,
    // Offsets are fractions of the opening's radius.
    radius: (radius ?? 0) / size,
    cutoff: cutoff === undefined ? (held?.cutoff ?? 0) : cutoff / size,
  });
}

/**
 * The painted pop-out mask of an image layer, or null when it has none or it is still loading (the
 * preview is redrawn when it arrives).
 */
function getLayerMask(app, layer) {
  const masks = (app._layerMasks ??= new Map());
  const src = layer.mask || '';
  const held = masks.get(layer.id);
  if (held && held.src === src) return held.canvas;
  if (!src) return null;
  const entry = { src, canvas: null };
  masks.set(layer.id, entry);
  void loadLayerMask(src).then((canvas) => {
    if (masks.get(layer.id) !== entry) return;
    entry.canvas = canvas;
    renderCreatorPreview(app);
    renderLayerVariants(app);
  });
  return null;
}

async function loadLayerMask(src) {
  try {
    const image = await loadImageElement(src, false);
    const canvas = createCanvas(
      image.naturalWidth || image.width,
      image.naturalHeight || image.height,
    );
    canvas.getContext('2d').drawImage(image, 0, 0);
    return canvas;
  } catch (error) {
    console.warn(`${MODULE_ID} | Could not read a layer's pop-out mask`, error);
    return null;
  }
}

/**
 * The mask the brush paints on. A layer without one starts from the automatic area (everything
 * above the cutoff line), so the first strokes refine what already pops out.
 */
function ensureLayerMask(app, layer, place) {
  const existing = getLayerMask(app, layer);
  if (existing || layer.mask) return existing;
  const aspect = place.width / place.height;
  const width = Math.max(1, Math.round(aspect >= 1 ? LAYER_MASK_SIZE : LAYER_MASK_SIZE * aspect));
  const height = Math.max(1, Math.round(aspect >= 1 ? LAYER_MASK_SIZE / aspect : LAYER_MASK_SIZE));
  const canvas = createCanvas(width, height);
  const line = ((place.cutoff - place.y) / place.height) * height;
  if (line > 0) {
    const context = canvas.getContext('2d');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, Math.min(height, line));
  }
  app._layerMasks.set(layer.id, { src: '', canvas });
  return canvas;
}

function paintLayerMask(app, from, to, mode) {
  const layer = getMaskLayer(app);
  const place = layer ? app._layerRects?.get(layer.id) : null;
  if (!place?.width || !place.height) return;
  const mask = ensureLayerMask(app, layer, place);
  if (!mask) return;
  const toMask = (point) => ({
    x: ((point.x / PREVIEW_SIZE - place.x) / place.width) * mask.width,
    y: ((point.y / PREVIEW_SIZE - place.y) / place.height) * mask.height,
  });
  const start = toMask(from);
  const end = toMask(to);
  const context = mask.getContext('2d');
  context.save();
  context.globalCompositeOperation = mode === 'erase' ? 'destination-out' : 'source-over';
  const width = (app.brushSize / PREVIEW_SIZE / place.width) * mask.width;
  strokeBrushSegment(context, start, end, width, app.brushHardness);
  context.restore();
  app._layerMaskDirty = true;
  renderCreatorPreview(app);
}

/** Reach, in preview px, of the corner handles on the active picture's move box. */
const LAYER_HANDLE_SIZE = 9;

/**
 * The image layer the preview's move box acts on: the active layer in the Layers panel, while the
 * Move tool is in hand and nothing else (painting, moving the background) has the preview.
 */
function getMoveLayer(app) {
  if (app.editTarget !== 'token' || getCreatorPanel(app) !== 'layers') return null;
  if (getMaskLayer(app) || isMovingFill(app)) return null;
  if (app.maskTool && app.maskTool !== 'move') return null;
  const layer = getSelectedLayer(app);
  if (!layer?.enabled || layer.locked || layer.type !== 'image' || !layer.path) return null;
  const place = app._layerRects?.get(layer.id);
  if (!place?.width || !place.height) return null;
  return {
    layer,
    place,
    box: {
      x: place.x * PREVIEW_SIZE,
      y: place.y * PREVIEW_SIZE,
      width: place.width * PREVIEW_SIZE,
      height: place.height * PREVIEW_SIZE,
    },
  };
}

/** What a press at `point` grabs on the move box: a corner to resize, or the inside to move. */
function hitLayerBox(app, point) {
  const target = getMoveLayer(app);
  if (!target) return null;
  const { x, y, width, height } = target.box;
  const corners = [
    { x, y, cursor: 'nwse' },
    { x: x + width, y, cursor: 'nesw' },
    { x, y: y + height, cursor: 'nesw' },
    { x: x + width, y: y + height, cursor: 'nwse' },
  ];
  const corner = corners.find(
    (entry) =>
      Math.abs(point.x - entry.x) <= LAYER_HANDLE_SIZE &&
      Math.abs(point.y - entry.y) <= LAYER_HANDLE_SIZE,
  );
  if (corner) return { ...target, mode: 'scale', cursor: corner.cursor };
  if (point.x >= x && point.x <= x + width && point.y >= y && point.y <= y + height)
    return { ...target, mode: 'move', cursor: 'move' };
  return null;
}

function startLayerDrag(hit, point) {
  const { layer, place, box } = hit;
  return {
    layerMove: hit.mode,
    id: layer.id,
    start: point,
    offsetX: layer.offsetX,
    offsetY: layer.offsetY,
    scale: layer.scale,
    center: { x: box.x + box.width / 2, y: box.y + box.height / 2 },
    radius: Math.max(1, place.radius * PREVIEW_SIZE),
  };
}

/** Moving shifts the picture by fractions of the opening; a corner scales it about its middle. */
function dragLayer(app, drag, point) {
  if (drag.layerMove === 'move') {
    setLayerValues(app, drag.id, {
      offsetX: drag.offsetX + (point.x - drag.start.x) / drag.radius,
      offsetY: drag.offsetY + (point.y - drag.start.y) / drag.radius,
    });
    return;
  }
  const from = Math.hypot(drag.start.x - drag.center.x, drag.start.y - drag.center.y);
  if (from < 1) return;
  const to = Math.hypot(point.x - drag.center.x, point.y - drag.center.y);
  setLayerValues(app, drag.id, {
    scale: clamp((drag.scale * to) / from, LAYER_SCALE_MIN, LAYER_SCALE_MAX),
  });
}

function syncLayerCursor(app, canvas, point) {
  const hit = hitLayerBox(app, point);
  const cursor = hit ? (hit.mode === 'move' ? 'move' : `${hit.cursor}-resize`) : '';
  if (canvas.style && canvas.style.cursor !== cursor) canvas.style.cursor = cursor;
}

/** The active picture's box and corner handles, while it can be moved on the preview. */
function drawLayerSelection(context, app, size) {
  const target = getMoveLayer(app);
  if (!target) return;
  const ratio = size / PREVIEW_SIZE;
  const x = target.box.x * ratio;
  const y = target.box.y * ratio;
  const width = target.box.width * ratio;
  const height = target.box.height * ratio;
  context.save();
  context.lineWidth = 1.5;
  context.strokeStyle = 'rgba(0, 0, 0, 0.6)';
  context.strokeRect(x, y, width, height);
  context.setLineDash([5, 4]);
  context.strokeStyle = '#5b9cf5';
  context.strokeRect(x, y, width, height);
  context.setLineDash([]);
  const handle = 8 * ratio;
  for (const [cx, cy] of [
    [x, y],
    [x + width, y],
    [x, y + height],
    [x + width, y + height],
  ]) {
    context.fillStyle = '#ffffff';
    context.fillRect(cx - handle / 2, cy - handle / 2, handle, handle);
    context.strokeStyle = '#5b9cf5';
    context.strokeRect(cx - handle / 2, cy - handle / 2, handle, handle);
  }
  context.restore();
}

/** Keeps the painted mask on the layer, so it is saved with the token and its presets. */
function commitLayerMask(app) {
  if (!app._layerMaskDirty) return;
  app._layerMaskDirty = false;
  const layer = getMaskLayer(app);
  const held = layer ? app._layerMasks?.get(layer.id) : null;
  if (!held?.canvas) return;
  const src = held.canvas.toDataURL('image/png');
  if (src.length > LAYER_MASK_MAX_LENGTH) {
    setCreatorStatus(
      app,
      localize(
        'Creator.Layers.MaskTooBig',
        'This mask is too detailed to keep. Try fewer strokes.',
      ),
      true,
    );
    return;
  }
  held.src = src;
  const hadMask = Boolean(layer.mask);
  app.creatorOptions = normalizeTokenCreatorOptions({
    ...app.creatorOptions,
    layers: app.creatorOptions.layers.map((entry) =>
      entry.id === layer.id ? { ...entry, mask: src } : entry,
    ),
  });
  saveCreatorDefaults(app.creatorOptions);
  // The row gains its Reset button.
  if (!hadMask) renderLayerList(app);
}

function resetLayerMask(app, id) {
  app._layerMasks?.delete(id);
  setLayers(
    app,
    app.creatorOptions.layers.map((entry) => (entry.id === id ? { ...entry, mask: '' } : entry)),
    { keepVariants: true },
  );
}

/**
 * While a layer's pop-out is painted, the whole picture is ghosted behind the token so every part
 * that could break out is visible.
 */
function drawLayerMaskOverlay(context, app, size) {
  const layer = getMaskLayer(app) ?? getShownMaskLayer(app);
  const place = layer ? app._layerRects?.get(layer.id) : null;
  const picture = layer ? getLayerImage(app, layer.path) : null;
  if (!place || !picture) return;
  context.save();
  context.globalCompositeOperation = 'destination-over';
  context.globalAlpha = MASK_GHOST_ALPHA;
  context.drawImage(
    picture,
    place.x * size,
    place.y * size,
    place.width * size,
    place.height * size,
  );
  context.restore();
}

function loadFrameAsset(path) {
  if (frameAssetCache.has(path)) return frameAssetCache.get(path);
  const promise = loadImageElement(getAssetRoute(path), false)
    .then((image) => ({ path, image, innerEdge: measureFrameOpening(image) }))
    .catch((error) => {
      console.warn(`${MODULE_ID} | Could not load frame image ${path}`, error);
      frameAssetCache.delete(path);
      return null;
    });
  frameAssetCache.set(path, promise);
  return promise;
}

/** Where a ring picture's see-through middle ends, as a fraction of its half size. */
function measureFrameOpening(image) {
  try {
    const size = 256;
    const canvas = createCanvas(size, size);
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0, size, size);
    return measureRingInnerEdge(context.getImageData(0, 0, size, size));
  } catch {
    return null;
  }
}

/** The custom ring image in use, when that frame style is on and its image has loaded. */
function getFrameImageAsset(app) {
  return app.creatorOptions.frameStyle === 'image' ? getFrameAsset(app, 'frameImage') : null;
}

/** Browses for a `.tokener.json` project (text files) and opens it in the creator. */
function openProjectFilePicker(app) {
  const FilePicker = getFilePickerImplementation();
  if (!FilePicker) return;
  const link = app.tokenDocument?.isTokenerActorProxy
    ? app.tokenDocument.prototypeToken
    : app.tokenDocument;
  const current =
    link?._source?.flags?.[MODULE_ID]?.project?.path ??
    link?._source?.texture?.src ??
    link?.texture?.src ??
    '';
  new FilePicker({
    type: 'text',
    current,
    callback: (path) => {
      if (!/\.json$/i.test(String(path ?? ''))) {
        setCreatorStatus(
          app,
          localize('Creator.ProjectNotJson', 'Choose a .tokener.json project file.'),
          true,
        );
        return;
      }
      void loadCreatorProject(app, path);
    },
  }).render(true);
}

async function loadCreatorSource(app, { path, file }) {
  // An image picked while a project is still opening wins over that project.
  app._projectLoadToken = (app._projectLoadToken ?? 0) + 1;
  const loadToken = (app._sourceLoadToken = (app._sourceLoadToken ?? 0) + 1);
  // The Top-down tab's image is made from the portrait image, never loaded.
  if (app.editTarget === 'topdown') setEditTarget(app, 'portrait');
  if (app.workspace === getPortraitWorkspace(app)) clearTopDown(app);
  setCreatorStatus(app, localize('Creator.Loading', 'Loading image...'));
  try {
    const isVideo = isVideoFile(file) || isVideoPath(path);
    let canvas;
    let video = null;
    if (isVideo) {
      const loaded = await loadVideoSource(
        file ? URL.createObjectURL(file) : routeAssetPath(path),
        { revoke: Boolean(file) },
      );
      if (loadToken !== app._sourceLoadToken) {
        disposeVideoSource(loaded.video);
        return;
      }
      video = loaded.video;
      canvas = loaded.canvas;
    } else {
      const image = await loadImageElement(file ? URL.createObjectURL(file) : path, Boolean(file));
      if (loadToken !== app._sourceLoadToken) return;
      canvas = drawToWorkingCanvas(image);
    }
    canvas.getContext('2d').getImageData(0, 0, 1, 1);
    const previousVideo = app.source?.video;
    if (previousVideo && previousVideo !== video) disposeVideoSource(previousVideo);
    app.source = {
      canvas,
      video,
      path: file ? null : path,
      file: file ?? null,
      label: deriveSourceLabel(app, path, file),
    };
    app.cleanup = { keep: null, remove: null };
    app._maskHistory = { undo: [], redo: [] };
    app.portraitView = { zoom: 1, offsetX: 0, offsetY: 0 };
    if (app.workspace === app.workspaces.token) {
      app.popOutMask = null;
      app._maskVersion += 1;
      app.view = { zoom: 1, offsetX: 0, offsetY: 0 };
      clearAnimationPins(app);
      if (video) {
        app.animation = normalizeAnimation({
          ...app.animation,
          duration: clamp(Math.round(video.duration * 10) / 10, 0.5, 10),
          fps: video.fps,
        });
      }
    }
    syncZoomInput(app);
    await updateCutout(app);
    if (app.workspace === getPortraitWorkspace(app)) void restoreTopDown(app);
  } catch (error) {
    if (loadToken !== app._sourceLoadToken) return;
    console.error(`${MODULE_ID} | Failed to load token creator image`, error);
    app.source = null;
    app.cutout = null;
    syncAnimationControls(app);
    renderCreatorPreview(app);
    setCreatorStatus(
      app,
      localize(
        'Creator.LoadFailed',
        'Could not load that image. Images from other sites may block editing.',
      ),
      true,
    );
  }
}

/**
 * Reopens a saved Token Creator project: sources (by path), views, options, the pop-out mask,
 * touch-ups, animation, effects and their regions. Everything is fetched and decoded before
 * the creator is touched, so a failure (missing project or image file, unknown version) leaves
 * the current state as it was (an empty creator stays empty) with `Creator.ProjectLoadFailed`.
 * A background removal that fails while reopening keeps its error on the status line (the
 * project is still open). `fetchJson` / `loadImage` / `updateCutouts` are injectable for tests.
 * Resolves true when the project loaded.
 */
export async function loadCreatorProject(
  app,
  path,
  {
    fetchJson = fetchProjectJson,
    loadImage = loadProjectImage,
    updateCutouts = updateAllCutouts,
  } = {},
) {
  const token = (app._projectLoadToken = (app._projectLoadToken ?? 0) + 1);
  setCreatorStatus(app, localize('Creator.ProjectLoading', 'Opening the saved project...'));
  let restored;
  try {
    const project = parseProject(await fetchJson(path));
    if (!project) throw new Error(`Not a Token Creator project: ${path}`);
    restored = await decodeProject(project, loadImage);
  } catch (error) {
    if (token !== app._projectLoadToken) return false;
    console.error(`${MODULE_ID} | Failed to open token creator project ${path}`, error);
    setCreatorStatus(
      app,
      localize(
        'Creator.ProjectLoadFailed',
        'Could not open the saved project. Its files may have been moved or deleted.',
      ),
      true,
    );
    return false;
  }
  if (token !== app._projectLoadToken) return false;
  applyLoadedProject(app, restored);
  // Re-run the background removal with the saved options so autoCutout is rebuilt; the saved
  // touch-ups (already on each workspace) are composed over it by updateCutout.
  const errors = ((await updateCutouts(app)) ?? []).filter(Boolean);
  if (token !== app._projectLoadToken) return false;
  if (app.rendered && typeof app.render === 'function') await app.render({ parts: ['main'] });
  void restoreTopDown(app);
  // A failed background removal keeps its error on the status line (the render above cleared it).
  if (errors.length)
    setCreatorStatus(
      app,
      `${errors[0]} ${localize('Creator.ProjectLoadedWithError', 'The saved project is still open for editing.')}`,
      true,
    );
  else setCreatorStatus(app, localize('Creator.ProjectLoaded', 'Editing the saved project.'));
  return true;
}

async function fetchProjectJson(path) {
  const url = routeAssetPath(path);
  const fetchJsonWithTimeout = globalThis.foundry?.utils?.fetchJsonWithTimeout;
  if (typeof fetchJsonWithTimeout === 'function') return fetchJsonWithTimeout(url);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

function loadProjectImage(src) {
  return loadImageElement(routeAssetPath(src), false);
}

/** Loads every image a parsed project refers to into canvases, without touching the app. */
async function decodeProject(project, loadImage) {
  // The source file is unflipped; the saved flip is applied to it here. Masks and regions are
  // saved already flipped, so they are restored as they are.
  const loadSource = async (path, flip) => {
    if (isVideoPath(path)) {
      const loaded = await loadVideoSource(routeAssetPath(path));
      const canvas = applyFlip(loaded.canvas, flip, createCanvas);
      canvas.getContext('2d').getImageData(0, 0, 1, 1);
      return { canvas, video: loaded.video };
    }
    const canvas = drawToWorkingCanvas(await loadImage(path));
    canvas.getContext('2d').getImageData(0, 0, 1, 1);
    return { canvas: applyFlip(canvas, flip, createCanvas), video: null };
  };
  // Masks and regions are stored at source resolution; drawing them at the source size keeps
  // them aligned even if a mask was saved at a slightly different working size.
  const loadMask = async (dataUrl, size) => {
    if (!dataUrl) return null;
    const image = await loadImage(dataUrl);
    const canvas = createCanvas(size.width, size.height);
    canvas.getContext('2d').drawImage(image, 0, 0, size.width, size.height);
    return canvas;
  };
  const loadWorkspace = async (workspace, shared) => {
    const flip = normalizeFlip(workspace.flip);
    const sameAsShared =
      shared &&
      workspace.sourcePath === shared.path &&
      flip.x === shared.flip.x &&
      flip.y === shared.flip.y;
    const loaded = sameAsShared
      ? { canvas: shared.canvas, video: shared.video }
      : await loadSource(workspace.sourcePath, flip);
    return {
      path: workspace.sourcePath,
      flip,
      canvas: loaded.canvas,
      video: loaded.video,
      popOutMask: await loadMask(workspace.popOutMask, loaded.canvas),
      keep: await loadMask(workspace.cleanup.keep, loaded.canvas),
      remove: await loadMask(workspace.cleanup.remove, loaded.canvas),
    };
  };
  const token = await loadWorkspace(project.token);
  const portrait = project.portrait ? await loadWorkspace(project.portrait, token) : null;
  // Region keys come from the file: no prototype, and only keys parseProject would accept.
  const regions = Object.create(null);
  for (const [key, dataUrl] of Object.entries(project.animation.regions ?? {}))
    if (isSafeEffectKey(key)) regions[key] = await loadMask(dataUrl, token.canvas);
  return { project, token, portrait, regions };
}

/** Swaps the decoded project into the creator; selections, history and caches start fresh. */
function applyLoadedProject(app, { project, token, portrait, regions }) {
  stopAnimationPlayback(app);
  let options = normalizeTokenCreatorOptions(project.options);
  if (AI_BACKGROUND_MODES.includes(options.backgroundMode) && !areAiToolsEnabled())
    options = { ...options, backgroundMode: 'auto' };
  app.creatorOptions = options;
  const label = project.label || deriveSourceLabel(app, token.path, null);
  const workspace = (loaded, sharedSource) => ({
    ...createWorkspace(),
    source: sharedSource ?? {
      canvas: loaded.canvas,
      video: loaded.video ?? null,
      path: loaded.path,
      file: null,
      label,
      flip: loaded.flip,
    },
    cleanup: { keep: loaded.keep, remove: loaded.remove },
  });
  const tokenWorkspace = workspace(token);
  app.workspaces = {
    token: tokenWorkspace,
    portrait: portrait
      ? workspace(portrait, portrait.canvas === token.canvas ? tokenWorkspace.source : null)
      : null,
    // Projects do not keep top-down tokens: they are made again from the portrait.
    topDown: createTopDownWorkspace(),
  };
  app.editTarget = 'token';
  clearTopDown(app);
  app.view = { ...project.token.view };
  // The top-level portraitView is the single source of truth for portrait framing.
  app.portraitView = { ...project.portraitView };
  app.viewport = { scale: 1, panX: 0, panY: 0 };
  app.popOutMask = token.popOutMask;
  app._maskVersion += 1;
  app._maskHistory = { undo: [], redo: [] };
  app.maskTool = null;
  app._compose = null;
  const animation = { ...project.animation };
  delete animation.regions;
  app.animation = animation;
  app.animationTime = 0;
  app.selectedPinIds = [];
  app.effectRegions = regions;
  app.selectedEffectId = null;
  app._regionVersion += 1;
  clearEffectCaches();
  app._previewBend = null;
  syncZoomInput(app);
}

const VIDEO_SOURCE_DEFAULT_FPS = 24;
const VIDEO_SOURCE_MAX_FRAMES = 120;
const VIDEO_LOAD_TIMEOUT_MS = 15000;
const VIDEO_SEEK_TIMEOUT_MS = 1500;

function isVideoFile(file) {
  if (!file) return false;
  return Boolean(file.type?.startsWith('video/') || isVideoPath(file.name));
}

function waitForVideoEvent(video, event, timeoutMs = VIDEO_LOAD_TIMEOUT_MS) {
  return new Promise((resolve, reject) => {
    let timer = null;
    const cleanup = () => {
      if (timer !== null) clearTimeout(timer);
      video.removeEventListener(event, done);
      video.removeEventListener('error', fail);
    };
    const done = () => {
      cleanup();
      resolve();
    };
    const fail = () => {
      cleanup();
      reject(new Error(`Failed to load video ${video.src}`));
    };
    timer = setTimeout(() => {
      cleanup();
      resolve();
    }, timeoutMs);
    video.addEventListener(event, done);
    video.addEventListener('error', fail);
  });
}

async function seekVideoFrame(video, targetTime) {
  const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
  const clamped =
    duration > 0 ? Math.min(Math.max(0, targetTime), Math.max(0, duration - 0.001)) : 0;
  if (Math.abs((video.currentTime || 0) - clamped) < 0.001) return;
  const wait = waitForVideoEvent(video, 'seeked', VIDEO_SEEK_TIMEOUT_MS);
  video.currentTime = clamped;
  if (!video.seeking) return;
  await wait;
}

function disposeVideoSource(video) {
  if (!video) return;
  try {
    video.element?.pause?.();
    video.element?.removeAttribute?.('src');
    video.element?.load?.();
  } catch {}
  if (video.revoke && video.src) {
    try {
      URL.revokeObjectURL(video.src);
    } catch {}
  }
}

async function openVideoElement(src) {
  const doc = globalThis.document;
  if (!doc?.createElement) throw new Error('Cannot load video without a document.');
  const video = doc.createElement('video');
  video.muted = true;
  video.loop = true;
  video.preload = 'auto';
  video.crossOrigin = 'anonymous';
  video.playsInline = true;
  video.src = src;
  if (video.readyState < 2) await waitForVideoEvent(video, 'loadeddata', VIDEO_LOAD_TIMEOUT_MS);
  if (video.readyState < 2) throw new Error(`Video did not load: ${src}`);
  return video;
}

async function loadVideoSource(src, { revoke = false } = {}) {
  let element = null;
  try {
    element = await openVideoElement(src);
    const rawDuration = Number(element.duration);
    const duration = Number.isFinite(rawDuration) && rawDuration > 0 ? rawDuration : 1;
    const rawWidth = element.videoWidth || 512;
    const rawHeight = element.videoHeight || 512;
    const ratio = Math.min(1, WORKING_MAX_SIZE / Math.max(rawWidth, rawHeight));
    const width = Math.max(1, Math.round(rawWidth * ratio));
    const height = Math.max(1, Math.round(rawHeight * ratio));
    const count = Math.min(
      VIDEO_SOURCE_MAX_FRAMES,
      Math.max(1, Math.round(duration * VIDEO_SOURCE_DEFAULT_FPS)),
    );
    const fps = Math.max(8, Math.min(VIDEO_SOURCE_DEFAULT_FPS, Math.round(count / duration)));
    const canvas = createCanvas(width, height);
    const context = canvas.getContext('2d');
    context.drawImage(element, 0, 0, width, height);
    const hasOpaqueBackdrop =
      getBorderPalette(context.getImageData(0, 0, width, height)).length > 0;
    return {
      canvas,
      video: {
        src,
        revoke,
        duration,
        fps,
        width,
        height,
        element,
        hasOpaqueBackdrop,
      },
    };
  } catch (error) {
    disposeVideoSource({ element, src, revoke });
    throw error;
  }
}

function loadImageElement(src, revoke) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      if (revoke) URL.revokeObjectURL(src);
      resolve(image);
    };
    image.onerror = () => {
      if (revoke) URL.revokeObjectURL(src);
      reject(new Error(`Failed to load ${src}`));
    };
    image.src = src;
  });
}

function drawToWorkingCanvas(image) {
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  const ratio = Math.min(1, WORKING_MAX_SIZE / Math.max(width, height));
  const canvas = createCanvas(
    Math.max(1, Math.round(width * ratio)),
    Math.max(1, Math.round(height * ratio)),
  );
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function scheduleCutout(app) {
  clearTimeout(app._cutoutTimer);
  app._cutoutTimer = setTimeout(() => void updateAllCutouts(app), 150);
}

/**
 * Rebuilds a workspace's cut-out with the current background options. Resolves the status
 * message of a failed background removal (the original image is used instead), or null.
 */
async function updateCutout(app, workspace = app.workspace) {
  if (!workspace.source) {
    renderCreatorPreview(app);
    return null;
  }
  const token = ++workspace.cutoutToken;
  const { tolerance, feather } = app.creatorOptions;
  // Top-down versions always go through RMBG-1.4, whatever the token's background mode.
  const topDown = Boolean(workspace.topDown);
  const backgroundMode = topDown ? 'ai' : app.creatorOptions.backgroundMode;
  const source = workspace.source.canvas;
  const cutout = createCanvas(source.width, source.height);
  const context = cutout.getContext('2d');
  let failure = null;

  // Removal always runs on the image as it was given (un-flipped) and the result is mirrored
  // back, so a live flip, a recompute and a reopened project all give the same cut-out.
  const flip = workspace.source.flip;
  try {
    if (backgroundMode === 'auto') {
      setCreatorStatus(app, localize('Creator.Removing', 'Removing background...'));
      const original = applyFlip(source, flip, createCanvas);
      const imageData = original
        .getContext('2d')
        .getImageData(0, 0, original.width, original.height);
      removeImageBackground(imageData, { tolerance, feather });
      const removed = createCanvas(original.width, original.height);
      removed.getContext('2d').putImageData(imageData, 0, 0);
      context.drawImage(applyFlip(removed, flip, createCanvas), 0, 0);
    } else if (backgroundMode === 'ai') {
      setCreatorStatus(app, localize('Creator.AiRunning', 'Running AI background removal...'));
      // Cached in the original orientation, so flipping never runs the model again.
      workspace.source.aiCutout ??= await removeBackgroundWithModel(
        applyFlip(source, flip, createCanvas),
        topDown ? TOP_DOWN_BACKGROUND_MODEL : getBackgroundModel(),
        { tidy: topDown },
      );
      context.drawImage(
        applyFlip(workspace.source.aiCutout, flip, createCanvas),
        0,
        0,
        source.width,
        source.height,
      );
    } else {
      context.drawImage(source, 0, 0);
    }
    if (token !== workspace.cutoutToken) return null;
    // A flip during the removal replaced the source: start over on the mirrored image.
    if (workspace.source?.canvas !== source) return updateCutout(app, workspace);
    workspace.autoCutout = cutout;
    workspace.cutout = composeCleanCutout(workspace);
    setCreatorStatus(app, '');
  } catch (error) {
    if (token !== workspace.cutoutToken) return null;
    if (workspace.source?.canvas !== source) return updateCutout(app, workspace);
    console.error(`${MODULE_ID} | Background removal failed`, error);
    workspace.autoCutout = source;
    workspace.cutout = composeCleanCutout(workspace);
    failure = `${localize('Creator.RemoveFailed', 'Background removal failed; using the original image.')} (${describeError(error)})`;
    setCreatorStatus(app, failure, true);
  }
  syncAnimationControls(app);
  renderCreatorPreview(app);
  return failure;
}

/** Rebuilds every workspace's cut-out; resolves the failure messages (null where it worked). */
export async function updateAllCutouts(app) {
  const workspaces = [app.workspaces.token, app.workspaces.portrait, app.workspaces.topDown].filter(
    (workspace) => workspace?.source,
  );
  return Promise.all(workspaces.map((workspace) => updateCutout(app, workspace)));
}

function createWorkspace() {
  return {
    source: null,
    autoCutout: null,
    cutout: null,
    cleanup: { keep: null, remove: null },
    cutoutToken: 0,
  };
}

/** A separate copy so the portrait can diverge; the image itself is shared until replaced. */
function cloneWorkspace(workspace) {
  return {
    source: workspace.source,
    autoCutout: workspace.autoCutout,
    cutout: workspace.cutout,
    cleanup: {
      keep: cloneMask(workspace.cleanup.keep),
      remove: cloneMask(workspace.cleanup.remove),
    },
    cutoutToken: 0,
  };
}

/**
 * Flip horizontal (`axis` 'x') / vertical ('y') for the workspace being edited. Its source is
 * replaced by a mirrored copy (dropping per-image caches such as the click-to-select analysis),
 * and every workspace showing that same source flips with it: its cut-out and touch-ups, and
 * for the token workspace also the pop-out mask, effect regions, pins and token framing. In
 * Portrait mode with a separate portrait image (even one still showing the token's image) only
 * the portrait flips: it gets its own mirrored source, so the token, its pins, pop-out, regions
 * and view are untouched. A linked portrait ("same as token") flips the shared image. The
 * portrait framing flips when the portrait shows the flipped image. Flipping twice restores
 * everything exactly. Undo steps for the flipped image no longer line up, so they are cleared.
 * Returns false when there is nothing to flip.
 */
export function flipWorkspace(app, axis) {
  if (axis !== 'x' && axis !== 'y') return false;
  const previous = app.workspace?.source;
  if (!previous?.canvas) return false;
  // One mirrored copy per canvas, so canvases the workspaces share stay shared.
  const mirrored = new Map();
  const flip = (canvas) => {
    if (!canvas) return null;
    if (!mirrored.has(canvas)) mirrored.set(canvas, flipCanvas(canvas, axis, createCanvas));
    return mirrored.get(canvas);
  };
  const { width, height } = previous.canvas;
  const source = {
    canvas: flip(previous.canvas),
    video: previous.video ?? null,
    path: previous.path ?? null,
    file: previous.file ?? null,
    label: previous.label,
    flip: toggleFlip(previous.flip, axis),
  };
  // The AI cut-out is cached in the original orientation and stays valid.
  if (previous.aiCutout) source.aiCutout = previous.aiCutout;

  const { token, portrait } = app.workspaces;
  const portraitOnly = app.editTarget === 'portrait' && Boolean(portrait);
  const flipped = (
    app.editTarget === 'topdown'
      ? [app.workspaces.topDown]
      : portraitOnly
        ? [portrait]
        : [token, portrait]
  ).filter((workspace) => workspace?.source === previous);
  for (const workspace of flipped) {
    workspace.source = source;
    workspace.autoCutout = flip(workspace.autoCutout);
    workspace.cleanup = {
      keep: flip(workspace.cleanup?.keep),
      remove: flip(workspace.cleanup?.remove),
    };
    workspace.cutout = workspace.autoCutout
      ? composeCleanCutout(workspace)
      : flip(workspace.cutout);
  }
  if (flipped.includes(token)) {
    app.popOutMask = flip(app.popOutMask);
    app._maskVersion += 1;
    // Mirrored in place: the regions object is shared with the preview.
    for (const key of Object.keys(app.effectRegions ?? {}))
      app.effectRegions[key] = flip(app.effectRegions[key]);
    app._regionVersion += 1;
    app.animation = {
      ...app.animation,
      pins: flipPins(app.animation.pins, axis, { width, height }),
    };
    app.view = flipView(app.view, axis);
  }
  if (flipped.includes(portrait ?? token)) app.portraitView = flipView(app.portraitView, axis);

  app._maskHistory = { undo: [], redo: [] };
  app._compose = null;
  app._previewBend = null;
  app._popOutImage = null;
  app._maskHighlight = null;
  app._regionTint = null;
  app._removedGhost = null;
  clearEffectCaches();
  syncMaskControls(app);
  syncAnimationControls(app);
  renderCreatorPreview(app);
  return true;
}

/** Runs `draw` as if `target` were being edited, so saving never mixes token and portrait. */
function withEditTarget(app, target, draw) {
  const previous = app.editTarget;
  app.editTarget = target;
  try {
    return draw();
  } finally {
    app.editTarget = previous;
  }
}

function setPortraitImageMode(app, mode) {
  if (mode === 'separate') app.workspaces.portrait ??= cloneWorkspace(app.workspaces.token);
  else app.workspaces.portrait = null;
  app._maskHistory = { undo: [], redo: [] };
  syncPortraitControls(app);
  syncFlipControls(app);
  syncMaskControls(app);
  renderCreatorPreview(app);
}

/**
 * Turns the finished portrait into the token's image so it can be framed like any other art.
 * The portrait keeps its current image, so the two targets become separate.
 */
export async function useEditedPortraitAsToken(app) {
  const portrait = app.workspaces.portrait ?? app.workspaces.token;
  if (!portrait.cutout) {
    setCreatorStatus(app, localize('Creator.NoImage', 'Choose an image first.'), true);
    return;
  }
  const canvas = withEditTarget(app, 'portrait', () => renderPortraitCanvas(app));
  app.workspaces.portrait ??= cloneWorkspace(app.workspaces.token);

  const token = app.workspaces.token;
  token.source = { canvas, path: null, file: null, label: portrait.source.label };
  token.cleanup = { keep: null, remove: null };
  app.popOutMask = null;
  app._maskVersion += 1;
  app._maskHistory = { undo: [], redo: [] };
  app.view = { zoom: 1, offsetX: 0, offsetY: 0 };
  clearAnimationPins(app);

  const radio = getCreatorRoot(app)?.querySelector('input[name="editTarget"][value="token"]');
  if (radio) radio.checked = true;
  const separate = getCreatorRoot(app)?.querySelector(
    'input[name="portraitImage"][value="separate"]',
  );
  if (separate) separate.checked = true;
  setEditTarget(app, 'token');
  syncPortraitControls(app);
  await updateCutout(app, token);
}

async function removeBackgroundWithModel(
  sourceCanvas,
  model = getBackgroundModel(),
  { tidy = false } = {},
) {
  const key = `${model.id}:${model.dtype ?? ''}`;
  if (!aiRemovers.has(key)) {
    const promise = loadBackgroundRemover(model, {
      progress_callback: createDownloadTracker((percent) => {
        if (activeCreator)
          setCreatorStatus(activeCreator, formatDownloadStatus('AiDownloading', percent));
      }),
    }).catch((error) => {
      if (aiRemovers.get(key) === promise) aiRemovers.delete(key);
      throw error;
    });
    aiRemovers.set(key, promise);
  }
  const remove = await aiRemovers.get(key);
  const blob = await canvasToBlob(sourceCanvas, 'image/png');
  const url = URL.createObjectURL(blob);
  try {
    const rgba = await remove(url);
    if (tidy) {
      const alpha = new Uint8ClampedArray(rgba.width * rgba.height);
      for (let pixel = 0; pixel < alpha.length; pixel += 1) alpha[pixel] = rgba.data[pixel * 4 + 3];
      tidyAlphaMask(alpha, rgba.width);
      keepColouredSurroundings(rgba.data, alpha, rgba.width);
      for (let pixel = 0; pixel < alpha.length; pixel += 1) rgba.data[pixel * 4 + 3] = alpha[pixel];
    }
    const canvas = createCanvas(rgba.width, rgba.height);
    canvas
      .getContext('2d')
      .putImageData(new ImageData(new Uint8ClampedArray(rgba.data), rgba.width, rgba.height), 0, 0);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Pointer moves come faster than frames: hovering and dragging draw at most once a frame.
export function renderCreatorPreviewSoon(app) {
  const requestFrame = globalThis.requestAnimationFrame;
  if (typeof requestFrame !== 'function') return renderCreatorPreview(app);
  if (app._previewFrame) return undefined;
  app._previewFrame = requestFrame(() => {
    app._previewFrame = null;
    renderCreatorPreview(app);
  });
  return undefined;
}

function renderCreatorPreview(app) {
  const root = getCreatorRoot(app);
  const canvas = root?.querySelector('.pf2e-tokener-creator-preview');
  if (!canvas) return;
  const context = canvas.getContext('2d');
  const picking = app._topDownPicking && app.editTarget === 'topdown';
  root
    .querySelector('.pf2e-tokener-creator-stage')
    ?.classList.toggle('is-empty', !app.cutout && !picking);
  if (!app.cutout && !picking) {
    context.clearRect(0, 0, canvas.width, canvas.height);
    return;
  }
  const size = canvas.width;
  const token = (app._previewTokenCanvas ??= createCanvas(size, size));
  const tokenContext = token.getContext('2d');
  const portraitMode = app.editTarget === 'portrait';
  const tokenMode = app.editTarget === 'token';
  if (portraitMode) drawPortraitPreview(tokenContext, app, size);
  else if (tokenMode) drawPreviewToken(tokenContext, app, size);
  else if (app._topDownPicking) drawTopDownPicker(tokenContext, app, size);
  else {
    drawTopDownPreview(tokenContext, app, size);
    drawRepaintOverlay(tokenContext, app, size);
  }
  if (isCleanupTool(app.maskTool)) drawCleanupGhost(tokenContext, app, size);
  if (tokenMode && shouldShowMaskOverlay(app)) drawMaskOverlay(tokenContext, app, size);
  if (tokenMode) drawLayerMaskOverlay(tokenContext, app, size);
  if (tokenMode) drawLayerSelection(tokenContext, app, size);
  syncCreatorMode(app);
  if (isAnimatedTarget(app)) drawEffectRegionOverlay(tokenContext, app, size);

  const viewport = getViewport(app, size);
  // The picker shows the whole picture, not a framed cut-out.
  const isFramed =
    !portraitMode && !picking && (viewport.scale !== 1 || viewport.x !== 0 || viewport.y !== 0);
  context.clearRect(0, 0, size, size);
  if (isFramed) drawViewContext(context, app, viewport, size);
  context.drawImage(token, viewport.x, viewport.y, viewport.size, viewport.size);
  if (isFramed) drawTokenBounds(context, viewport);
  if (isAnimatedTarget(app)) drawPins(context, app, viewport, size);
  drawBrushCursor(context, app, viewport);
  drawLassoOutline(context, app, viewport);
}

/** The lasso outline being drawn, closed back to its start so the fill to come reads. */
function drawLassoOutline(context, app, viewport) {
  const points = app._lasso?.lasso;
  if (!points?.length) return;
  context.save();
  context.beginPath();
  for (const point of points)
    context.lineTo(viewport.x + point.x * viewport.scale, viewport.y + point.y * viewport.scale);
  context.closePath();
  if (app._lasso.mode !== 'erase') {
    context.globalAlpha = 0.2;
    context.fillStyle = REGION_COLOR;
    context.fill();
    context.globalAlpha = 1;
  }
  context.lineWidth = 3;
  context.strokeStyle = 'rgba(0, 0, 0, 0.7)';
  context.stroke();
  context.lineWidth = 1.5;
  context.strokeStyle = REGION_COLOR;
  if (app._lasso.mode === 'erase') context.setLineDash([4, 3]);
  context.stroke();
  context.restore();
}

function getActiveView(app) {
  if (app.editTarget === 'topdown') return app.topDownView;
  return app.editTarget === 'portrait' ? app.portraitView : app.view;
}

function getPortraitPreviewRect(app, size) {
  return getPortraitRect({
    size,
    aspect: app.creatorOptions.portraitAspect,
    imageWidth: app.source?.canvas.width ?? 1,
    imageHeight: app.source?.canvas.height ?? 1,
  });
}

/** Size of the frame being edited in preview pixels: the token square or the portrait rectangle. */
function getEditFrameSize(app, size) {
  if (app.editTarget !== 'portrait') return { width: size, height: size };
  const rect = getPortraitPreviewRect(app, size);
  return { width: rect.width, height: rect.height };
}

/** Draws the portrait rectangle with the rest of the image dimmed around it. */
function drawPortraitPreview(context, app, size) {
  const options = app.creatorOptions;
  const rect = getPortraitPreviewRect(app, size);
  const view = app.portraitView;
  const image = options.portraitBackground === 'original' ? app.source.canvas : app.cutout;
  const layout = getRectFrameLayout({
    imageWidth: image.width,
    imageHeight: image.height,
    width: rect.width,
    height: rect.height,
    zoom: view.zoom,
    offsetX: view.offsetX * rect.width,
    offsetY: view.offsetY * rect.height,
  });

  context.clearRect(0, 0, size, size);
  context.save();
  context.globalAlpha = VIEW_CONTEXT_ALPHA;
  context.drawImage(image, rect.x + layout.x, rect.y + layout.y, layout.width, layout.height);
  context.restore();

  const portrait = createCanvas(
    Math.max(1, Math.round(rect.width)),
    Math.max(1, Math.round(rect.height)),
  );
  drawPortrait(portrait.getContext('2d'), {
    source: app.source.canvas,
    cutout: app.cutout,
    width: portrait.width,
    height: portrait.height,
    zoom: view.zoom,
    offsetX: view.offsetX,
    offsetY: view.offsetY,
    background: options.portraitBackground,
    color: options.portraitColor,
  });
  context.drawImage(portrait, rect.x, rect.y, rect.width, rect.height);
  drawTokenBounds(context, { x: rect.x, y: rect.y, size: rect.width, height: rect.height });
}

function renderPortraitCanvas(app) {
  const source = app.source.canvas;
  const ratio = getPortraitAspectRatio(
    app.creatorOptions.portraitAspect,
    source.width,
    source.height,
  );
  const longSide = Math.max(source.width, source.height);
  const width = Math.round(ratio >= 1 ? longSide : longSide * ratio);
  const height = Math.round(ratio >= 1 ? longSide / ratio : longSide);
  const canvas = createCanvas(width, height);
  drawPortrait(canvas.getContext('2d'), {
    source,
    cutout: app.cutout,
    width,
    height,
    zoom: app.portraitView.zoom,
    offsetX: app.portraitView.offsetX,
    offsetY: app.portraitView.offsetY,
    background: app.creatorOptions.portraitBackground,
    color: app.creatorOptions.portraitColor,
  });
  return canvas;
}

/** Flip needs an image in the workspace being edited and an idle creator (click-to-select too). */
export function canFlip(app) {
  return Boolean(app.workspace?.source?.canvas) && !app.busy && !app._samBusy;
}

function syncFlipControls(app) {
  const disabled = !canFlip(app);
  getCreatorRoot(app)
    ?.querySelectorAll?.('[data-creator-action="flip-x"], [data-creator-action="flip-y"]')
    .forEach((button) => (button.disabled = disabled));
}

function setEditTarget(app, target) {
  const next = ['portrait', 'topdown'].includes(target) ? target : 'token';
  // The token's animation and each top-down stance's are separate (their pins sit on different
  // images): the one being left is put away and the other's brought back.
  if ((app.editTarget === 'topdown') !== (next === 'topdown')) {
    stopAnimationPlayback(app);
    if (app.editTarget === 'topdown') {
      storeTopDownAnimation(app);
      loadAnimationState(app, app._tokenAnimationState);
    } else {
      app._tokenAnimationState = takeAnimationState(app);
      loadAnimationState(app, getTopDownEntry(app)?.animationState);
    }
  }
  app.editTarget = next;
  syncFlipControls(app);
  if (app.editTarget !== 'token') stopAnimationPlayback(app);
  if (app.editTarget !== 'token' && !isCleanupTool(app.maskTool) && app.maskTool !== 'repaint')
    setMaskTool(app, null);
  if (app.editTarget !== 'topdown' && app.maskTool === 'repaint') setMaskTool(app, null);
  getCreatorSection(app)?.setAttribute('data-edit-target', app.editTarget);
  setCreatorPanel(app);
  syncZoomInput(app);
  renderCreatorPreview(app);
}

function syncPortraitControls(app) {
  getCreatorSection(app)?.setAttribute(
    'data-portrait-image',
    app.workspaces.portrait ? 'separate' : 'linked',
  );
  getCreatorRoot(app)
    ?.querySelector('.pf2e-tokener-creator-portrait')
    ?.setAttribute('data-background', app.creatorOptions.portraitBackground);
  syncPortraitAnimateControl(app);
}

/**
 * Animate portrait shows only while the token animation can be made and moves; a portrait that
 * does not show the token's image (its own image, or its own flip) cannot follow it, since the
 * pins and effects belong to the token image.
 */
function syncPortraitAnimateControl(app) {
  const label = getCreatorRoot(app)?.querySelector?.('[data-portrait-animate]');
  if (!label) return;
  label.hidden = !(app.animationSupported && hasActiveMotion(app.animation, app.effectRegions));
  const shared = isPortraitShared(app);
  const input = label.querySelector('input[name="animatePortrait"]');
  if (input) {
    input.disabled = !shared;
    input.checked = Boolean(app.creatorOptions.animatePortrait);
  }
  label.dataset.tooltip = shared
    ? localize(
        'Creator.AnimatePortraitTooltip',
        'Save the portrait as an animated WebP that plays the token animation (15 fps, up to 512 px).',
      )
    : localize(
        'Creator.AnimatePortraitSeparate',
        "Only a portrait that shows the token's image can be animated. A portrait with its own image or its own flip cannot follow the token animation; link the portrait to the token image to animate it.",
      );
}

function getViewport(app, size = PREVIEW_SIZE) {
  return getPreviewViewport({
    size,
    scale: app.viewport.scale,
    panX: app.viewport.panX,
    panY: app.viewport.panY,
  });
}

/** Shows the art outside the token dimmed, so a zoomed-out view reveals what the frame crops. */
function drawViewContext(context, app, viewport, size) {
  const layout = getPreviewLayout(app, size);
  context.save();
  context.globalAlpha = VIEW_CONTEXT_ALPHA;
  context.drawImage(
    app.cutout,
    viewport.x + layout.x * viewport.scale,
    viewport.y + layout.y * viewport.scale,
    layout.width * viewport.scale,
    layout.height * viewport.scale,
  );
  context.restore();
}

function drawTokenBounds(context, viewport) {
  const height = viewport.height ?? viewport.size;
  context.save();
  context.setLineDash([5, 4]);
  context.lineWidth = 1;
  context.strokeStyle = 'rgba(143, 185, 214, 0.75)';
  context.strokeRect(viewport.x + 0.5, viewport.y + 0.5, viewport.size - 1, height - 1);
  context.restore();
}

function setViewScale(app, scale) {
  app.viewport.scale = scale;
  if (scale === 1) {
    app.viewport.panX = 0;
    app.viewport.panY = 0;
  }
  syncViewControls(app);
  renderCreatorPreview(app);
}

function resetViewport(app) {
  app.viewport = { scale: 1, panX: 0, panY: 0 };
  syncViewControls(app);
  renderCreatorPreview(app);
}

function syncViewControls(app) {
  const label = getCreatorRoot(app)?.querySelector('[data-creator-action="view-reset"]');
  if (label) label.textContent = `${Math.round(app.viewport.scale * 100)}%`;
}

function getTokenPoint(app, canvas, event) {
  return viewportPointToToken(getViewport(app, canvas.width), getCanvasPoint(canvas, event));
}

function drawCreatedToken(
  context,
  app,
  size,
  { preview = false, bent = null, frame = null, fade = false, layers = null } = {},
) {
  const options = app.creatorOptions;
  // The editing preview fades the creature while the background behind it is being placed.
  const artAlpha = fade && isAdjustingFill(app) ? FILL_ADJUST_ART_ALPHA : 1;
  // Procedural layers: the token's own, or a variant being shown as a thumbnail.
  const tokenLayers = layers ?? options.layers ?? [];
  // Animation frames redraw their bent canvases in place, so their creature layers are not kept.
  const layerOptions = { createCanvas, cache: !bent && !frame };
  // A bent art canvas is already laid out in token space, so it draws at an identity layout.
  const baseArt = bent ? bent.art : (frame?.cutout ?? app.cutout);
  const art = applyCreatureLayers(baseArt, tokenLayers, layerOptions);
  const rawPopOut = bent ? bent.popOut : frame ? (frame.popOutImage ?? null) : getPopOutImage(app);
  const popOutImage = rawPopOut ? applyCreatureLayers(rawPopOut, tokenLayers, layerOptions) : null;
  const insideImage = bent
    ? (bent.background ?? null)
    : frame
      ? (frame.insideImage ?? null)
      : getInsideImage(app);
  const view = bent
    ? { zoom: 1, offsetX: 0, offsetY: 0 }
    : { zoom: app.view.zoom, offsetX: app.view.offsetX * size, offsetY: app.view.offsetY * size };
  const ringScale = getActiveRingScale(app);
  const ratio = (size / BORDER_REFERENCE_SIZE) * ringScale;
  // The preview notes where each pop-out picture lands, so the brush can paint onto it.
  const recordRects =
    preview && !layers
      ? (layer, rect, stage, placed) => recordLayerRect(app, layer, rect, placed ?? {})
      : null;
  if (options.frameStyle === 'ring') {
    const ringLayers = preview ? getRingPreviewLayers(app, size) : null;
    drawRingSubject(context, art, {
      size,
      zoom: view.zoom,
      offsetX: view.offsetX,
      offsetY: view.offsetY,
      clipRadius: getRingClipRadius(app),
      ringScale,
      popOut: isPopOutEnabled(app),
      popOutImage,
      popOutShadow: options.popOutShadow,
      insideImage,
      fillImage: getFillImageAsset(app)?.image ?? null,
      fillView: getFillView(options),
      artAlpha,
      tokenLayers,
      createCanvas,
      getLayerImage: (path) => getLayerImage(app, path),
      getLayerMask: (layer) => getLayerMask(app, layer),
      onLayerImage: recordRects,
      layers: ringLayers ?? [],
      guide:
        preview && !ringLayers
          ? {
              ringColor: options.ringColors ? options.ringColor : '#ffffff',
              backgroundColor: options.ringColors ? options.ringBackgroundColor : '',
            }
          : null,
    });
    return;
  }
  const frameArt = getFrameImageAsset(app);
  drawTokenFrame(context, art, {
    size,
    zoom: view.zoom,
    offsetX: view.offsetX,
    offsetY: view.offsetY,
    frameImage: frameArt?.image ?? null,
    frameImageOver: options.frameImageOver,
    openingRadius: frameArt ? getPopOutRadius(app, size) : 0,
    fillImage: getFillImageAsset(app)?.image ?? null,
    fillView: getFillView(options),
    artAlpha,
    // The custom ring has no painted border, also while its image is missing or loading.
    borderWidth: options.frameStyle === 'image' ? 0 : options.borderWidth * ratio,
    borderColor: options.borderColor,
    fill: options.fill,
    fillColor: options.fillColor,
    popOut: isPopOutEnabled(app),
    popOutImage,
    popOutShadow: options.popOutShadow,
    ringScale,
    insideImage,
    tokenLayers,
    createCanvas,
    getLayerImage: (path) => getLayerImage(app, path),
    getLayerMask: (layer) => getLayerMask(app, layer),
    onLayerImage: recordRects,
  });
}

/**
 * The original picture, backdrop included, to show inside the frame opening when the option is
 * on and parts pop out (the cut-out still provides the popped parts); null otherwise.
 */
function getInsideImage(app) {
  if (!app.creatorOptions.originalInside) return null;
  return app.insideImage ?? app.source?.canvas ?? null;
}

/** Pointer mode for the brush cursor; the pin tool never paints. */
function getPointerMode(app, event) {
  if (getMaskLayer(app)) return getLayerMaskStrokeMode(event);
  if (app.maskTool === 'pin') return null;
  if (app.maskTool === 'region' && !canPaintRegion(app)) return null;
  return getStrokeMode({ tool: app.maskTool, shiftKey: event.shiftKey, altKey: event.altKey });
}

/** Pins and playback work on the token art only, and only where the loop can be encoded. */
function canEditPins(app) {
  return Boolean(app.cutout && isAnimatedTarget(app) && app.animationSupported);
}

/** The token and each top-down stance animate (each with its own pins and effects). */
function isAnimatedTarget(app) {
  return app.editTarget === 'token' || (app.editTarget === 'topdown' && !app._topDownPicking);
}

/** Asks the browser once whether it can encode the loop; until it answers, animation is off. */
function startAnimationSupportProbe(app) {
  if (app._animationProbe) return;
  app._animationProbe = probeAnimationSupport().then((supported) => {
    app.animationSupported = supported;
    syncAnimationControls(app);
  });
}

function selectPinTool(app) {
  if (canEditPins(app)) setMaskTool(app, 'pin');
}

/** Whether keyframe time `keyTime` is the keyframe time `keyT` (seam-aware, as setKeyframe merges). */
function isAtTime(keyTime, keyT) {
  return loopDistance(keyTime, keyT) < KEYFRAME_MERGE;
}

function formatLoopPercent(t) {
  return `${Number.isFinite(t) ? Math.round(t * 100) : 0}%`;
}

/** The primary (first) selected pin, which the keyframe controls edit. */
function getSelectedPin(app) {
  const id = app.selectedPinIds[0];
  return app.animation.pins.find((pin) => pin.id === id) ?? null;
}

function setAnimationPins(app, pins) {
  app.animation = { ...app.animation, pins };
  const ids = new Set(pins.map((pin) => pin.id));
  app.selectedPinIds = app.selectedPinIds.filter((id) => ids.has(id));
  if (!pins.length) stopAnimationPlayback(app);
}

function updateAnimationPin(app, id, change) {
  setAnimationPins(
    app,
    app.animation.pins.map((pin) => (pin.id === id ? change(pin) : pin)),
  );
}

/**
 * A new token image starts a fresh animation: pins and effects belong to the image they were
 * made on, so both are dropped with the effects' painted regions, their undo steps and the
 * effect caches (the loop length and playback mode stay).
 */
export function clearAnimationPins(app) {
  stopAnimationPlayback(app);
  app.animation = resetAnimationForNewSource(app.animation);
  app.selectedPinIds = [];
  app.effectRegions = {};
  app.selectedEffectId = null;
  app.regionTarget = 'effect';
  app._regionVersion += 1;
  app._maskHistory.undo = app._maskHistory.undo.filter((entry) => entry.layer !== 'region');
  app._maskHistory.redo = app._maskHistory.redo.filter((entry) => entry.layer !== 'region');
  if (app.maskTool === 'region') {
    app.maskTool = null;
    syncMaskControls(app);
  }
  clearEffectCaches();
  app._previewBend = null;
  syncAnimationControls(app);
}

/** The key of an effect's painted region in `app.effectRegions`, or null for the whole figure. */
export function getEffectRegionKey(effect) {
  const region = effect?.region;
  return typeof region === 'string' && region ? region : null;
}

/** A new animation with `effect` appended (params clamped). The old animation is untouched. */
export function addEffect(animation, effect) {
  return { ...animation, effects: normalizeEffects([...(animation?.effects ?? []), effect]) };
}

/**
 * A new animation with effect `id` changed (params clamped, so wind/wobble strength follows the
 * scale). Choosing another particle kind goes back to that kind's own colour. Returns the same
 * animation when there is no such effect.
 */
export function updateEffect(animation, id, changes) {
  const effects = animation?.effects ?? [];
  const index = effects.findIndex((effect) => effect.id === id);
  if (index < 0) return animation;
  const current = effects[index];
  const next = { ...current, ...changes };
  if (
    current.type === 'particles' &&
    'kind' in changes &&
    changes.kind !== current.kind &&
    !('color' in changes)
  )
    next.color = null;
  const [normalized] = normalizeEffects([next]);
  if (!normalized) return animation;
  const list = effects.slice();
  list[index] = normalized;
  return { ...animation, effects: list };
}

/**
 * Removes effect `id` with the region canvases it owns: the one keyed by its id (kept even while
 * it is switched to the whole figure) and the one its `region` names, unless a remaining effect
 * still paints with that key. `regions` is then a new object; `removedRegions` lists the keys.
 */
export function removeEffect({ animation, regions }, id) {
  const effects = animation?.effects ?? [];
  const effect = effects.find((entry) => entry.id === id);
  if (!effect) return { animation, regions, removedRegions: [] };
  const rest = effects.filter((entry) => entry.id !== id);
  const next = { ...animation, effects: rest };
  const used = new Set(rest.map((entry) => getEffectRegionKey(entry)).filter(Boolean));
  const removed = [...new Set([effect.id, getEffectRegionKey(effect)])].filter(
    (key) => key && regions && Object.hasOwn(regions, key) && !used.has(key),
  );
  if (!removed.length) return { animation: next, regions, removedRegions: [] };
  return {
    animation: next,
    regions: Object.fromEntries(
      Object.entries(regions).filter(([name]) => !removed.includes(name)),
    ),
    removedRegions: removed,
  };
}

function getEffectTypeLabel(type) {
  return localize(`Creator.Animate.Effects.Types.${type}`, EFFECT_TYPE_LABELS[type] ?? type);
}

function getParticleKindLabel(kind) {
  return localize(`Creator.Animate.Effects.Particles.${kind}`, PARTICLE_KIND_LABELS[kind] ?? kind);
}

/** Highest wind/wobble strength the scale allows, rounded down to the slider's 0.1 step. */
function getMaxWarpStrength(scale) {
  return Math.floor(Math.min(MAX_WARP_STRENGTH, scale * WARP_STRENGTH_RATIO) * 10) / 10;
}

/**
 * The parameter controls of an effect, in display order: `{ param, input: 'range' | 'select' |
 * 'color', label, value, min, max, step, unit, options }`.
 */
export function getEffectParamControls(effect, { pins = [] } = {}) {
  if (!effect) return [];
  const label = (param) =>
    localize(`Creator.Animate.Effects.Params.${param}`, EFFECT_PARAM_LABELS[param] ?? param);
  const range = (param, min, max, step, unit = '') => ({
    param,
    input: 'range',
    label: label(param),
    value: effect[param],
    min,
    max,
    step,
    unit,
  });
  const select = (param, options) => ({
    param,
    input: 'select',
    label: label(param),
    value: effect[param],
    options: options.map((option) => ({ ...option, selected: option.value === effect[param] })),
  });
  const color = (value) => ({ param: 'color', input: 'color', label: label('color'), value });
  switch (effect.type) {
    case 'wind':
    case 'wobble':
      return [
        range('strength', 0, getMaxWarpStrength(effect.scale), 0.1, 'px'),
        range('scale', 16, 200, 1, 'px'),
      ];
    case 'flicker':
      return [
        range('amount', 0, 1, 0.05, '%'),
        select(
          'kind',
          Object.keys(FLICKER_KIND_LABELS).map((value) => ({
            value,
            label: localize(`Creator.Animate.Effects.Flicker.${value}`, FLICKER_KIND_LABELS[value]),
          })),
        ),
        range('speed', 1, 12, 1),
      ];
    case 'glow':
      return [color(effect.color), range('size', 1, 60, 1, 'px'), range('pulse', 0, 1, 0.05, '%')];
    case 'particles':
      return [
        select(
          'kind',
          PARTICLE_KINDS.map((value) => ({ value, label: getParticleKindLabel(value) })),
        ),
        range('count', 1, 200, 1),
        color(effect.color ?? PARTICLE_COLORS[effect.kind] ?? '#ffffff'),
        range('size', 1, 20, 0.5, 'px'),
      ];
    case 'sequencer':
      return [
        {
          param: 'pin',
          input: 'select',
          label: label('pin'),
          value: effect.pin ?? '',
          options: [
            { value: '', label: localize('Creator.Animate.Sequencer.Centre', 'Token centre') },
            ...pins.map((pin, index) => ({
              value: pin.id,
              label: localize('Creator.Animate.Sequencer.Pin', 'Pin {n}').replace(
                '{n}',
                String(index + 1),
              ),
            })),
          ].map((option) => ({ ...option, selected: option.value === (effect.pin ?? '') })),
        },
        select(
          'origin',
          ['centre', 'start'].map((value) => ({
            value,
            label:
              value === 'start'
                ? localize('Creator.Animate.Sequencer.Start', 'Starts at it (breath, rays)')
                : localize('Creator.Animate.Sequencer.Centred', 'Centred on it'),
          })),
        ),
        range('size', 0.05, 2, 0.05, '%'),
        range('angle', -180, 180, 5, '°'),
        range('offsetX', -1, 1, 0.01, '%'),
        range('offsetY', -1, 1, 0.01, '%'),
        range('opacity', 0, 1, 0.05, '%'),
        select(
          'clip',
          ['frame', 'free'].map((value) => ({
            value,
            label:
              value === 'frame'
                ? localize('Creator.Animate.Sequencer.InFrame', 'Inside the frame')
                : localize(
                    'Creator.Animate.Sequencer.Free',
                    'Past the frame (space: Breakout room)',
                  ),
          })),
        ),
      ];
    default:
      return [];
  }
}

function formatEffectValue(control, value) {
  const number = Number(value) || 0;
  if (control.unit === '%') return `${Math.round(number * 100)}%`;
  return `${Math.round(number * 10) / 10}${control.unit ?? ''}`;
}

function getSelectedEffect(app) {
  const id = app.selectedEffectId;
  return app.animation.effects.find((effect) => effect.id === id) ?? null;
}

/** Whether `effect` can be limited to a painted region (flicker always covers the whole figure). */
function supportsRegion(effect) {
  return Boolean(effect && EFFECT_SUPPORTS_REGION[effect.type]);
}

/**
 * The region brush works on the token art of the selected effect, where animation is possible,
 * when that effect can use a region.
 */
function canPaintEffectRegion(app) {
  return canEditPins(app) && supportsRegion(getSelectedEffect(app));
}

/**
 * What the region brush paints now: `{ kind: 'pin', pin, key }` for the selected pin while the
 * brush targets pins, otherwise `{ kind: 'effect', effect, key }` for the selected effect (key
 * null while it still covers the whole figure); null when neither can be painted.
 */
function getRegionTarget(app) {
  const pin = canEditPins(app) ? getSelectedPin(app) : null;
  if (app.regionTarget === 'pin' && pin) return { kind: 'pin', pin, key: pin.region ?? null };
  if (canPaintEffectRegion(app)) {
    const effect = getSelectedEffect(app);
    return { kind: 'effect', effect, key: getEffectRegionKey(effect) };
  }
  return null;
}

function canPaintRegion(app) {
  return Boolean(getRegionTarget(app));
}

/** The toolbar brush paints the effect's region, or the selected pin's when no effect can use one. */
function selectRegionTool(app) {
  app.regionLasso = false;
  if (app.regionTarget === 'pin' && !getSelectedPin(app)) app.regionTarget = 'effect';
  if (!canPaintEffectRegion(app) && getSelectedPin(app)) app.regionTarget = 'pin';
  if (canPaintRegion(app)) setMaskTool(app, 'region');
}

/** "Move a region" or "Lasso a region" reads as pressed while it edits the selected pin's region. */
function syncPinRegionButton(app) {
  const root = getCreatorRoot(app);
  const active = app.maskTool === 'region' && getRegionTarget(app)?.kind === 'pin';
  root
    ?.querySelector?.('[data-creator-action="pin-region"]')
    ?.setAttribute('aria-pressed', String(active && !app.regionLasso));
  root
    ?.querySelector?.('[data-creator-action="pin-region-lasso"]')
    ?.setAttribute('aria-pressed', String(active && app.regionLasso));
}

/**
 * Region brush (or lasso) on the selected pin: what it covers moves with the pin as one piece.
 */
function selectPinRegionTool(app, { lasso = false } = {}) {
  if (!canEditPins(app) || !getSelectedPin(app)) return;
  app.regionTarget = 'pin';
  app.regionLasso = lasso;
  setMaskTool(app, 'region');
}

/** The selected pin bends the art again; its painted region is dropped (undoable). */
/**
 * Locks the selected pins (or unlocks them, when they all are): a locked pin never moves, and with
 * a painted region holds that whole part still while the rest of the token moves.
 */
function togglePinLock(app) {
  const ids = new Set(app.selectedPinIds ?? []);
  const selected = app.animation.pins.filter((pin) => ids.has(pin.id));
  if (!selected.length) return;
  const lock = !selected.every((pin) => pin.lock);
  setAnimationPins(
    app,
    app.animation.pins.map((pin) => {
      if (!ids.has(pin.id)) return pin;
      const { lock: _lock, ...rest } = pin;
      return lock ? { ...rest, lock: true } : rest;
    }),
  );
  setCreatorStatus(
    app,
    lock
      ? localize(
          'Creator.Animate.Locked',
          'Locked: the pin stays still. Paint its region to keep that whole part still.',
        )
      : localize('Creator.Animate.Unlocked', 'Unlocked: the pin moves with its keyframes again.'),
  );
}

function clearPinRegion(app) {
  const pin = canEditPins(app) ? getSelectedPin(app) : null;
  if (!pin?.region) return;
  stopAnimationPlayback(app);
  pushMaskHistory(app, 'region', { regionKey: pin.region, pinId: pin.id });
  delete app.effectRegions[pin.region];
  updateAnimationPin(app, pin.id, ({ region: _region, ...rest }) => rest);
  if (app.maskTool === 'region' && app.regionTarget === 'pin') setMaskTool(app, 'pin');
  app._regionVersion += 1;
  finishRegionStroke(app);
}

/** Replaces the animation after an effect change and keeps the selection and tools valid. */
function setAnimationEffects(app, animation) {
  app.animation = animation;
  if (!getSelectedEffect(app)) app.selectedEffectId = null;
  if (!hasActiveMotion(app.animation, app.effectRegions)) stopAnimationPlayback(app);
  if (app.maskTool === 'region' && !canPaintRegion(app)) setMaskTool(app, null);
}

async function addCreatorEffect(app) {
  if (!canEditPins(app)) return;
  const root = getCreatorRoot(app);
  const type = root?.querySelector('select[name="effectType"]')?.value;
  if (!EFFECT_TYPES.includes(type)) return;
  const effect = createEffect(type);
  if (type === 'sequencer') {
    const picked = await openSequencerPicker();
    if (!picked || !canEditPins(app)) return;
    Object.assign(effect, picked, {
      pin: getSelectedPin(app)?.id ?? null,
      origin: guessClipOrigin(picked.path),
    });
  }
  if (type === 'particles') {
    const kind = root.querySelector('select[name="effectKind"]')?.value;
    if (PARTICLE_KINDS.includes(kind)) effect.kind = kind;
  }
  setAnimationEffects(app, addEffect(app.animation, effect));
  app.selectedEffectId = effect.id;
  app.regionTarget = 'effect';
  syncAnimationControls(app);
  syncMaskControls(app);
  renderCreatorPreview(app);
}

/** Swaps the selected animation effect's clip for another from the catalog. */
async function changeSequencerClip(app) {
  const effect = getSelectedEffect(app);
  if (effect?.type !== 'sequencer') return;
  const picked = await openSequencerPicker({ path: effect.path });
  if (!picked) return;
  setAnimationEffects(
    app,
    updateEffect(app.animation, effect.id, { ...picked, origin: guessClipOrigin(picked.path) }),
  );
  syncAnimationControls(app);
  renderCreatorPreview(app);
}

/**
 * Starts decoding every Sequencer clip the effects use that is not loaded yet; the preview is
 * redrawn as each one arrives. Returns the clips loaded so far.
 */
export function requestClips(app, effects, { load = loadSequencerClip } = {}) {
  // A clip that failed is not tried again in this window: the preview asks every frame.
  app._failedClips ??= new Set();
  for (const effect of effects) {
    const file = effect.type === 'sequencer' ? effect.file : '';
    if (!file || loadedClips.has(file) || loadingClips.has(file)) continue;
    if (app._failedClips.has(file)) continue;
    loadingClips.add(file);
    setCreatorStatus(app, localize('Creator.Animate.Sequencer.Loading', 'Loading animation...'));
    load(file, { createCanvas })
      .then((clip) => {
        loadedClips.set(file, clip);
        setCreatorStatus(app, '');
        renderCreatorPreview(app);
      })
      .catch((error) => {
        app._failedClips.add(file);
        console.warn(`${MODULE_ID} | Could not load animation ${file}`, error);
        setCreatorStatus(
          app,
          localize('Creator.Animate.Sequencer.LoadFailed', 'Could not load that animation.'),
          true,
        );
      })
      .finally(() => loadingClips.delete(file));
  }
  return loadedClips;
}

/** Waits for every Sequencer clip the effects use (for the saved WebM). */
async function loadAllClips(effects) {
  const files = new Set(
    effects.filter((effect) => effect.type === 'sequencer' && effect.file).map((e) => e.file),
  );
  await Promise.all(
    [...files].map(async (file) => {
      if (!loadedClips.has(file))
        loadedClips.set(file, await loadSequencerClip(file, { createCanvas }));
    }),
  );
  return loadedClips;
}

function selectCreatorEffect(app, id) {
  if (!app.animation.effects.some((effect) => effect.id === id)) return;
  app.selectedEffectId = id;
  app.regionTarget = 'effect';
  syncAnimationControls(app);
  // The region brush follows the selection; an effect without regions (flicker) cannot use it.
  if (app.maskTool === 'region' && !canPaintRegion(app)) setMaskTool(app, null);
  else renderCreatorPreview(app);
}

/** Removes an effect with its painted region; the region's undo steps go with it. */
function removeCreatorEffect(app, id) {
  const result = removeEffect({ animation: app.animation, regions: app.effectRegions }, id);
  if (result.animation === app.animation) return;
  if (result.removedRegions.length) {
    app.effectRegions = result.regions;
    const keep = (entry) =>
      entry.layer !== 'region' || !result.removedRegions.includes(entry.regionKey);
    app._maskHistory.undo = app._maskHistory.undo.filter(keep);
    app._maskHistory.redo = app._maskHistory.redo.filter(keep);
    app._regionVersion += 1;
  }
  const ownStep = (entry) => entry.layer !== 'region' || entry.effectId !== id;
  app._maskHistory.undo = app._maskHistory.undo.filter(ownStep);
  app._maskHistory.redo = app._maskHistory.redo.filter(ownStep);
  clearEffectCaches();
  app._previewBend = null;
  setAnimationEffects(app, result.animation);
  syncAnimationControls(app);
  syncMaskControls(app);
  renderCreatorPreview(app);
}

/**
 * Whole figure / painted region for the selected effect. A painted region is keyed by the
 * effect's id; its canvas is kept when switching back to the whole figure so it can return.
 */
function setEffectRegionMode(app, painted) {
  const effect = getSelectedEffect(app);
  if (!effect || (painted && !supportsRegion(effect))) return;
  const region = painted ? (getEffectRegionKey(effect) ?? effect.id) : null;
  if (region !== getEffectRegionKey(effect))
    setAnimationEffects(app, updateEffect(app.animation, effect.id, { region }));
  syncAnimationControls(app);
  if (painted) selectRegionTool(app);
  else if (app.maskTool === 'region') setMaskTool(app, null);
  else renderCreatorPreview(app);
}

/** Applies a parameter control of the selected effect without rebuilding the controls. */
function updateEffectParam(app, input) {
  const effect = getSelectedEffect(app);
  const param = input.dataset.effectParam;
  if (!effect || !param) return;
  const value = input.type === 'range' ? Number(input.value) : input.value;
  app.animation = updateEffect(app.animation, effect.id, { [param]: value });
  const updated = getSelectedEffect(app);
  const panel = input.closest?.('[data-effect-params]');
  if (panel && updated) {
    for (const control of getEffectParamControls(updated, { pins: app.animation.pins })) {
      const field = panel.querySelector(`[data-effect-param="${control.param}"]`);
      if (!field) continue;
      if (control.input === 'range') {
        field.max = String(control.max);
        if (field !== input) field.value = String(control.value);
      } else if (field !== input) field.value = String(control.value);
      const label = panel.querySelector(`[data-effect-value="${control.param}"]`);
      if (label) label.textContent = formatEffectValue(control, control.value);
    }
  }
  const row = getCreatorRoot(app)?.querySelector?.(
    `[data-creator-action="effect-select"][data-effect-id="${escapeSelectorValue(effect.id)}"] span`,
  );
  if (row && updated) row.textContent = describeEffect(updated);
  renderCreatorPreview(app);
}

/**
 * Starts a region stroke on the selected effect: switches it to a painted region if it was the
 * whole figure, records an undo step and returns the region key (null when it cannot paint).
 */
function startRegionStroke(app) {
  const target = getRegionTarget(app);
  if (!target) return null;
  stopAnimationPlayback(app);
  if (target.kind === 'pin') {
    const { pin } = target;
    const key = pin.region ?? pin.id;
    // Recorded before the switch, so undoing the first stroke also makes it a plain pin again.
    pushMaskHistory(app, 'region', { regionKey: key, pinId: pin.id });
    if (!pin.region) {
      updateAnimationPin(app, pin.id, (item) => ({ ...item, region: key }));
      syncAnimationControls(app);
    }
    return key;
  }
  const { effect } = target;
  const key = getEffectRegionKey(effect) ?? effect.id;
  // Recorded before the switch, so undoing the first stroke also returns to the whole figure.
  pushMaskHistory(app, 'region', { regionKey: key, effectId: effect.id });
  if (!getEffectRegionKey(effect)) {
    app.animation = updateEffect(app.animation, effect.id, { region: key });
    syncAnimationControls(app);
  }
  return key;
}

/** The region canvas for `key`, in source-image px (the cut-out's size), created on demand. */
function ensureEffectRegion(app, key) {
  const current = app.effectRegions[key];
  if (current && current.width === app.cutout.width && current.height === app.cutout.height)
    return current;
  const canvas = createCanvas(app.cutout.width, app.cutout.height);
  app.effectRegions[key] = canvas;
  return canvas;
}

/**
 * Paints (or erases) a region stroke in place. The preview is unbent while the region tool is
 * active, so the bend and effect caches are only reset when the stroke ends.
 */
function paintEffectRegion(app, key, from, to, mode) {
  if (!app.cutout) return;
  const region = ensureEffectRegion(app, key);
  const layout = getPreviewLayout(app);
  const toImage = (point) =>
    previewPointToImage({
      layout,
      imageWidth: app.cutout.width,
      imageHeight: app.cutout.height,
      x: point.x,
      y: point.y,
    });
  const start = toImage(from);
  const end = toImage(to);
  const context = region.getContext('2d');
  context.save();
  context.globalCompositeOperation = mode === 'erase' ? 'destination-out' : 'source-over';
  context.strokeStyle = '#ffffff';
  context.fillStyle = '#ffffff';
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.lineWidth = app.brushSize * end.scale;
  context.beginPath();
  context.moveTo(start.x, start.y);
  context.lineTo(end.x, end.y);
  context.stroke();
  context.beginPath();
  context.arc(end.x, end.y, context.lineWidth / 2, 0, Math.PI * 2);
  context.fill();
  context.restore();
  app._regionVersion += 1;
  renderCreatorPreview(app);
}

/** Fills (or cuts) a lasso outline, drawn in preview px, into the region canvas for `key`. */
function fillEffectRegionLasso(app, key, points, mode) {
  if (!app.cutout || points.length < 3) return;
  const region = ensureEffectRegion(app, key);
  const layout = getPreviewLayout(app);
  const outline = points.map((point) =>
    previewPointToImage({
      layout,
      imageWidth: app.cutout.width,
      imageHeight: app.cutout.height,
      x: point.x,
      y: point.y,
    }),
  );
  const context = region.getContext('2d');
  const image = context.getImageData(0, 0, region.width, region.height);
  if (!fillLasso(image, outline, mode)) return;
  context.putImageData(image, 0, 0);
  app._regionVersion += 1;
}

/** The region canvas changed in place: forget everything cached by its identity. */
function finishRegionStroke(app) {
  clearEffectCaches();
  app._previewBend = null;
  syncAnimationControls(app);
  renderCreatorPreview(app);
}

/** While the region brush is active, the selected effect's region is tinted over the art. */
function drawEffectRegionOverlay(context, app, size) {
  if (!app.cutout) return;
  let key = null;
  if (app.maskTool === 'region') key = getRegionTarget(app)?.key ?? null;
  // The pin tool shows the region the selected pin moves.
  else if (app.maskTool === 'pin' && canEditPins(app)) key = getSelectedPin(app)?.region ?? null;
  const painted = key ? app.effectRegions[key] : null;
  if (!painted) return;
  // While the art moves, tint the region where the art has taken it (the bent copy from this
  // frame, in token space); while painting, the preview is still, so tint the paint as it is.
  const bent =
    app.maskTool !== 'region' && shouldAnimatePreview(app) && app._previewBend?.key.size === size
      ? app._previewBend.bent?.regions?.[key]
      : null;
  const region = bent ?? painted;
  // One tint canvas is reused (reallocated only for a new size) and redrawn when the region or
  // its paint changes, so strokes do not allocate a full-resolution canvas per move.
  let cached = app._regionTint;
  if (!cached || cached.tint.width !== region.width || cached.tint.height !== region.height) {
    cached = { tint: createCanvas(region.width, region.height), region: null, version: -1 };
    app._regionTint = cached;
  }
  const tint = cached.tint;
  if (cached.region !== region || cached.version !== app._regionVersion) {
    const tintContext = tint.getContext('2d');
    tintContext.save();
    tintContext.clearRect(0, 0, tint.width, tint.height);
    tintContext.drawImage(region, 0, 0);
    tintContext.globalCompositeOperation = 'source-in';
    tintContext.fillStyle = REGION_COLOR;
    tintContext.fillRect(0, 0, tint.width, tint.height);
    tintContext.restore();
    cached.region = region;
    cached.version = app._regionVersion;
  }
  const layout = bent ? { x: 0, y: 0, width: size, height: size } : getPreviewLayout(app, size);
  context.save();
  context.globalAlpha = REGION_OVERLAY_ALPHA;
  context.drawImage(tint, layout.x, layout.y, layout.width, layout.height);
  context.restore();
}

function describeEffect(effect) {
  const type = getEffectTypeLabel(effect.type);
  let name = type;
  if (effect.type === 'particles') name = `${type}: ${getParticleKindLabel(effect.kind)}`;
  else if (effect.type === 'sequencer')
    name = getSequencerEntryName(effect.path) || effect.file.split('/').pop() || type;
  if (!getEffectRegionKey(effect)) return name;
  return `${name} (${localize('Creator.Animate.Effects.RegionShort', 'region')})`;
}

/**
 * Effects list and the selected effect's controls, built from `app.animation.effects`. They are
 * rebuilt only when the effects or the selection change, so a control being dragged survives
 * unrelated syncs. Built controls carry `data-animation-control` so they share its enabling.
 */
function syncEffectControls(app) {
  const root = getCreatorRoot(app);
  const panel = root?.querySelector?.('[data-effects]');
  const selected = getSelectedEffect(app);
  const regionButton = root?.querySelector?.('[data-creator-action="mask-region"]');
  if (regionButton)
    regionButton.hidden = !supportsRegion(selected) && !(canEditPins(app) && getSelectedPin(app));
  if (!panel) return;
  const type = panel.querySelector('select[name="effectType"]')?.value;
  const kindPicker = panel.querySelector('[data-effect-kind-picker]');
  if (kindPicker) kindPicker.hidden = type !== 'particles';

  const signature = JSON.stringify([
    app.animation.effects,
    app.selectedEffectId,
    Object.keys(app.effectRegions ?? {}),
    // An animation's "Follows" choice lists the pins.
    app.animation.pins.map((pin) => pin.id),
  ]);
  if (panel.dataset.signature === signature) return;
  panel.dataset.signature = signature;
  const doc = panel.ownerDocument;
  const make = (tag, props = {}) => Object.assign(doc.createElement(tag), props);

  const empty = panel.querySelector('[data-effects-empty]');
  if (empty) empty.hidden = app.animation.effects.length > 0;
  const list = panel.querySelector('[data-effects-list]');
  if (list) {
    list.replaceChildren();
    for (const effect of app.animation.effects) {
      const item = make('li', { className: 'pf2e-tokener-creator-effect' });
      item.classList.toggle('is-selected', effect.id === app.selectedEffectId);
      const choose = make('button', {
        type: 'button',
        className: 'pf2e-tokener-creator-effect-select',
      });
      choose.dataset.creatorAction = 'effect-select';
      choose.dataset.effectId = effect.id;
      choose.dataset.animationControl = '';
      choose.setAttribute('aria-pressed', effect.id === app.selectedEffectId ? 'true' : 'false');
      choose.append(
        make('i', { className: `fas ${EFFECT_ICONS[effect.type] ?? 'fa-star'}` }),
        make('span', { textContent: describeEffect(effect) }),
      );
      const remove = make('button', {
        type: 'button',
        className: 'pf2e-tokener-creator-icon-button',
      });
      const removeLabel = localize('Creator.Animate.Effects.Remove', 'Remove effect');
      remove.dataset.creatorAction = 'effect-remove';
      remove.dataset.effectId = effect.id;
      remove.dataset.animationControl = '';
      remove.dataset.tooltip = removeLabel;
      remove.setAttribute('aria-label', removeLabel);
      remove.append(make('i', { className: 'fas fa-trash' }));
      item.append(choose, remove);
      list.append(item);
    }
  }

  const params = panel.querySelector('[data-effect-params]');
  if (!params) return;
  params.replaceChildren();
  params.hidden = !selected;
  if (!selected) return;
  const painted = Boolean(getEffectRegionKey(selected));
  const modes = make('div', {
    className: 'pf2e-tokener-creator-segmented pf2e-tokener-creator-effect-region',
  });
  for (const value of ['whole', 'painted']) {
    const option = make('label');
    option.dataset.tooltip =
      value === 'whole'
        ? localize(
            'Creator.Animate.Effects.WholeTooltip',
            'The effect covers the whole figure (particles rise around it)',
          )
        : localize(
            'Creator.Animate.Effects.PaintedTooltip',
            'The effect covers only the area painted with the region brush (F)',
          );
    const radio = make('input', {
      type: 'radio',
      name: 'effectRegion',
      value,
      checked: (value === 'painted') === painted,
    });
    radio.dataset.animationControl = '';
    const text =
      value === 'painted'
        ? localize('Creator.Animate.Effects.Painted', 'Painted region')
        : selected.type === 'particles'
          ? localize('Creator.Animate.Effects.Around', 'Around the figure')
          : localize('Creator.Animate.Effects.Whole', 'Whole figure');
    option.append(radio, make('span', { textContent: text }));
    modes.append(option);
  }
  // Flicker always covers the whole figure, so it gets no Whole / Painted toggle.
  if (supportsRegion(selected)) params.append(modes);

  const grid = make('div', { className: 'pf2e-tokener-creator-effect-controls' });
  if (selected.type === 'sequencer') {
    const change = make('button', {
      type: 'button',
      className: 'pf2e-tokener-creator-button is-secondary',
      textContent: ` ${localize('Creator.Animate.Sequencer.Change', 'Change animation')}`,
    });
    change.prepend(make('i', { className: 'fas fa-film' }));
    change.dataset.creatorAction = 'effect-sequencer-pick';
    change.dataset.animationControl = '';
    params.append(change);
  }
  for (const control of getEffectParamControls(selected, { pins: app.animation.pins })) {
    const field = make('label', { className: 'pf2e-tokener-creator-slider' });
    field.append(make('span', { textContent: control.label }));
    let input;
    if (control.input === 'range') {
      const value = make('span', {
        className: 'pf2e-tokener-creator-value',
        textContent: formatEffectValue(control, control.value),
      });
      value.dataset.effectValue = control.param;
      field.append(value);
      input = make('input', {
        type: 'range',
        min: String(control.min),
        max: String(control.max),
        step: String(control.step),
      });
      input.value = String(control.value);
    } else if (control.input === 'select') {
      input = make('select');
      for (const option of control.options)
        input.append(
          make('option', {
            value: option.value,
            textContent: option.label,
            selected: option.selected,
          }),
        );
    } else {
      input = make('input', { type: 'color', value: control.value });
    }
    input.name = 'effectParam';
    input.dataset.effectParam = control.param;
    input.dataset.animationControl = '';
    field.append(input);
    grid.append(field);
  }
  params.append(grid);
  if (painted && !hasPaintedRegion(selected, app.effectRegions))
    params.append(
      make('p', {
        className: 'pf2e-tokener-creator-hint',
        textContent: localize(
          'Creator.Animate.Effects.PaintHint',
          'Paint the region with the region brush (F); until then the effect does nothing.',
        ),
      }),
    );
}

function setAnimationTime(app, t) {
  const value = Number(t);
  app.animationTime = Number.isFinite(value) ? Math.min(0.999, Math.max(0, value)) : 0;
  const video = hasSourceVideo(app) ? app.workspaces.token.source.video : null;
  if (video?.element && !app.animationPlaying) {
    const targetTime = app.animationTime * video.duration;
    if (Math.abs((video.element.currentTime || 0) - targetTime) >= 0.005) {
      const onSeeked = () => {
        video.element.removeEventListener('seeked', onSeeked);
        renderCreatorPreviewSoon(app);
      };
      video.element.addEventListener('seeked', onSeeked);
      video.element.currentTime = targetTime;
    }
  }
  syncAnimationControls(app);
  renderCreatorPreview(app);
}

function previewPointToSource(app, point) {
  return previewPointToImage({
    layout: getPreviewLayout(app),
    imageWidth: app.cutout.width,
    imageHeight: app.cutout.height,
    x: point.x,
    y: point.y,
  });
}

/** The pin dot nearest to a token-space preview point, within the hit radius on screen. */
function findPinAt(app, point) {
  const points = getPinPreviewPoints({
    pins: app.animation.pins,
    layout: getPreviewLayout(app),
    cutoutWidth: app.cutout.width,
    t: app.animationTime,
    mode: app.animation.mode,
  });
  let best = null;
  const canvas = getCreatorRoot(app)?.querySelector?.('.pf2e-tokener-creator-preview');
  let bestDistance = getPinHitRadius({
    radius: PIN_HIT_RADIUS,
    viewportScale: app.viewport.scale,
    canvasWidth: canvas?.width,
    clientWidth: canvas?.clientWidth,
  });
  for (const candidate of points) {
    const distance = Math.hypot(candidate.x - point.x, candidate.y - point.y);
    if (distance <= bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }
  return best;
}

/**
 * Pin tool press: right-click removes the pin under the pointer; a left press selects that pin
 * (Shift toggles it in the selection instead, without dragging) or adds one, and returns the drag
 * that follows. Dragging places the pin (new pins, or while the animation has no keyframes yet) or
 * keyframes its offset at the current time; only the dragged pin moves.
 */
function startPinDrag(app, point, button, additive = false) {
  const hit = findPinAt(app, point);
  if (button === 2) {
    if (hit) {
      setAnimationPins(
        app,
        app.animation.pins.filter((pin) => pin.id !== hit.id),
      );
      syncAnimationControls(app);
      renderCreatorPreview(app);
    }
    return null;
  }
  if (button !== 0) return null;
  stopAnimationPlayback(app);
  const source = previewPointToSource(app, point);
  let pin = hit ? app.animation.pins.find((entry) => entry.id === hit.id) : null;
  let narrow = false;
  if (pin && additive) {
    app.selectedPinIds = toggleSelection(app.selectedPinIds, pin.id, true);
    syncAnimationControls(app);
    renderCreatorPreview(app);
    return null;
  }
  if (pin) {
    // Pressing a pin that is already selected keeps the selection while it is dragged alone; a
    // click without moving narrows the selection to it (see endDrag).
    narrow = app.selectedPinIds.includes(pin.id) && app.selectedPinIds.length > 1;
    if (!app.selectedPinIds.includes(pin.id))
      app.selectedPinIds = toggleSelection(app.selectedPinIds, pin.id, false);
  } else {
    const { width, height } = app.cutout;
    if (source.x < 0 || source.y < 0 || source.x >= width || source.y >= height) return null;
    pin = createPin({ x: source.x, y: source.y, arm: getRotationArm(app.cutout) });
    setAnimationPins(app, [...app.animation.pins, pin]);
    app.selectedPinIds = toggleSelection(app.selectedPinIds, pin.id, additive);
  }
  const offset = samplePinOffset(pin, app.animationTime, app.animation.mode);
  syncAnimationControls(app);
  renderCreatorPreview(app);
  return {
    pinId: pin.id,
    narrow,
    moved: false,
    moveRest: getPinDragMode(pin) === 'rest',
    grabX: source.x - (pin.x + offset.dx),
    grabY: source.y - (pin.y + offset.dy),
  };
}

function dragPin(app, drag, point) {
  drag.moved = true;
  const source = previewPointToSource(app, point);
  const x = source.x - drag.grabX;
  const y = source.y - drag.grabY;
  updateAnimationPin(app, drag.pinId, (pin) =>
    drag.moveRest
      ? { ...pin, x, y }
      : updateKeyframeAt(
          pin,
          app.animationTime,
          { dx: x - pin.x, dy: y - pin.y },
          app.animation.mode,
        ),
  );
  renderCreatorPreview(app);
}

function addKeyframeAtTime(app) {
  const pin = getSelectedPin(app);
  if (!pin || !canEditPins(app)) return;
  stopAnimationPlayback(app);
  const t = app.animationTime;
  updateAnimationPin(app, pin.id, (entry) => updateKeyframeAt(entry, t, {}, app.animation.mode));
  syncAnimationControls(app);
  renderCreatorPreview(app);
}

/**
 * Sets the easing and/or rotation of the primary pin's keyframe at the current time, creating the
 * keyframe from the current pose when there is none. Pins made before rotation existed get an arm.
 */
function setPrimaryKeyframe(app, changes) {
  const pin = getSelectedPin(app);
  if (!pin || !canEditPins(app)) return;
  stopAnimationPlayback(app);
  updateAnimationPin(app, pin.id, (entry) => {
    const next = updateKeyframeAt(entry, app.animationTime, changes, app.animation.mode);
    return 'rot' in changes ? ensurePinArm(next, app.cutout) : next;
  });
  syncAnimationControls(app);
  renderCreatorPreview(app);
}

function removeKeyframeAtTime(app) {
  const pin = getSelectedPin(app);
  if (!pin || !canEditPins(app)) return;
  stopAnimationPlayback(app);
  updateAnimationPin(app, pin.id, (entry) =>
    removeKeyframe(entry, getKeyframeTime(app.animationTime, app.animation.mode)),
  );
  syncAnimationControls(app);
  renderCreatorPreview(app);
}

function applyAnimationPreset(app, preset) {
  if (!ANIMATION_PRESETS.includes(preset) || !canEditPins(app)) return;
  if (!isPresetAvailable(app.animation.pins, app.selectedPinIds, preset)) return;
  // Selection order matters: Wave staggers its sway along it.
  const ids = getPresetTargets(app.animation.pins, app.selectedPinIds, preset);
  const amplitude = getPresetAmplitude(preset, app.cutout);
  // Pins made before rotation existed get an arm so Look (and later rotation) visibly turns them.
  const targets = new Set(ids);
  const pins = app.animation.pins.map((pin) =>
    targets.has(pin.id) ? ensurePinArm(pin, app.cutout) : pin,
  );
  setAnimationPins(app, applyPreset(pins, ids, preset, { amplitude, mode: app.animation.mode }));
  // Show the pins the preset just moved; outside the pin tool they are hidden.
  if (app.maskTool !== 'pin') selectPinTool(app);
  syncAnimationControls(app);
  renderCreatorPreview(app);
}

/** Auto animate for the Top-down tab's stance, which faces as it was made. */
function buildTopDownRigFor(app, cutout) {
  return buildTopDownRig({
    data: cutout.getContext('2d').getImageData(0, 0, cutout.width, cutout.height),
    facing: getTopDownEntry(app)?.facing ?? getTopDownFacing(app),
    mode: app.animation.mode,
  });
}

/** Auto animate: pins and an idle loop from the cut-out's silhouette, after a confirm if pins exist. */
async function runAutoAnimate(app) {
  if (!canEditPins(app) || app.busy) return;
  const cutout = app.cutout;
  if (app.animation.pins.length) {
    const confirmed = await confirmAutoAnimate();
    if (!confirmed || app.cutout !== cutout) return;
  }
  const { pins, selectedPinIds, parts } =
    app.editTarget === 'topdown'
      ? buildTopDownRigFor(app, cutout)
      : buildAutoRig({
          alpha: getAlphaGrid(
            cutout.getContext('2d').getImageData(0, 0, cutout.width, cutout.height),
          ),
          cutoutWidth: cutout.width,
          cutoutHeight: cutout.height,
          view: getActiveView(app),
          clipRadius: getComposeClipRadius(app),
          gridSize: DEFAULT_COMPOSE_GRID,
          mode: app.animation.mode,
        });
  if (!pins.length) {
    setCreatorStatus(app, localize('Creator.Animate.AutoEmpty', 'Nothing to animate yet.'), true);
    return;
  }
  stopAnimationPlayback(app);
  // The replaced pins' painted regions go with them.
  for (const pin of app.animation.pins)
    if (pin.region && !app.animation.effects.some((effect) => effect.region === pin.region))
      delete app.effectRegions[pin.region];
  app.animation = { ...app.animation, pins };
  app.selectedPinIds = selectedPinIds;
  app._regionVersion += 1;
  clearEffectCaches();
  app._previewBend = null;
  // Straight into pin editing, where the new pins can be seen and adjusted.
  if (app.maskTool !== 'pin') selectPinTool(app);
  syncAnimationControls(app);
  renderCreatorPreview(app);
  if (areAiToolsEnabled() && parts?.tipIds.length) await cutAutoParts(app, pins, parts);
}

/**
 * With AI tools, Segment Anything cuts out the part behind each tip pin (clicking the tip, with
 * the chest left out). A part that passes the checks becomes the pin's region: the pin moves to
 * where the part joins the body and turns the whole part there. Anything else stays a plain pin.
 */
async function cutAutoParts(app, pins, { chestId, anchorIds, tipIds }) {
  const source = app.source;
  const cutout = app.cutout;
  const chest = pins.find((pin) => pin.id === chestId);
  if (!source || !cutout || !chest || app._samBusy) return;
  app._samBusy = true;
  syncFlipControls(app);
  setCreatorStatus(app, localize('Creator.Animate.AutoParts', 'Finding the moving parts...'));
  try {
    const select = await prepareSamSelector(app);
    const figure = cutout.getContext('2d').getImageData(0, 0, cutout.width, cutout.height);
    const avoid = pins.filter((pin) => anchorIds.includes(pin.id));
    let found = new Map();
    for (const id of tipIds) {
      const tip = pins.find((pin) => pin.id === id);
      const click = findPartClick({ figure, tip, chest });
      // Every proposal, with and without the chest left out: SAM's favourite is often the whole
      // figure, while the part is one of its smaller masks.
      const masks = [
        ...(await select(click, { exclude: [chest], all: true })),
        ...(await select(click, { all: true })),
      ];
      const part = pickPartMask(masks, { figure, tip: click, chest, avoid });
      if (part) found.set(id, part);
    }
    // Two tips on one limb (a wing's edge and the whole wing) would move it twice over.
    found = dropNestedParts(found);
    // Left alone if the picture or the pins changed while SAM worked.
    if (app.source !== source || app.cutout !== cutout || app.animation.pins !== pins) return;
    setCreatorStatus(app, '');
    if (!found.size) return;
    for (const [id, part] of found) {
      const region = createCanvas(cutout.width, cutout.height);
      region
        .getContext('2d')
        .putImageData(new ImageData(part.rgba, cutout.width, cutout.height), 0, 0);
      app.effectRegions[id] = region;
    }
    app.animation = {
      ...app.animation,
      pins: pins.map((pin) => {
        const part = found.get(pin.id);
        if (!part) return pin;
        const hinge = { x: Math.round(part.hinge.x), y: Math.round(part.hinge.y) };
        return {
          ...pin,
          ...hinge,
          region: pin.id,
          keyframes: toHingeKeyframes(pin.keyframes, pin, hinge),
        };
      }),
    };
    app._regionVersion += 1;
    clearEffectCaches();
    app._previewBend = null;
    syncAnimationControls(app);
    renderCreatorPreview(app);
  } catch (error) {
    // The plain pins already animate; the parts are a bonus.
    console.warn(`${MODULE_ID} | Auto animate could not cut out the moving parts`, error);
    setCreatorStatus(app, '');
  } finally {
    app._samBusy = false;
    syncFlipControls(app);
  }
}

async function confirmAutoAnimate() {
  const title = localize('Creator.Animate.AutoAnimate', 'Auto animate');
  const message = localize(
    'Creator.Animate.AutoConfirm',
    'Replace the existing pins with automatic ones?',
  );
  const dialog = globalThis.foundry?.applications?.api?.DialogV2;
  if (dialog?.confirm) {
    return Boolean(
      await dialog.confirm({ window: { title }, content: `<p>${message}</p>`, rejectClose: false }),
    );
  }
  return typeof globalThis.confirm === 'function'
    ? globalThis.confirm(`${title}: ${message}`)
    : true;
}

function hasSourceVideo(app) {
  return Boolean(app?.editTarget === 'token' && app.workspaces?.token?.source?.video?.src);
}

function drawVideoElementToCanvas(element, width, height, flip, targetCanvas = null) {
  const raw = targetCanvas ?? createCanvas(width, height);
  const context = raw.getContext('2d');
  context.clearRect(0, 0, width, height);
  context.drawImage(element, 0, 0, width, height);
  return flip?.x || flip?.y ? applyFlip(raw, flip, createCanvas) : raw;
}

function buildVideoFrameCutout(
  frame,
  { backgroundMode, tolerance, feather, flip, cleanup, hasOpaqueBackdrop = true },
) {
  let base = frame;
  if (backgroundMode === 'auto' && hasOpaqueBackdrop) {
    const original = applyFlip(frame, flip, createCanvas);
    const imageData = original.getContext('2d').getImageData(0, 0, original.width, original.height);
    removeImageBackground(imageData, { tolerance, feather });
    const removed = createCanvas(original.width, original.height);
    removed.getContext('2d').putImageData(imageData, 0, 0);
    base = applyFlip(removed, flip, createCanvas);
  }
  return applyCutoutTouchUps({
    base,
    source: frame,
    keep: cleanup?.keep,
    remove: cleanup?.remove,
    createCanvas,
  });
}

function captureLiveVideoFrame(app, workspace = app.workspaces.token) {
  const video = workspace?.source?.video;
  if (!video?.element || video.element.readyState < 2) {
    return { frame: workspace?.source?.canvas ?? null, cutout: workspace?.cutout ?? null };
  }
  const { width, height } = video;
  if (
    !app._videoScratch ||
    app._videoScratch.width !== width ||
    app._videoScratch.height !== height
  ) {
    app._videoScratch = createCanvas(width, height);
  }
  const frame = drawVideoElementToCanvas(
    video.element,
    width,
    height,
    workspace.source.flip,
    app._videoScratch,
  );
  const cutout = buildVideoFrameCutout(frame, {
    backgroundMode: app.creatorOptions.backgroundMode,
    tolerance: app.creatorOptions.tolerance,
    feather: app.creatorOptions.feather,
    flip: workspace.source.flip,
    cleanup: workspace.cleanup,
    hasOpaqueBackdrop: video.hasOpaqueBackdrop,
  });
  return { frame, cutout };
}

function getPopOutImageForCutout(app, cutout, popOutMask = app.popOutMask) {
  if (!popOutMask || !cutout) return null;
  if (cutout === app.cutout && popOutMask === app.popOutMask) return getPopOutImage(app);
  const canvas = createCanvas(cutout.width, cutout.height);
  const context = canvas.getContext('2d');
  context.drawImage(cutout, 0, 0);
  context.globalCompositeOperation = 'destination-in';
  context.drawImage(popOutMask, 0, 0);
  return canvas;
}

function startAnimationPlayback(app) {
  const requestFrame = globalThis.requestAnimationFrame;
  if (app.animationPlaying || !canEditPins(app) || typeof requestFrame !== 'function') return;
  if (!hasActiveMotion(app.animation, app.effectRegions) && !hasSourceVideo(app)) return;
  // Mask and touch-up tools edit the still art, so playing switches back to Move first.
  if (!canPlayWithTool(app.maskTool)) setMaskTool(app, null);
  app.animationPlaying = true;
  const video = hasSourceVideo(app) ? app.workspaces.token.source.video : null;
  if (video?.element) {
    try {
      video.element.currentTime = app.animationTime * video.duration;
      void video.element.play?.().catch?.(() => {});
    } catch {}
  }
  let last = null;
  let lastDraw = null;
  const step = (now) => {
    app._animationFrame = null;
    if (!app.animationPlaying) return;
    if (!app.rendered || !canEditPins(app) || !canPlayWithTool(app.maskTool)) {
      stopAnimationPlayback(app);
      return;
    }
    if (last !== null) {
      const t = app.animationTime + (now - last) / 1000 / app.animation.duration;
      app.animationTime = t - Math.floor(t);
    }
    last = now;
    // Draw only as often as the saved animation has frames: a 165 Hz screen would otherwise redraw
    // five times per saved frame, for nothing.
    const draw = nextPlaybackDraw(lastDraw, now, app.animation.fps);
    if (draw !== null) {
      lastDraw = draw;
      renderCreatorPreview(app);
      syncAnimationTime(app);
    }
    app._animationFrame = requestFrame(step);
  };
  app._animationFrame = requestFrame(step);
  syncAnimationControls(app);
}

const PLAYBACK_FRAME_SLACK_MS = 4;

/**
 * When the preview should next draw a playback frame: the time to count from, or null to skip
 * this screen frame. Keeps the saved frame rate's rhythm on any screen rate, with a little slack
 * so screen-frame jitter does not skip a whole frame, and starts over after a stall.
 */
export function nextPlaybackDraw(lastDraw, now, fps) {
  if (lastDraw === null || !(fps > 0)) return now;
  const interval = 1000 / fps;
  const elapsed = now - lastDraw;
  if (elapsed < interval - PLAYBACK_FRAME_SLACK_MS) return null;
  return elapsed >= interval * 2 ? now : lastDraw + interval;
}

function stopAnimationPlayback(app) {
  const wasPlaying = app.animationPlaying;
  app.animationPlaying = false;
  if (app._animationFrame !== null && app._animationFrame !== undefined)
    globalThis.cancelAnimationFrame?.(app._animationFrame);
  app._animationFrame = null;
  app.workspaces?.token?.source?.video?.element?.pause?.();
  if (wasPlaying) syncAnimationControls(app);
}

/**
 * Whether the preview animates the token: not in the portrait, with no motion, while a mask or
 * touch-up tool edits the unbent art, or while a modifier stroke would paint the pop-out mask
 * under Move.
 */
function shouldAnimatePreview(app) {
  if (!isAnimatedTarget(app) || !app.cutout) return false;
  if (!hasMotion(app.animation) && !hasSourceVideo(app)) return false;
  return shouldBendPreview({ maskTool: app.maskTool, pointerMode: app._pointer?.mode });
}

/**
 * Draws the preview token: still, or the animation frame at the current loop time (bent art,
 * effects, glow and particles). The bend is cached per pose, so redraws for other reasons (pins,
 * options) reuse it.
 */
function drawPreviewToken(context, app, size) {
  if (!shouldAnimatePreview(app)) {
    drawCreatedToken(context, app, size, { preview: true, fade: true });
    return;
  }
  const video = hasSourceVideo(app) ? app.workspaces.token.source.video : null;
  const live = video ? captureLiveVideoFrame(app) : null;
  const frameCutout = live ? live.cutout : app.cutout;
  const popOutImage = isPopOutEnabled(app) ? getPopOutImageForCutout(app, frameCutout) : null;
  const frameInside =
    live && app.creatorOptions.originalInside
      ? (live.frame ?? getInsideImage(app))
      : getInsideImage(app);
  if (!hasMotion(app.animation)) {
    drawCreatedToken(context, app, size, {
      preview: true,
      fade: true,
      frame: { cutout: frameCutout, popOutImage, insideImage: frameInside },
    });
    return;
  }
  const regions = app.effectRegions ?? EMPTY_REGIONS;
  const key = {
    animation: app.animation,
    t: app.animationTime,
    zoom: app.view.zoom,
    offsetX: app.view.offsetX,
    offsetY: app.view.offsetY,
    cutout: frameCutout,
    popOutImage,
    background: frameInside,
    regions,
    size,
  };
  const cached = app._previewBend;
  const reuse =
    cached && Object.keys(key).every((name) => cached.key[name] === key[name]) ? cached.bent : null;
  const bent = renderAnimationFrame({
    context,
    size,
    t: app.animationTime,
    art: { cutout: frameCutout, popOutImage, background: key.background, regions },
    view: app.view,
    animation: app.animation,
    createCanvas,
    drawFrame: (frameContext, frameBent) =>
      drawCreatedToken(frameContext, app, size, { preview: true, bent: frameBent, fade: true }),
    bent: reuse,
    effectClip: getEffectClip(app, size),
    clips: requestClips(app, app.animation.effects),
  });
  app._previewBend = { key, bent };
}

/**
 * Pin dots while the pin tool is active: selected pins get a gold ring (the primary a wider,
 * thicker one), anchors are hollow.
 */
/**
 * Pins, numbered as in an animation's Follows choice, while the pin tool is active or an
 * animation effect is selected; the pin that animation follows gets a dashed ring.
 */
function drawPins(context, app, viewport, size) {
  if (!canEditPins(app) || !app.animation.pins.length) return;
  const clip = getSelectedEffect(app);
  const following = clip?.type === 'sequencer';
  if (app.maskTool !== 'pin' && !following) return;
  const points = getPinPreviewPoints({
    pins: app.animation.pins,
    layout: getPreviewLayout(app, size),
    cutoutWidth: app.cutout.width,
    t: app.animationTime,
    mode: app.animation.mode,
    selectedIds: app.selectedPinIds,
    followedId: following ? clip.pin : null,
  });
  const regionPins = new Set(
    app.animation.pins
      .filter((pin) => pin.region && Object.hasOwn(app.effectRegions, pin.region))
      .map((pin) => pin.id),
  );
  const lockedPins = new Set(app.animation.pins.filter((pin) => pin.lock).map((pin) => pin.id));
  for (const point of points) {
    const x = viewport.x + point.x * viewport.scale;
    const y = viewport.y + point.y * viewport.scale;
    context.save();
    context.beginPath();
    // A locked pin is a diamond (it holds its part still); one that moves a painted region is a
    // square; one that bends the art is a dot.
    if (lockedPins.has(point.id)) {
      context.moveTo(x, y - PIN_RADIUS - 1);
      context.lineTo(x + PIN_RADIUS + 1, y);
      context.lineTo(x, y + PIN_RADIUS + 1);
      context.lineTo(x - PIN_RADIUS - 1, y);
      context.closePath();
    } else if (regionPins.has(point.id))
      // A pin that moves a painted region is a square; one that bends the art is a dot.
      context.rect(x - PIN_RADIUS, y - PIN_RADIUS, PIN_RADIUS * 2, PIN_RADIUS * 2);
    else context.arc(x, y, PIN_RADIUS, 0, Math.PI * 2);
    context.lineWidth = 3.5;
    context.strokeStyle = 'rgba(0, 0, 0, 0.75)';
    context.stroke();
    if (!point.anchor || lockedPins.has(point.id)) {
      context.fillStyle = lockedPins.has(point.id) ? PIN_LOCKED_COLOR : PIN_COLOR;
      context.fill();
    }
    context.lineWidth = 1.5;
    context.strokeStyle = PIN_COLOR;
    context.stroke();
    if (point.selected) {
      const ring = PIN_RADIUS + (point.primary ? PIN_PRIMARY_RING : 3.5);
      context.beginPath();
      context.arc(x, y, ring, 0, Math.PI * 2);
      if (point.primary) {
        context.lineWidth = 4.5;
        context.strokeStyle = 'rgba(0, 0, 0, 0.6)';
        context.stroke();
      }
      context.lineWidth = point.primary ? 3 : 2;
      context.strokeStyle = PIN_SELECTED_COLOR;
      context.stroke();
    }
    if (point.followed) {
      context.beginPath();
      context.arc(x, y, PIN_RADIUS + PIN_FOLLOWED_RING, 0, Math.PI * 2);
      context.setLineDash([4, 3]);
      context.lineWidth = 2;
      context.strokeStyle = PIN_FOLLOWED_COLOR;
      context.stroke();
      context.setLineDash([]);
    }
    drawPinNumber(context, point.number, x + PIN_RADIUS + 2, y - PIN_RADIUS - 2);
    context.restore();
  }
}

/** A pin's number beside it, outlined so it reads over any art. */
function drawPinNumber(context, number, x, y) {
  context.save();
  context.font = 'bold 12px sans-serif';
  context.textAlign = 'left';
  context.textBaseline = 'bottom';
  context.lineJoin = 'round';
  context.lineWidth = 3;
  context.strokeStyle = 'rgba(0, 0, 0, 0.85)';
  context.strokeText(String(number), x, y);
  context.fillStyle = '#ffffff';
  context.fillText(String(number), x, y);
  context.restore();
}

function syncAnimationControls(app) {
  const root = getCreatorRoot(app);
  if (!root?.querySelectorAll) return;
  const available = Boolean(app.animationSupported);
  getAnimationSection(app)?.setAttribute('data-available', available ? 'true' : 'false');
  const pin = getSelectedPin(app);
  const atKeyframe = Boolean(pin && getKeyframeAt(pin, app.animationTime, app.animation.mode));
  const moving = hasActiveMotion(app.animation, app.effectRegions) || hasSourceVideo(app);
  const enabled = available && Boolean(app.cutout) && !app.busy;
  syncFlipControls(app);
  syncEffectControls(app);
  syncPortraitAnimateControl(app);
  root.querySelectorAll('[data-animation-control]').forEach((control) => {
    const action = control.dataset.creatorAction;
    let disabled = !enabled;
    if (action === 'keyframe-add' || action === 'pin-region' || action === 'pin-region-lasso')
      disabled ||= !pin;
    if (action === 'keyframe-remove') disabled ||= !atKeyframe;
    if (action === 'pin-region-clear') disabled ||= !pin?.region;
    if (action === 'pin-lock') {
      disabled ||= !pin;
      const locked = Boolean(pin?.lock);
      control.classList.toggle('is-active', locked);
      control.setAttribute('aria-pressed', String(locked));
    }
    if (action === 'animation-preset') {
      disabled ||= !isPresetAvailable(
        app.animation.pins,
        app.selectedPinIds,
        control.dataset.preset,
      );
      // The selected pin's own motion lights up its preset.
      const current = Boolean(pin?.preset) && pin.preset === control.dataset.preset;
      control.classList.toggle('is-active', current);
      control.setAttribute('aria-pressed', String(current));
    }
    if (control.dataset.keyframeControl !== undefined) disabled ||= !pin;
    if (action === 'animation-play') disabled ||= !moving && !app.animationPlaying;
    control.disabled = disabled;
  });

  syncPinRegionButton(app);

  const play = root.querySelector('[data-creator-action="animation-play"]');
  if (play) {
    const label = app.animationPlaying
      ? localize('Creator.Animate.Pause', 'Pause')
      : localize('Creator.Animate.Play', 'Play');
    play.classList.toggle('is-active', app.animationPlaying);
    play.setAttribute('aria-pressed', app.animationPlaying ? 'true' : 'false');
    play.setAttribute('aria-label', label);
    play.dataset.tooltip = label;
    const icon = play.querySelector('i');
    if (icon) icon.className = `fas fa-${app.animationPlaying ? 'pause' : 'play'}`;
  }
  const duration = root.querySelector('select[name="animationDuration"]');
  if (duration) duration.value = String(app.animation.duration);
  root.querySelectorAll('input[name="animationMode"]').forEach((radio) => {
    radio.checked = radio.value === app.animation.mode;
  });

  const row = root.querySelector('[data-animation-keyframes]');
  if (row) {
    row.querySelectorAll('.pf2e-tokener-creator-keyframe').forEach((marker) => marker.remove());
    for (const key of pin?.keyframes ?? []) {
      // In ping-pong each keyframe is passed twice per loop, so it gets a marker on both legs.
      for (const time of getKeyframeMarkerTimes(key.t, app.animation.mode)) {
        const marker = row.ownerDocument.createElement('button');
        marker.type = 'button';
        marker.className = 'pf2e-tokener-creator-keyframe';
        marker.dataset.creatorAction = 'keyframe-seek';
        marker.dataset.time = String(time);
        marker.dataset.key = String(key.t);
        marker.style.left = `${time * 100}%`;
        marker.setAttribute('aria-label', formatLoopPercent(time));
        marker.disabled = !enabled;
        row.append(marker);
      }
    }
  }
  syncAnimationTime(app);
}

/** Cheap per-frame update of the scrub slider, time label, playhead and current-keyframe marks. */
function syncAnimationTime(app) {
  const root = getCreatorRoot(app);
  if (!root?.querySelector) return;
  const t = app.animationTime;
  const slider = root.querySelector('input[name="animationTime"]');
  if (slider) slider.value = String(Math.round(t * 1000) / 10);
  const label = root.querySelector('[data-animation-time]');
  if (label) label.textContent = formatLoopPercent(t);
  const playhead = root.querySelector('[data-animation-playhead]');
  if (playhead) playhead.style.left = `${t * 100}%`;
  const keyT = getKeyframeTime(t, app.animation.mode);
  root.querySelectorAll('.pf2e-tokener-creator-keyframe').forEach((marker) => {
    marker.classList.toggle('is-current', isAtTime(Number(marker.dataset.key), keyT));
  });
  syncKeyframeControls(app, root);
}

/**
 * Easing and rotation controls show the primary pin's keyframe at the current time, or the
 * sampled rotation and the default easing when there is no keyframe there.
 */
function syncKeyframeControls(app, root) {
  const pin = getSelectedPin(app);
  const key = pin ? getKeyframeAt(pin, app.animationTime, app.animation.mode) : null;
  const rot = key
    ? (key.rot ?? 0)
    : pin
      ? samplePinOffset(pin, app.animationTime, app.animation.mode).rot
      : 0;
  const degrees = Math.round((rot * 180) / Math.PI);
  const ease = root.querySelector('select[name="animationEase"]');
  if (ease) ease.value = key?.ease ?? 'smooth';
  const rotation = root.querySelector('input[name="animationRotation"]');
  if (rotation && root.ownerDocument?.activeElement !== rotation) rotation.value = String(degrees);
  const label = root.querySelector('[data-animation-rotation]');
  if (label) label.textContent = `${degrees}°`;
}

function isPopOutEnabled(app) {
  return app.creatorOptions.popOut && app.creatorOptions.backgroundMode !== 'none';
}

/** The frame shrinks inside the token to leave breakout room only while parts pop out. */
function getActiveRingScale(app) {
  return isPopOutEnabled(app) ? getRingScale(app.creatorOptions.breakoutRoom) : 1;
}

/** The pop-out brushes work on the token's cut-out; Keep background leaves nothing to pop out. */
export function canUsePopOutTools(app) {
  return Boolean(
    app.cutout && app.creatorOptions.backgroundMode !== 'none' && app.editTarget === 'token',
  );
}

function canMask(app) {
  return Boolean(app.cutout && app.editTarget === 'token' && isPopOutEnabled(app));
}

function shouldShowMaskOverlay(app) {
  if (isCleanupTool(app.maskTool) || app.maskTool === 'pin' || app.maskTool === 'region')
    return false;
  // Show mask keeps the overlay up on the Frame and Layers panels without a brush in hand.
  const shown = app.showMask && ['frame', 'layers'].includes(getCreatorPanel(app));
  return canMask(app) && Boolean(app.maskTool || app._pointer?.mode || shown);
}

/** The brush size matters for brush tools, and while a layer's pop-out mask is painted. */
function isBrushSizeShown(app) {
  return usesBrushSize(app.maskTool) || Boolean(getMaskLayer(app));
}

function isBrushHardnessShown(app) {
  return usesBrushHardness(app.maskTool) || Boolean(getMaskLayer(app));
}

/** With Show mask on, the active pop-out picture on the Layers panel shows its mask too. */
function getShownMaskLayer(app) {
  if (!app.showMask || app.editTarget !== 'token' || getCreatorPanel(app) !== 'layers') return null;
  const layer = getSelectedLayer(app);
  return layer?.enabled && layer.type === 'image' && layer.place === 'popout' ? layer : null;
}

function toggleShowMask(app) {
  app.showMask = !app.showMask;
  syncMaskControls(app);
  renderCreatorPreview(app);
}

/**
 * One brush segment from `start` to `end`, with a round cap at the end. A soft brush (hardness
 * under 1) draws a thinner core blurred outwards; the caller sets the composite operation.
 */
function strokeBrushSegment(context, start, end, width, hardness = 1) {
  const { lineWidth, blur } = getSoftBrush(width, hardness);
  context.strokeStyle = '#ffffff';
  context.fillStyle = '#ffffff';
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.lineWidth = lineWidth;
  if (blur > 0 && 'filter' in context) context.filter = `blur(${blur}px)`;
  context.beginPath();
  context.moveTo(start.x, start.y);
  context.lineTo(end.x, end.y);
  context.stroke();
  context.beginPath();
  context.arc(end.x, end.y, lineWidth / 2, 0, Math.PI * 2);
  context.fill();
}

function setMaskTool(app, tool) {
  // The mask overlay and brushes map to the still art, so editing tools pause the preview loop.
  if (!canPlayWithTool(tool)) stopAnimationPlayback(app);
  const wasPainting = isPaintingCreatureMask(app);
  app.maskTool = tool;
  followToolPanel(app, tool);
  if (app._maskLayerId) {
    app._maskLayerId = null;
    renderLayerList(app);
  } else if (wasPainting !== isPaintingCreatureMask(app)) renderLayerList(app);
  // Any tool, the art's own Move included, takes the preview's drags back from the background.
  app.fillMove = false;
  if (tool && !['pin', 'region', 'repaint'].includes(tool) && !isCleanupTool(tool))
    ensurePopOutMask(app);
  if (tool === 'select') void prepareSamSelector(app).catch(() => {});
  if (app._pointer) app._pointer.mode = tool === 'pin' ? null : tool === 'region' ? 'paint' : tool;
  syncMaskControls(app);
  syncPinRegionButton(app);
  syncBrushCursor(app);
  renderCreatorPreview(app);
}

/**
 * A tool picked by its shortcut in a panel that does not show it opens the tool's own panel, so
 * the active tool is always on the toolbar.
 */
function followToolPanel(app, tool) {
  if (!tool || isToolInPanel(tool, getCreatorPanel(app))) return;
  const available = getAvailablePanels(app.editTarget ?? 'token', { topDown: isTopDownEnabled() });
  const home = getToolPanels(tool)?.find((panel) => available.includes(panel));
  if (home) setCreatorPanel(app, home);
}

/** Selects a brush, turning on pop-out first so shortcuts work from any state. */
function selectMaskTool(app, tool) {
  if (isCleanupTool(tool)) {
    if (app.cutout) setMaskTool(app, tool);
    return;
  }
  if (!canUsePopOutTools(app)) return;
  if (!app.creatorOptions.popOut) {
    app.creatorOptions = normalizeTokenCreatorOptions({ ...app.creatorOptions, popOut: true });
    saveCreatorDefaults(app.creatorOptions);
    const checkbox = getCreatorRoot(app)?.querySelector('input[name="popOut"]');
    if (checkbox) checkbox.checked = true;
    syncFrameControls(app);
  }
  setMaskTool(app, tool);
}

function resetPopOutMask(app) {
  if (!app.cutout) return;
  pushMaskHistory(app);
  app.popOutMask = null;
  app._maskVersion += 1;
  if (app.maskTool) ensurePopOutMask(app);
  syncMaskControls(app);
  renderCreatorPreview(app);
}

function setBrushSize(app, size) {
  app.brushSize = clamp(numberOr(size, DEFAULT_BRUSH_SIZE), 4, 160);
  const input = getCreatorRoot(app)?.querySelector('input[name="brushSize"]');
  if (input) {
    input.value = String(app.brushSize);
    updateValueLabel(input);
  }
  renderCreatorPreview(app);
}

/** `target` names the region step's canvas key and owner: `{ regionKey, effectId | pinId }`. */
function pushMaskHistory(app, layer = 'popout', target = null) {
  const history = app._maskHistory;
  const entry = {
    layer,
    regionKey: target?.regionKey ?? null,
    effectId: target?.effectId ?? null,
    pinId: target?.pinId ?? null,
    workspace: app.workspace,
  };
  entry.snapshot = snapshotLayer(app, layer, app.workspace, entry);
  history.undo.push(entry);
  if (history.undo.length > MASK_HISTORY_LIMIT) history.undo.shift();
  history.redo = [];
  syncMaskControls(app);
}

/**
 * A region step keeps the canvas and its owner's region mode: the effect's (whole figure or
 * painted) or the pin's (plain or moving a region).
 */
function snapshotLayer(app, layer, workspace = app.workspace, entry = null) {
  if (layer === 'region') {
    const effect = app.animation.effects.find((item) => item.id === entry?.effectId);
    const pin = app.animation.pins.find((item) => item.id === entry?.pinId);
    return {
      canvas: cloneMask(app.effectRegions[entry?.regionKey]),
      effectRegion: effect ? getEffectRegionKey(effect) : null,
      pinRegion: pin?.region ?? null,
    };
  }
  if (layer === 'cleanup')
    return {
      keep: cloneMask(workspace.cleanup.keep),
      remove: cloneMask(workspace.cleanup.remove),
    };
  // Layer stacks are replaced, never changed in place, so keeping the array is a snapshot.
  if (layer === 'layers')
    return { layers: app.creatorOptions.layers, selected: app._openLayerId ?? null };
  return cloneMask(app.popOutMask);
}

/** Undo and redo for the Creator's edits: masks, touch-ups, regions and the layer stack. */
export { undoMask as undoCreatorEdit, redoMask as redoCreatorEdit, setLayers as setCreatorLayers };

function undoMask(app) {
  const history = app._maskHistory;
  const entry = history.undo.pop();
  if (!entry) return;
  history.redo.push({
    ...entry,
    snapshot: snapshotLayer(app, entry.layer, entry.workspace, entry),
  });
  restoreLayer(app, entry);
}

function redoMask(app) {
  const history = app._maskHistory;
  const entry = history.redo.pop();
  if (!entry) return;
  history.undo.push({
    ...entry,
    snapshot: snapshotLayer(app, entry.layer, entry.workspace, entry),
  });
  restoreLayer(app, entry);
}

function restoreLayer(
  app,
  { layer, snapshot, regionKey, effectId, pinId, workspace = app.workspace },
) {
  if (layer === 'region') {
    // A restored region is a new canvas, but the regions object keeps its identity, so the
    // preview bend and the effect caches are reset by hand.
    if (snapshot.canvas) app.effectRegions[regionKey] = snapshot.canvas;
    else delete app.effectRegions[regionKey];
    const effect = app.animation.effects.find((item) => item.id === effectId);
    if (effect && getEffectRegionKey(effect) !== snapshot.effectRegion)
      app.animation = updateEffect(app.animation, effectId, { region: snapshot.effectRegion });
    const pin = app.animation.pins.find((item) => item.id === pinId);
    if (pin && (pin.region ?? null) !== snapshot.pinRegion)
      updateAnimationPin(app, pinId, ({ region: _region, ...rest }) =>
        snapshot.pinRegion ? { ...rest, region: snapshot.pinRegion } : rest,
      );
    app._regionVersion += 1;
    clearEffectCaches();
    app._previewBend = null;
    syncMaskControls(app);
    syncAnimationControls(app);
    renderCreatorPreview(app);
    return;
  }
  if (layer === 'cleanup') {
    workspace.cleanup = { keep: snapshot.keep, remove: snapshot.remove };
    workspace.cutout = composeCleanCutout(workspace);
    syncMaskControls(app);
    renderCreatorPreview(app);
    return;
  }
  if (layer === 'layers') {
    app.creatorOptions = normalizeTokenCreatorOptions({
      ...app.creatorOptions,
      layers: snapshot.layers,
    });
    app._openLayerId = snapshot.selected;
    saveCreatorDefaults(app.creatorOptions);
    syncLayerControls(app);
    syncMaskControls(app);
    renderCreatorPreview(app);
    return;
  }
  app.popOutMask = snapshot;
  app._maskVersion += 1;
  if (app.maskTool && !isCleanupTool(app.maskTool)) ensurePopOutMask(app);
  syncMaskControls(app);
  renderCreatorPreview(app);
}

function composeCleanCutout(workspace) {
  return applyCutoutTouchUps({
    base: workspace.autoCutout,
    source: workspace.source?.canvas,
    keep: workspace.cleanup.keep,
    remove: workspace.cleanup.remove,
    createCanvas,
  });
}

function refreshCleanCutout(app) {
  app.cutout = composeCleanCutout(app.workspace);
  renderCreatorPreview(app);
}

function getCleanupLayers(app) {
  const { width, height } = app.source.canvas;
  app.cleanup.keep ??= createCanvas(width, height);
  app.cleanup.remove ??= createCanvas(width, height);
  return app.cleanup;
}

/** Maps a preview point to source-image pixels for whichever frame is being edited. */
function getEditImagePoint(app, point) {
  const size = PREVIEW_SIZE;
  const image = app.source.canvas;
  if (app.editTarget !== 'portrait') {
    return previewPointToImage({
      layout: getPreviewLayout(app, size),
      imageWidth: image.width,
      imageHeight: image.height,
      x: point.x,
      y: point.y,
    });
  }
  return previewPointToImage({
    layout: getPortraitImageLayout(app, size),
    imageWidth: image.width,
    imageHeight: image.height,
    x: point.x,
    y: point.y,
  });
}

function getPortraitImageLayout(app, size) {
  const rect = getPortraitPreviewRect(app, size);
  const image = app.source.canvas;
  const layout = getRectFrameLayout({
    imageWidth: image.width,
    imageHeight: image.height,
    width: rect.width,
    height: rect.height,
    zoom: app.portraitView.zoom,
    offsetX: app.portraitView.offsetX * rect.width,
    offsetY: app.portraitView.offsetY * rect.height,
  });
  return { ...layout, x: layout.x + rect.x, y: layout.y + rect.y };
}

function paintCleanup(app, from, to, mode) {
  const { keep, remove } = getCleanupLayers(app);
  const start = getEditImagePoint(app, from);
  const end = getEditImagePoint(app, to);
  const width = app.brushSize * end.scale;
  const stroke = (canvas, operation) => {
    const context = canvas.getContext('2d');
    context.save();
    context.globalCompositeOperation = operation;
    context.strokeStyle = '#ffffff';
    context.fillStyle = '#ffffff';
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.lineWidth = width;
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
    context.stroke();
    context.beginPath();
    context.arc(end.x, end.y, width / 2, 0, Math.PI * 2);
    context.fill();
    context.restore();
  };
  stroke(mode === 'cut' ? remove : keep, 'source-over');
  stroke(mode === 'cut' ? keep : remove, 'destination-out');
  refreshCleanCutout(app);
}

function fillCleanup(app, point, mode) {
  const source = app.source;
  const imagePoint = getEditImagePoint(app, point);
  source.imageData ??= source.canvas
    .getContext('2d')
    .getImageData(0, 0, source.canvas.width, source.canvas.height);
  const region = getFillRegion(source.imageData, imagePoint.x, imagePoint.y, {
    tolerance: app.creatorOptions.tolerance,
  });
  const { width, height } = source.canvas;
  const pixels = new Uint8ClampedArray(width * height * 4);
  let count = 0;
  for (let index = 0; index < region.length; index += 1) {
    if (!region[index]) continue;
    pixels.fill(255, index * 4, index * 4 + 4);
    count += 1;
  }
  if (!count) return;
  const regionCanvas = createCanvas(width, height);
  regionCanvas.getContext('2d').putImageData(new ImageData(pixels, width, height), 0, 0);

  pushMaskHistory(app, 'cleanup');
  const { keep, remove } = getCleanupLayers(app);
  const apply = (canvas, operation) => {
    const context = canvas.getContext('2d');
    context.save();
    context.globalCompositeOperation = operation;
    context.drawImage(regionCanvas, 0, 0);
    context.restore();
  };
  apply(mode === 'cut' ? remove : keep, 'source-over');
  apply(mode === 'cut' ? keep : remove, 'destination-out');
  refreshCleanCutout(app);
}

/**
 * While cleaning, the removed parts of the original are drawn faded red on top of the preview,
 * so leftovers and wrongly removed areas are visible even inside an opaque ring background.
 */
function drawCleanupGhost(context, app, size) {
  const removed = getRemovedGhost(app);
  if (!removed) return;
  const layout =
    app.editTarget === 'portrait' ? getPortraitImageLayout(app, size) : getPreviewLayout(app, size);
  context.save();
  context.globalAlpha = CLEANUP_GHOST_ALPHA;
  context.drawImage(removed, layout.x, layout.y, layout.width, layout.height);
  context.restore();
}

function getRemovedGhost(app) {
  const source = app.source;
  if (!source || !app.cutout) return null;
  if (app._removedGhost?.cutout === app.cutout) return app._removedGhost.canvas;
  const canvas = createCanvas(source.canvas.width, source.canvas.height);
  const context = canvas.getContext('2d');
  context.drawImage(source.canvas, 0, 0);
  context.globalCompositeOperation = 'source-atop';
  context.fillStyle = CLEANUP_GHOST_TINT;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.globalCompositeOperation = 'destination-out';
  context.drawImage(app.cutout, 0, 0, canvas.width, canvas.height);
  app._removedGhost = { cutout: app.cutout, canvas };
  return canvas;
}

function cloneMask(mask) {
  if (!mask) return null;
  const copy = createCanvas(mask.width, mask.height);
  copy.getContext('2d').drawImage(mask, 0, 0);
  return copy;
}

function syncMaskControls(app) {
  const root = getCreatorRoot(app);
  if (!root) return;
  const tool = getToolButton(app.maskTool);
  const tools = ['move', 'paint', 'select', 'cut', 'wand', 'pin', 'region', 'repaint'];
  root.querySelectorAll('[data-creator-action^="mask-"]').forEach((button) => {
    const action = button.dataset.creatorAction;
    if (tools.includes(action.replace('mask-', ''))) {
      // While the background is being moved, the art's own Move is not the active tool.
      const active =
        action === `mask-${tool}` &&
        !(action === 'mask-move' && (isMovingFill(app) || getMaskLayer(app)));
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
      button.classList.toggle('is-active', active);
    }
    // Pop-out brushes need a cut-out with its background removed, on the token.
    if (button.hasAttribute('data-pop-out-tools')) button.disabled = !canUsePopOutTools(app);
    if (action === 'mask-undo') button.disabled = !app._maskHistory.undo.length;
    if (action === 'mask-redo') button.disabled = !app._maskHistory.redo.length;
  });
  drawCreatureMaskThumb(app);
  root.querySelector('[data-brush-size]')?.toggleAttribute('hidden', !isBrushSizeShown(app));
  root
    .querySelector('[data-brush-hardness]')
    ?.toggleAttribute('hidden', !isBrushHardnessShown(app));
  const showMask = root.querySelector('[data-creator-action="mask-show"]');
  showMask?.classList.toggle('is-active', Boolean(app.showMask));
  showMask?.setAttribute('aria-pressed', app.showMask ? 'true' : 'false');
  const fillMove = root.querySelector('[data-creator-action="fill-move"]');
  fillMove?.toggleAttribute('hidden', !isFillMovable(app));
  fillMove?.classList.toggle('is-active', isMovingFill(app));
  fillMove?.setAttribute('aria-pressed', isMovingFill(app) ? 'true' : 'false');
}

function syncBrushCursor(app) {
  const stage = getCreatorRoot(app)?.querySelector('.pf2e-tokener-creator-stage');
  stage?.classList.toggle('is-brushing', Boolean(canShowBrush(app) && app._pointer?.mode));
  stage?.classList.toggle(
    'is-selecting',
    Boolean(
      app.cutout &&
      (app.maskTool === 'wand' ||
        (canMask(app) && app.maskTool === 'select') ||
        (app.maskTool === 'region' && app.regionLasso && canPaintRegion(app))),
    ),
  );
  stage?.classList.toggle('is-pinning', app.maskTool === 'pin' && canEditPins(app));
}

/**
 * Segment Anything click-to-select: adds the clicked part of the art to the pop-out mask, or
 * removes it. The image is analysed once per source; later clicks only run the mask decoder.
 */
async function selectPopOutPart(app, tokenPoint, { remove = false } = {}) {
  const source = app.source;
  if (!source || !app.cutout || app._samBusy) return;
  const point = previewPointToImage({
    layout: getPreviewLayout(app),
    imageWidth: app.cutout.width,
    imageHeight: app.cutout.height,
    x: tokenPoint.x,
    y: tokenPoint.y,
  });
  if (point.x < 0 || point.y < 0 || point.x >= app.cutout.width || point.y >= app.cutout.height)
    return;

  app._samBusy = true;
  syncFlipControls(app);
  if (source.samReady) setCreatorStatus(app, localize('Creator.Selecting', 'Selecting...'));
  try {
    const select = await prepareSamSelector(app);
    const selection = await select(point);
    if (app.source !== source) return;

    const selectionCanvas = createCanvas(selection.width, selection.height);
    selectionCanvas.getContext('2d').putImageData(selection, 0, 0);
    pushMaskHistory(app);
    ensurePopOutMask(app);
    const context = app.popOutMask.getContext('2d');
    context.save();
    context.globalCompositeOperation = remove ? 'destination-out' : 'source-over';
    context.drawImage(selectionCanvas, 0, 0, app.popOutMask.width, app.popOutMask.height);
    context.restore();
    app._maskVersion += 1;
    syncMaskControls(app);
    renderCreatorPreview(app);
    setCreatorStatus(app, '');
  } catch (error) {
    console.error(`${MODULE_ID} | Click-to-select failed`, error);
    setCreatorStatus(
      app,
      localize(
        'Creator.SelectFailed',
        'Could not load the selection model. Use the brushes instead.',
      ),
      true,
    );
  } finally {
    app._samBusy = false;
    syncFlipControls(app);
  }
}

/**
 * Loads Segment Anything and analyses the current image once, reporting each phase in the
 * status line. Started as soon as the Select tool is picked so the first click is quick.
 */
function prepareSamSelector(app) {
  const source = app.source;
  if (!source) return Promise.reject(new Error('No image loaded.'));
  if (source.samSelect) return source.samSelect;

  const cacheNote = canCacheModels()
    ? ''
    : ` ${localize(
        'Creator.NoModelCache',
        'This address cannot cache models (it needs https or localhost), so they download every session.',
      )}`;
  const report = (message) => {
    if (app.source === source) setCreatorStatus(app, `${message}${cacheNote}`);
  };
  source.samSelect = createSamSelector(source.canvas, {
    onStatus: ({ phase, percent }) => {
      if (phase === 'download') report(formatDownloadStatus('SelectDownloading', percent));
      else if (phase === 'loading')
        report(localize('Creator.SelectLoadingModel', 'Loading the selection model...'));
      else if (phase === 'analysing')
        report(localize('Creator.SelectAnalysing', 'Analysing the image for click-to-select...'));
    },
  }).then(
    (select) => {
      source.samReady = true;
      if (app.source === source && app.maskTool === 'select' && !app._samBusy)
        setCreatorStatus(
          app,
          localize(
            'Creator.SelectReady',
            'Ready: click a part to pop it out, right-click to remove it.',
          ),
        );
      return select;
    },
    (error) => {
      source.samSelect = null;
      throw error;
    },
  );
  return source.samSelect;
}

function describeError(error) {
  const text = String(error?.message ?? error ?? '').trim();
  return text.length > 140 ? `${text.slice(0, 137)}...` : text || 'unknown error';
}

function formatDownloadStatus(key, percent) {
  const fallbacks = {
    AiDownloading: 'Downloading the background model... {percent}%',
    SelectDownloading: 'Downloading the selection model... {percent}%',
  };
  const fallback = fallbacks[key] ?? fallbacks.SelectDownloading;
  return localize(`Creator.${key}`, fallback).replace('{percent}', String(percent));
}

function canShowBrush(app) {
  if (getMaskLayer(app)) return true;
  if (app.maskTool === 'repaint') return app.editTarget === 'topdown' && Boolean(app.cutout);
  if (app.maskTool === 'region') return !app.regionLasso && canPaintRegion(app);
  return isCleanupTool(app.maskTool) ? Boolean(app.cutout) : canMask(app);
}

function drawBrushCursor(context, app, viewport) {
  const pointer = app._pointer;
  if (!pointer?.mode || !canShowBrush(app)) return;
  const radius = (app.brushSize / 2) * viewport.scale;
  context.save();
  context.beginPath();
  context.arc(
    viewport.x + pointer.x * viewport.scale,
    viewport.y + pointer.y * viewport.scale,
    radius,
    0,
    Math.PI * 2,
  );
  context.lineWidth = 3;
  context.strokeStyle = 'rgba(0, 0, 0, 0.7)';
  context.stroke();
  context.lineWidth = 1.5;
  context.strokeStyle =
    app.maskTool === 'region' ? REGION_COLOR : (BRUSH_COLORS[pointer.mode] ?? BRUSH_COLORS.paint);
  if (pointer.mode === 'erase' || pointer.mode === 'cut') context.setLineDash([4, 3]);
  context.stroke();
  context.restore();
}

function getPopOutRadius(app, size) {
  const ringScale = getActiveRingScale(app);
  if (app.creatorOptions.frameStyle === 'ring')
    return (size / 2) * getRingClipRadius(app) * ringScale;
  const { outerRadius } = getRingGeometry({ size, ringScale });
  if (app.creatorOptions.frameStyle === 'image') {
    const frameArt = getFrameImageAsset(app);
    if (!frameArt) return outerRadius;
    return (size / 2) * (frameArt.innerEdge ?? DEFAULT_RING_SUBJECT_RADIUS) * ringScale;
  }
  return Math.max(
    0,
    outerRadius - app.creatorOptions.borderWidth * (size / BORDER_REFERENCE_SIZE) * ringScale,
  );
}

/** Effects drawn over the token (particles, region glow) stay inside the frame's opening. */
function getEffectClip(app, size) {
  return { x: size / 2, y: size / 2, radius: getPopOutRadius(app, size) };
}

function getPreviewLayout(app, size = PREVIEW_SIZE) {
  const view = app.editTarget === 'topdown' ? app.topDownView : app.view;
  return getTokenFrameLayout({
    imageWidth: app.cutout.width,
    imageHeight: app.cutout.height,
    size,
    zoom: view.zoom,
    offsetX: view.offsetX * size,
    offsetY: view.offsetY * size,
  });
}

/** Starts a painted mask from the automatic pop-out area so painting refines what is shown. */
function ensurePopOutMask(app) {
  if (app.popOutMask || !app.cutout) return;
  const mask = createCanvas(app.cutout.width, app.cutout.height);
  const rect = getAutoPopOutRect({
    layout: getPreviewLayout(app),
    imageWidth: app.cutout.width,
    imageHeight: app.cutout.height,
    size: PREVIEW_SIZE,
    radius: getPopOutRadius(app, PREVIEW_SIZE),
  });
  const context = mask.getContext('2d');
  context.fillStyle = '#ffffff';
  context.fillRect(rect.x, rect.y, rect.width, rect.height);
  app.popOutMask = mask;
  app._maskVersion += 1;
}

function paintPopOutMask(app, from, to, mode = app.maskTool) {
  ensurePopOutMask(app);
  if (!app.popOutMask) return;
  const layout = getPreviewLayout(app);
  const toImage = (point) =>
    previewPointToImage({
      layout,
      imageWidth: app.cutout.width,
      imageHeight: app.cutout.height,
      x: point.x,
      y: point.y,
    });
  const start = toImage(from);
  const end = toImage(to);
  const context = app.popOutMask.getContext('2d');
  context.save();
  // Popped parts only ever show outside the opening, so strokes can cross the frame edge freely.
  clipOutsideOpening(
    context,
    getOpeningInImage({
      layout,
      imageWidth: app.cutout.width,
      imageHeight: app.cutout.height,
      size: PREVIEW_SIZE,
      radius: getPopOutRadius(app, PREVIEW_SIZE),
    }),
    app.popOutMask.width,
    app.popOutMask.height,
  );
  context.globalCompositeOperation = mode === 'erase' ? 'destination-out' : 'source-over';
  strokeBrushSegment(context, start, end, app.brushSize * end.scale, app.brushHardness);
  context.restore();
  app._maskVersion += 1;
  renderCreatorPreview(app);
}

function getPopOutImage(app) {
  if (!app.popOutMask || !app.cutout) return null;
  const cached = app._popOutImage;
  if (cached?.version === app._maskVersion && cached.cutout === app.cutout) return cached.canvas;
  const canvas = createCanvas(app.cutout.width, app.cutout.height);
  const context = canvas.getContext('2d');
  context.drawImage(app.cutout, 0, 0);
  context.globalCompositeOperation = 'destination-in';
  context.drawImage(app.popOutMask, 0, 0);
  app._popOutImage = { version: app._maskVersion, cutout: app.cutout, canvas };
  return canvas;
}

/**
 * Mask editing view: the whole cut-out is ghosted behind the frame so every part that could pop
 * out is visible, and the parts that do pop out get a light tint and a bright outline.
 */
function drawMaskOverlay(context, app, size) {
  if (!app.popOutMask) return;
  const layout = getPreviewLayout(app, size);
  context.save();
  context.globalCompositeOperation = 'destination-over';
  context.globalAlpha = MASK_GHOST_ALPHA;
  context.drawImage(app.cutout, layout.x, layout.y, layout.width, layout.height);
  context.restore();

  const imagePixelsPerPreviewPixel = app.cutout.width / Math.max(1, layout.width);
  const layers = getMaskHighlightLayers(app, imagePixelsPerPreviewPixel);
  if (!layers) return;
  context.save();
  clipOutsideOpening(
    context,
    { x: size / 2, y: size / 2, radius: getPopOutRadius(app, size) },
    size,
    size,
  );
  context.drawImage(layers.tint, layout.x, layout.y, layout.width, layout.height);
  context.drawImage(layers.outline, layout.x, layout.y, layout.width, layout.height);
  context.restore();
}

function getMaskHighlightLayers(app, imagePixelsPerPreviewPixel) {
  const selected = getPopOutImage(app);
  if (!selected) return null;
  const thickness = Math.max(1, Math.round(MASK_OUTLINE_WIDTH * imagePixelsPerPreviewPixel));
  const cached = app._maskHighlight;
  if (
    cached?.version === app._maskVersion &&
    cached.cutout === app.cutout &&
    cached.thickness === thickness
  )
    return cached.layers;

  const { width, height } = selected;
  const silhouette = (color) => {
    const canvas = createCanvas(width, height);
    const context = canvas.getContext('2d');
    context.drawImage(selected, 0, 0);
    context.globalCompositeOperation = 'source-in';
    context.fillStyle = color;
    context.fillRect(0, 0, width, height);
    return canvas;
  };
  const ring = (shape, radius) => {
    const canvas = createCanvas(width, height);
    const context = canvas.getContext('2d');
    for (let step = 0; step < 16; step += 1) {
      const angle = (step / 16) * Math.PI * 2;
      context.drawImage(shape, Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    context.globalCompositeOperation = 'destination-out';
    context.drawImage(selected, 0, 0);
    return canvas;
  };

  const tint = createCanvas(width, height);
  const tintContext = tint.getContext('2d');
  tintContext.globalAlpha = MASK_TINT_ALPHA;
  tintContext.drawImage(silhouette(MASK_HIGHLIGHT_COLOR), 0, 0);

  const outline = createCanvas(width, height);
  const outlineContext = outline.getContext('2d');
  outlineContext.drawImage(ring(silhouette(MASK_OUTLINE_SHADOW), thickness * 1.8), 0, 0);
  outlineContext.drawImage(ring(silhouette(MASK_HIGHLIGHT_COLOR), thickness), 0, 0);

  const layers = { tint, outline };
  app._maskHighlight = { version: app._maskVersion, cutout: app.cutout, thickness, layers };
  return layers;
}

function getCanvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) * canvas.width) / (rect.width || canvas.width),
    y: ((event.clientY - rect.top) * canvas.height) / (rect.height || canvas.height),
  };
}

function getRingPreviewLayers(app, size) {
  const assets = app.ringAssets;
  if (!assets) {
    if (!app._ringAssetsRequested) {
      app._ringAssetsRequested = true;
      void loadWorldRingAssets().then((loaded) => {
        app.ringAssets = loaded;
        if (loaded) renderCreatorPreview(app);
      });
    }
    return null;
  }

  const options = app.creatorOptions;
  const gridSize = getTokenGridSize(app.tokenDocument);
  const ringColor = options.ringColors ? options.ringColor : null;
  const backgroundColor = options.ringColors ? options.ringBackgroundColor : null;
  const key = [assets.path, size, gridSize, ringColor, backgroundColor].join('|');
  if (app._ringLayers?.key === key) return app._ringLayers.layers;

  const frame = selectRingFrame(assets.sheet, gridSize);
  if (!frame) return null;
  const background = frame.background ? extractFrame(assets.image, frame.background, size) : null;
  const ring = extractFrame(assets.image, frame.ring, size);
  const mask = frame.mask ? extractFrame(assets.image, frame.mask, size) : null;

  if (background) {
    const context = background.getContext('2d');
    const data = context.getImageData(0, 0, size, size);
    colorizeRingBackground(data, resolveRingColor(backgroundColor, frame.defaultBackgroundColor));
    context.putImageData(data, 0, 0);
  }
  const ringContext = ring.getContext('2d');
  const ringData = ringContext.getImageData(0, 0, size, size);
  colorizeRingFrame(ringData, mask?.getContext('2d').getImageData(0, 0, size, size) ?? null, {
    colorBand: frame.colorBand,
    ringColor: resolveRingColor(ringColor, frame.defaultRingColor),
  });
  ringContext.putImageData(ringData, 0, 0);

  const layers = [background, ring].filter(Boolean);
  app._ringLayers = { key, layers };
  return layers;
}

/**
 * Where the subject stops: the measured inner edge of the world's ring art, falling back to the
 * colour band and then a default when the art is not loaded or cannot be measured.
 */
function getRingClipRadius(app) {
  const assets = app.ringAssets;
  const frame = assets ? selectRingFrame(assets.sheet, getTokenGridSize(app.tokenDocument)) : null;
  if (!frame) return DEFAULT_RING_SUBJECT_RADIUS;
  assets.innerEdges ??= new Map();
  if (!assets.innerEdges.has(frame.ringName)) {
    const size = 256;
    const ring = extractFrame(assets.image, frame.ring, size);
    assets.innerEdges.set(
      frame.ringName,
      measureRingInnerEdge(ring.getContext('2d').getImageData(0, 0, size, size)),
    );
  }
  return (
    assets.innerEdges.get(frame.ringName) ??
    (Number(frame.colorBand?.startRadius) || DEFAULT_RING_SUBJECT_RADIUS)
  );
}

function loadWorldRingAssets() {
  const path = globalThis.CONFIG?.Token?.ring?.spritesheet;
  if (!path) return Promise.resolve(null);
  if (worldRingAssets?.path === path) return worldRingAssets.promise;

  const route = routeAssetPath;
  const promise = (async () => {
    const response = await fetch(route(path));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const sheet = await response.json();
    const imagePath = `${path.replace(/[^/]*$/, '')}${sheet?.meta?.image ?? ''}`;
    const image = await loadImageElement(route(imagePath), false);
    return { path, sheet, image };
  })().catch((error) => {
    console.warn(`${MODULE_ID} | Could not load dynamic token ring art for preview`, error);
    worldRingAssets = null;
    return null;
  });
  worldRingAssets = { path, promise };
  return promise;
}

function extractFrame(image, frame, size) {
  const canvas = createCanvas(size, size);
  canvas.getContext('2d').drawImage(image, frame.x, frame.y, frame.w, frame.h, 0, 0, size, size);
  return canvas;
}

function getTokenGridSize(tokenDocument) {
  const width = numberOr(tokenDocument?.width ?? tokenDocument?.prototypeToken?.width, 1);
  const height = numberOr(tokenDocument?.height ?? tokenDocument?.prototypeToken?.height, width);
  return Math.max(width, height);
}

/**
 * Auto compose: analyse the token cut-out, score framings and pop-out choices, apply the best and
 * show the top alternatives as thumbnails. With AI tools, long popped parts are completed with
 * click-to-select so a whole sword pops out rather than just its tip.
 */
async function runAutoCompose(app) {
  if (app.editTarget === 'portrait') setEditTarget(app, 'token');
  const cutout = app.cutout;
  if (!cutout || app.busy) return;
  setCreatorStatus(app, localize('Creator.Composing', 'Composing...'));
  if (app.creatorOptions.frameStyle === 'ring') app.ringAssets ??= await loadWorldRingAssets();
  await ensureFrameAssets(app);

  const alpha = getAlphaGrid(
    cutout.getContext('2d').getImageData(0, 0, cutout.width, cutout.height),
  );
  if (hasBackgroundLeft(alpha)) {
    setCreatorStatus(
      app,
      localize(
        'Creator.ComposeNeedsCutout',
        'Remove the background first (Auto, AI or touch-ups), then use Auto compose.',
      ),
      true,
    );
    return;
  }
  // Layouts are planned with the frame at its smallest, then each gets just the breakout room
  // its popped parts need.
  const ringScale = getRingScale(COMPOSE_BREAKOUT_ROOM);
  const clipRadius = withComposeOptions(app, { breakoutRoom: COMPOSE_BREAKOUT_ROOM }, () =>
    getComposeClipRadius(app),
  );
  let ranked = composeCandidates({
    alpha,
    clipRadius,
    ringScale,
    maxRoom: COMPOSE_BREAKOUT_ROOM,
    gridSize: DEFAULT_COMPOSE_GRID,
    limit: 40,
  });
  if (ranked.length && areAiToolsEnabled()) {
    try {
      const model = await loadComposeRankingModel();
      if (app.cutout !== cutout) return;
      ranked = rerankComposeCandidates(ranked, alpha, clipRadius, model);
    } catch (error) {
      console.warn(`${MODULE_ID} | Optional Auto Compose ranking unavailable`, error);
    }
  }
  const candidates = pickComposeOptions(ranked, COMPOSE_OPTIONS);
  if (!candidates.length) {
    setCreatorStatus(app, localize('Creator.ComposeEmpty', 'Nothing to compose yet.'), true);
    return;
  }
  app._compose = { cutout, candidates, applied: -1 };
  renderComposeOptions(app);
  await applyComposeCandidate(app, 0);
  setCreatorStatus(
    app,
    localize(
      'Creator.ComposeDone',
      'Applied the best of {count} layouts. Pick another below or fine-tune with the tools.',
    ).replace('{count}', String(candidates.length)),
  );
}

function withComposeOptions(app, options, callback) {
  const saved = app.creatorOptions;
  app.creatorOptions = { ...saved, popOut: true, ...options };
  try {
    return callback();
  } finally {
    app.creatorOptions = saved;
  }
}

function getComposeClipRadius(app) {
  if (app.creatorOptions.frameStyle === 'ring')
    return getRingClipRadius(app) * getActiveRingScale(app);
  const size = PREVIEW_SIZE;
  return getPopOutRadius(app, size) / (size / 2);
}

async function applyComposeCandidate(app, index) {
  const compose = app._compose;
  const candidate = compose?.candidates[index];
  if (!candidate || compose.cutout !== app.cutout) return;
  pushMaskHistory(app, 'popout');
  app.view = { ...candidate.fit.view };
  app.popOutMask = buildComposeMask(app, candidate);
  app._maskVersion += 1;
  app.creatorOptions = normalizeTokenCreatorOptions({
    ...app.creatorOptions,
    popOut: true,
    breakoutRoom: candidate.fit.room,
  });
  saveCreatorDefaults(app.creatorOptions);
  const root = getCreatorRoot(app);
  const checkbox = root?.querySelector('input[name="popOut"]');
  if (checkbox) checkbox.checked = true;
  const room = root?.querySelector('input[name="breakoutRoom"]');
  if (room) {
    room.value = String(candidate.fit.room);
    updateValueLabel(room);
  }
  syncFrameControls(app);
  compose.applied = index;
  syncZoomInput(app);
  syncComposeOptions(app);
  syncMaskControls(app);
  renderCreatorPreview(app);
  if (areAiToolsEnabled()) await completeComposeParts(app, candidate);
}

/** Converts a candidate's popped grid cells into a source-image mask for the current cut-out. */
function buildComposeMask(app, candidate) {
  const gridSize = candidate.protrusions.gridSize;
  const cells = expandPopOutMask(candidate.popOutMask, candidate.protrusions.occupied, gridSize);
  const grid = createCanvas(gridSize, gridSize);
  const pixels = new Uint8ClampedArray(gridSize * gridSize * 4);
  for (let index = 0; index < cells.length; index += 1) {
    if (cells[index]) pixels.fill(255, index * 4, index * 4 + 4);
  }
  grid.getContext('2d').putImageData(new ImageData(pixels, gridSize, gridSize), 0, 0);

  const cutout = app.cutout;
  const layout = getTokenFrameLayout({
    imageWidth: cutout.width,
    imageHeight: cutout.height,
    size: gridSize,
    zoom: candidate.view.zoom,
    offsetX: candidate.view.offsetX * gridSize,
    offsetY: candidate.view.offsetY * gridSize,
  });
  const scale = layout.width / cutout.width;
  const mask = createCanvas(cutout.width, cutout.height);
  mask
    .getContext('2d')
    .drawImage(grid, -layout.x / scale, -layout.y / scale, gridSize / scale, gridSize / scale);
  return mask;
}

/** Adds whole parts (found by click-to-select at each long piece's tip) to the pop-out mask. */
async function completeComposeParts(app, candidate) {
  const parts = candidate.pieces
    .map((id) => candidate.protrusions.pieces[id])
    .filter((piece) => piece.elongation >= 2.5);
  if (!parts.length) return;
  const source = app.source;
  try {
    const select = await prepareSamSelector(app);
    if (app.source !== source || app._compose?.candidates[app._compose.applied] !== candidate)
      return;
    setCreatorStatus(app, localize('Creator.ComposeParts', 'Completing popped parts...'));
    const gridSize = candidate.protrusions.gridSize;
    const cutout = app.cutout;
    const layout = getTokenFrameLayout({
      imageWidth: cutout.width,
      imageHeight: cutout.height,
      size: gridSize,
      zoom: candidate.view.zoom,
      offsetX: candidate.view.offsetX * gridSize,
      offsetY: candidate.view.offsetY * gridSize,
    });
    const scale = layout.width / cutout.width;
    const subjectArea = countOpaque(cutout);
    for (const piece of parts) {
      // Step a little back from the very tip so the click lands on the part, not its edge.
      const point = {
        x: (piece.tip.x * 0.8 + piece.centroid.x * 0.2 - layout.x) / scale,
        y: (piece.tip.y * 0.8 + piece.centroid.y * 0.2 - layout.y) / scale,
      };
      const selection = await select(point);
      if (app.source !== source) return;
      if (countOpaque(selection) > subjectArea * COMPOSE_MAX_PART_SHARE) continue;
      const selectionCanvas = createCanvas(selection.width, selection.height);
      selectionCanvas.getContext('2d').putImageData(selection, 0, 0);
      app.popOutMask
        .getContext('2d')
        .drawImage(selectionCanvas, 0, 0, app.popOutMask.width, app.popOutMask.height);
      app._maskVersion += 1;
    }
    renderCreatorPreview(app);
    setCreatorStatus(app, '');
  } catch (error) {
    console.warn(`${MODULE_ID} | Auto compose could not complete parts`, error);
  }
}

function countOpaque(imageOrCanvas) {
  const data =
    imageOrCanvas.data ??
    imageOrCanvas.getContext('2d').getImageData(0, 0, imageOrCanvas.width, imageOrCanvas.height)
      .data;
  let count = 0;
  for (let index = 3; index < data.length; index += 4) if (data[index] >= 128) count += 1;
  return count;
}

function renderComposeOptions(app) {
  const container = getCreatorRoot(app)?.querySelector('.pf2e-tokener-creator-compose-options');
  const compose = app._compose;
  if (!container || !compose) return;
  container.replaceChildren();
  const saved = {
    view: app.view,
    popOutMask: app.popOutMask,
    maskVersion: app._maskVersion,
    options: app.creatorOptions,
  };
  compose.candidates.forEach((candidate, index) => {
    const button = globalThis.document.createElement('button');
    button.type = 'button';
    button.className = 'pf2e-tokener-creator-compose-option';
    button.dataset.creatorAction = 'compose-pick';
    button.dataset.composeIndex = String(index);
    button.dataset.tooltip = describeComposeCandidate(candidate);
    const canvas = createCanvas(COMPOSE_THUMBNAIL_SIZE, COMPOSE_THUMBNAIL_SIZE);
    app.view = { ...candidate.fit.view };
    app.popOutMask = buildComposeMask(app, candidate);
    app._maskVersion += 1;
    app.creatorOptions = {
      ...saved.options,
      popOut: true,
      breakoutRoom: candidate.fit.room,
    };
    drawCreatedToken(canvas.getContext('2d'), app, COMPOSE_THUMBNAIL_SIZE, { preview: true });
    button.append(canvas);
    container.append(button);
  });
  app.view = saved.view;
  app.popOutMask = saved.popOutMask;
  app._maskVersion = saved.maskVersion + 1;
  app.creatorOptions = saved.options;
  container.closest('.pf2e-tokener-creator-compose')?.classList.add('has-options');
}

function describeComposeCandidate(candidate) {
  const framing =
    {
      figure: localize('Creator.ComposeFigure', 'Whole figure'),
      popout: localize('Creator.ComposeBreakOut', 'Breaking out of the frame'),
    }[candidate.framing.kind] ?? localize('Creator.ComposeHead', 'Head focus');
  const popOut = {
    none: localize('Creator.ComposeNoPopOut', 'no pop-out'),
    top: localize('Creator.ComposeTopPopOut', 'head pops out'),
    'top-parts': localize('Creator.ComposePartsPopOut', 'head and parts pop out'),
    breakout: localize('Creator.ComposeAllPopOut', 'everything breaks out'),
  }[candidate.variant];
  return `${framing}, ${popOut}`;
}

/**
 * Top-down: the AI redraws the portrait's image (the whole art, as the model was tested on) as
 * seen from directly above, three times (different seeds), into the Top-down tab's own image. It is a separate token with no frame or ring;
 * saving makes both, and the Token HUD switches between them.
 */
async function runTopDown(app) {
  const regular = getPortraitWorkspace(app).source;
  if (!regular?.canvas) {
    setCreatorStatus(app, localize('Creator.TopDownNoImage', 'Choose an image first.'), true);
    return;
  }
  if (getTopDownStance(app) === 'custom' && !String(app._topDownPose ?? '').trim()) {
    setCreatorStatus(
      app,
      localize('Creator.TopDownPoseMissing', 'Describe the custom pose first.'),
      true,
    );
    return;
  }
  const support = await checkTopDownSupport();
  if (!support.ok) {
    setCreatorStatus(app, describeTopDownSupport(support.reason), true);
    return;
  }
  setCreatorBusy(app, true);
  try {
    // What the creature looks like: the field (filled from the actor's text when it has one), or
    // else a description of the image, which turns odd creatures into the right kind of thing.
    if (app._topDownPicking) setTopDownPicking(app, false);
    const reference = await getTopDownReference(app, regular);
    let appearance = String(app._topDownLooks ?? '').trim();
    if (!appearance) appearance = await describeTopDownImage(app, reference);
    // New seeds on every press, so trying again gives new versions.
    app._topDownRuns = (app._topDownRuns ?? 0) + 1;
    const seeds = TOP_DOWN_SEEDS.map(
      (seed) => seed + (app._topDownRuns - 1) * TOP_DOWN_SEEDS.length,
    );
    const stance = getTopDownStance(app);
    const pose = stance === 'custom' ? String(app._topDownPose ?? '').trim() : '';
    const prompt = getTopDownPrompt(app.tokenDocument, {
      appearance,
      facing: getTopDownFacing(app),
      stance,
      pose,
    });
    const highDetail = getTopDownHighDetail(app);
    const images = await generateTopDown(reference, prompt, {
      seeds,
      size: highDetail ? TOP_DOWN_HIGH_DETAIL_SIZE : TOP_DOWN_SIZE,
      createCanvas,
      onStatus: (status) => setCreatorStatus(app, describeTopDownStatus(status)),
    });
    // A portrait image loaded meanwhile wins.
    if (getPortraitWorkspace(app).source !== regular) return;
    // Each stance keeps its own versions, pick, cut-out and framing.
    app._topDownStances ??= {};
    app._topDownStances[stance] = {
      label: regular.label,
      facing: getTopDownFacing(app),
      pose,
      images,
      applied: -1,
      workspace: createTopDownWorkspace(),
      view: { zoom: 1, offsetX: 0, offsetY: 0 },
    };
    setTopDownStance(app, stance);
    // New images: the stance's animation starts over (its pins sat on the old ones).
    app._topDownStances[stance].animationState = null;
    if (app.editTarget === 'topdown') loadAnimationState(app, null);
    await applyTopDownOption(app, 0);
    void keepTopDown(app);
    setCreatorStatus(
      app,
      localize(
        'Creator.TopDownDone',
        'Top-down token ready. Pick another version below, or another stance; saving makes them all.',
      ),
    );
  } catch (error) {
    console.error(`${MODULE_ID} | Top-down generation failed`, error);
    setCreatorStatus(
      app,
      localize(
        getTopDownHighDetail(app) ? 'Creator.TopDownFailedHighDetail' : 'Creator.TopDownFailed',
        getTopDownHighDetail(app)
          ? 'Top-down failed: {error}. The graphics card may not have enough memory; try again with High detail off.'
          : 'Top-down failed: {error}. The graphics card may not have enough memory.',
      ).replace('{error}', describeError(error)),
      true,
    );
  } finally {
    setCreatorBusy(app, false);
  }
}

/** High detail: the user's pick, else on for Large and bigger creatures. */
function getTopDownHighDetail(app) {
  return (app._topDownHighDetail ??= getDefaultTopDownHighDetail(app.tokenDocument));
}

/** Front or back: the user's pick, else what suits the creature's kind. */
function getTopDownFacing(app) {
  return (app._topDownFacing ??= getDefaultTopDownFacing(app.tokenDocument));
}

/**
 * The portrait cropped to its main creature (RMBG finds it; the crop keeps the background), so
 * scenes and tall banner art reach the model as one large, centred figure. Worked out once per
 * image; the whole image when nothing is found or the removal fails.
 */
async function getTopDownReference(app, source) {
  if (source.topDownReference) return source.topDownReference;
  // A creature picked by hand wins over the automatic crop.
  if (source.topDownPicked && source.topDownBox) {
    const picked = source.topDownMask ? maskPickedImage(source) : source.canvas;
    source.topDownReference = cropCanvas(picked, source.topDownBox, createCanvas);
    return source.topDownReference;
  }
  setCreatorStatus(app, localize('Creator.TopDownFinding', 'Finding the creature in the image...'));
  let reference = source.canvas;
  try {
    const cut = await removeBackgroundWithModel(source.canvas, TOP_DOWN_BACKGROUND_MODEL, {
      tidy: true,
    });
    const { data, width, height } = cut.getContext('2d').getImageData(0, 0, cut.width, cut.height);
    const alpha = new Uint8ClampedArray(width * height);
    for (let pixel = 0; pixel < alpha.length; pixel += 1) alpha[pixel] = data[pixel * 4 + 3];
    // A group keeps every figure; otherwise bystanders and specks are left out.
    const box = findSubjectBox(alpha, width, height, {
      minShare: isTopDownGroup(app.tokenDocument) ? 0.02 : 0.15,
    });
    const scale = source.canvas.width / width;
    source.topDownBox = box && {
      x: Math.round(box.x * scale),
      y: Math.round(box.y * scale),
      width: Math.round(box.width * scale),
      height: Math.round(box.height * scale),
    };
    reference = cropCanvas(source.canvas, source.topDownBox, createCanvas);
  } catch (error) {
    console.warn(`${MODULE_ID} | Could not find the creature; using the whole image`, error);
  }
  source.topDownReference = reference;
  return reference;
}

/** Fills the Looks like field from the image, on request. */
async function describeTopDownCreature(app) {
  const source = getPortraitWorkspace(app).source;
  if (!source?.canvas) {
    setCreatorStatus(app, localize('Creator.NoImage', 'Choose an image first.'), true);
    return;
  }
  const support = await checkTopDownSupport();
  if (!support.ok) {
    setCreatorStatus(app, describeTopDownSupport(support.reason), true);
    return;
  }
  setCreatorBusy(app, true);
  try {
    const reference = await getTopDownReference(app, source);
    if (await describeTopDownImage(app, reference)) setCreatorStatus(app, '');
  } finally {
    setCreatorBusy(app, false);
  }
}

/**
 * Describes the creature in `canvas` into the Looks like field and returns the description, or
 * '' when the describer fails (top-down then works from the name alone).
 */
async function describeTopDownImage(app, canvas) {
  try {
    const looks = await describeCreature(canvas, {
      createCanvas,
      onStatus: (status) => setCreatorStatus(app, describeTopDownStatus(status)),
    });
    app._topDownLooks = looks;
    const input = getCreatorRoot(app)?.querySelector('input[name="topDownLooks"]');
    if (input) input.value = looks;
    return looks;
  } catch (error) {
    console.warn(`${MODULE_ID} | Could not describe the creature`, error);
    setCreatorStatus(
      app,
      localize(
        'Creator.TopDownDescribeFailed',
        'Could not describe the creature from the image: {error}',
      ).replace('{error}', describeError(error)),
      true,
    );
    return '';
  }
}

function describeTopDownStatus({ phase, percent, done, total }) {
  if (phase === 'caption-download')
    return localize(
      'Creator.TopDownCaptionDownload',
      'Downloading the image describer (~1.4 GB): {percent}%',
    ).replace('{percent}', String(percent));
  if (phase === 'caption') return localize('Creator.TopDownCaption', 'Looking at the creature...');
  if (phase === 'download')
    return localize(
      'Creator.TopDownDownload',
      'Downloading the top-down model (first time only, ~5.7 GB): {percent}%',
    ).replace('{percent}', String(percent));
  if (phase === 'stream')
    return localize(
      'Creator.TopDownStream',
      'Downloading the top-down model (~5.7 GB). This browser has no room to keep it, so it downloads each session...',
    );
  if (phase === 'loading')
    return localize('Creator.TopDownLoading', 'Loading the top-down model...');
  return localize('Creator.TopDownGenerating', 'Drawing top-down versions: {done} of {total}...')
    .replace('{done}', String(done))
    .replace('{total}', String(total));
}

/** Shows version `index` of the current stance in the Top-down tab. */
async function applyTopDownOption(app, index) {
  const topDown = app._topDownStances?.[getTopDownStance(app)];
  if (!topDown?.images[index]) return;
  const workspace = topDown.workspace;
  workspace.source = {
    canvas: topDown.images[index],
    path: null,
    file: null,
    label: topDown.label,
  };
  workspace.cleanup = { keep: null, remove: null };
  app.topDownView = topDown.view = { zoom: 1, offsetX: 0, offsetY: 0 };
  if (app.editTarget === 'topdown') app._maskHistory = { undo: [], redo: [] };
  topDown.applied = index;
  syncTopDownOptions(app);
  await updateCutout(app, workspace);
  if (workspace.source?.canvas !== topDown.images[index]) return;
  syncTopDownStances(app);
  if (app.workspaces.topDown !== workspace) return;
  fitTopDownView(app);
  topDown.view = app.topDownView;
  syncZoomInput(app);
  renderCreatorPreview(app);
}

/** Frames the top-down cut-out so the creature fills the token square like every other one. */
function fitTopDownView(app) {
  const cutout = app.workspaces.topDown.cutout;
  if (!cutout) return;
  const { data, width, height } = cutout
    .getContext('2d')
    .getImageData(0, 0, cutout.width, cutout.height);
  const alpha = new Uint8ClampedArray(width * height);
  for (let pixel = 0; pixel < alpha.length; pixel += 1) alpha[pixel] = data[pixel * 4 + 3];
  const box = findSubjectBox(alpha, width, height, { threshold: 32, minShare: 0, margin: 0 });
  if (!box) return;
  const view = fitViewToBox({ imageWidth: width, imageHeight: height, box });
  app.topDownView = { ...view, zoom: clamp(view.zoom, ZOOM_MIN, ZOOM_MAX) };
}

/** The portrait's own workspace, or the token's while the portrait shares its image. */
function getPortraitWorkspace(app) {
  return app.workspaces.portrait ?? app.workspaces.token;
}

/** The key this creator's top-down versions are kept under (null when they cannot be kept). */
function getTopDownKey(app) {
  const owner = app.tokenDocument?.actor?.uuid ?? app.tokenDocument?.uuid ?? null;
  return getTopDownStoreKey({ ownerUuid: owner, source: getPortraitWorkspace(app)?.source });
}

/** Keeps the made stances for next time; `images: false` writes only the picks and framing. */
async function keepTopDown(app, { images = true } = {}) {
  const key = getTopDownKey(app);
  if (!key || !app._topDownStances) return;
  const current = app._topDownStances[getTopDownStance(app)];
  if (current && current.workspace === app.workspaces.topDown) current.view = app.topDownView;
  storeTopDownAnimation(app);
  try {
    await saveTopDownStances(key, app._topDownStances, { images });
  } catch (error) {
    console.warn(`${MODULE_ID} | Could not keep the top-down tokens for next time`, error);
  }
}

/**
 * Brings back the top-down versions made earlier from this portrait image: every stance with
 * its versions, pick and framing. Their cut-outs are made again.
 */
async function restoreTopDown(app) {
  const key = getTopDownKey(app);
  if (!key || app._topDownStances) return;
  const stored = await loadTopDownStances(key, createCanvas).catch(() => null);
  if (!stored || app._topDownStances || getTopDownKey(app) !== key) return;
  const stances = {};
  for (const [stance, entry] of Object.entries(stored)) {
    if (!TOP_DOWN_STANCES.includes(stance) || !entry.images[entry.applied]) continue;
    const workspace = createTopDownWorkspace();
    workspace.source = {
      canvas: entry.images[entry.applied],
      path: null,
      file: null,
      label: entry.label,
    };
    if (stance === 'custom' && entry.pose) app._topDownPose ??= entry.pose;
    stances[stance] = {
      label: entry.label,
      facing: entry.facing ?? undefined,
      pose: entry.pose ?? '',
      animationState: entry.animation
        ? {
            animation: normalizeAnimation(entry.animation),
            effectRegions: entry.regions ?? {},
            selectedPinIds: [],
            selectedEffectId: null,
            regionTarget: 'effect',
          }
        : null,
      images: entry.images,
      applied: entry.applied,
      workspace,
      view: entry.view ?? { zoom: 1, offsetX: 0, offsetY: 0 },
    };
  }
  if (!Object.keys(stances).length) return;
  app._topDownStances = stances;
  setCreatorStatus(
    app,
    localize('Creator.TopDownRestoring', 'Bringing back the top-down tokens made before...'),
  );
  for (const entry of Object.values(stances)) await updateCutout(app, entry.workspace);
  if (app._topDownStances !== stances) return;
  // Switching stance puts the animation being edited away; the restored ones must win.
  const restored = Object.fromEntries(
    Object.entries(stances).map(([stance, entry]) => [stance, entry.animationState]),
  );
  setTopDownStance(
    app,
    stances[getTopDownStance(app)] ? getTopDownStance(app) : Object.keys(stances)[0],
  );
  for (const [stance, state] of Object.entries(restored)) stances[stance].animationState = state;
  if (app.editTarget === 'topdown') loadAnimationState(app, getTopDownEntry(app)?.animationState);
  setCreatorStatus(
    app,
    localize(
      'Creator.TopDownRestored',
      'Top-down tokens made before are back on the Top-down tab.',
    ),
  );
}

/**
 * Pick the creature: the preview shows the portrait image, and a selection is made on it with
 * Segment Anything clicks, the wand and the brush; only the selection goes to the model.
 */
function setTopDownPicking(app, picking) {
  const source = getPortraitWorkspace(app)?.source;
  if (picking && !source?.canvas) {
    setCreatorStatus(app, localize('Creator.TopDownNoImage', 'Choose an image first.'), true);
    return;
  }
  app._topDownPicking = Boolean(picking && source?.canvas);
  if (app._topDownPicking && app.maskTool) setMaskTool(app, null);
  syncTopDownPickTools(app);
  if (app._topDownPicking) {
    setCreatorStatus(
      app,
      localize(
        'Creator.TopDownPickHint',
        'Click the creature in the picture. Shift adds, right-click or Alt removes; the wand and brush work the same way.',
      ),
    );
    // Show the automatic crop until a creature is picked.
    if (!source.topDownBox)
      void getTopDownReference(app, source).then(() => renderCreatorPreview(app));
  }
  renderCreatorPreview(app);
}

/** The pick tool in use: Segment Anything clicks, the wand or the brush. */
function setTopDownPickTool(app, tool) {
  if (!PICK_TOOLS.includes(tool)) return;
  app._topDownPickTool = tool;
  if (!app._topDownPicking) setTopDownPicking(app, true);
  else syncTopDownPickTools(app);
  renderCreatorPreview(app);
}

function syncTopDownPickTools(app) {
  const root = getCreatorRoot(app);
  root
    ?.querySelector('[data-creator-action="top-down-pick-creature"]')
    ?.classList.toggle('is-active', Boolean(app._topDownPicking));
  const tool = app._topDownPickTool ?? 'click';
  root?.querySelectorAll('[data-creator-action="top-down-pick-tool"]').forEach((button) => {
    const active = Boolean(app._topDownPicking) && button.dataset.pickTool === tool;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

/** Back to the automatic crop. */
function resetTopDownPick(app) {
  const source = getPortraitWorkspace(app)?.source;
  if (!source?.canvas) {
    setCreatorStatus(app, localize('Creator.TopDownNoImage', 'Choose an image first.'), true);
    return;
  }
  source.topDownPicked = false;
  source.topDownBox = null;
  source.topDownMask = null;
  source.topDownReference = null;
  setCreatorStatus(
    app,
    localize('Creator.TopDownPickAuto', 'The creature is found automatically again.'),
  );
  if (app._topDownPicking)
    void getTopDownReference(app, source).then(() => renderCreatorPreview(app));
  renderCreatorPreview(app);
}

/**
 * The picture with everything outside the selection cleared (the model sees it as white), its
 * edge softened a little so the creature does not look cut out with scissors.
 */
function maskPickedImage(source) {
  const canvas = copyCanvas(source.canvas);
  const context = canvas.getContext('2d');
  context.save();
  context.globalCompositeOperation = 'destination-in';
  context.filter = 'blur(1.5px)';
  context.drawImage(source.topDownMask, 0, 0);
  context.restore();
  return canvas;
}

/** Where the portrait sits in the picker preview: fitted whole inside the square. */
function getTopDownPickerLayout(canvas, size) {
  const scale = Math.min(size / canvas.width, size / canvas.height);
  const width = canvas.width * scale;
  const height = canvas.height * scale;
  return { x: (size - width) / 2, y: (size - height) / 2, width, height, scale };
}

/** A point in the picker preview as a pixel of the portrait image, or null outside it. */
function getTopDownPickPoint(source, point) {
  const layout = getTopDownPickerLayout(source.canvas, PREVIEW_SIZE);
  const x = (point.x - layout.x) / layout.scale;
  const y = (point.y - layout.y) / layout.scale;
  if (x < 0 || y < 0 || x >= source.canvas.width || y >= source.canvas.height) return null;
  return { x, y, scale: layout.scale };
}

function drawTopDownPicker(context, app, size) {
  context.clearRect(0, 0, size, size);
  const source = getPortraitWorkspace(app)?.source;
  if (!source?.canvas) return;
  const layout = getTopDownPickerLayout(source.canvas, size);
  context.drawImage(source.canvas, layout.x, layout.y, layout.width, layout.height);
  const box = source.topDownBox;
  if (box) {
    const x = layout.x + box.x * layout.scale;
    const y = layout.y + box.y * layout.scale;
    const width = box.width * layout.scale;
    const height = box.height * layout.scale;
    context.save();
    if (source.topDownMask) {
      // The selection filled and outlined, everything else dimmed; the box it is cropped to faint.
      context.drawImage(getPickShade(source), layout.x, layout.y, layout.width, layout.height);
      context.globalAlpha = 0.45;
    } else {
      context.fillStyle = PICK_SHADE;
      context.beginPath();
      context.rect(layout.x, layout.y, layout.width, layout.height);
      context.rect(x, y, width, height);
      context.fill('evenodd');
    }
    context.setLineDash([6, 4]);
    context.lineWidth = 2;
    context.strokeStyle = '#d6b56d';
    context.strokeRect(x, y, width, height);
    context.restore();
  }
  const pointer = app._pointer;
  if (app._topDownPickTool === 'brush' && pointer) {
    context.save();
    context.beginPath();
    context.arc(pointer.x, pointer.y, app.brushSize / 2, 0, Math.PI * 2);
    context.lineWidth = 3;
    context.strokeStyle = 'rgba(0, 0, 0, 0.7)';
    context.stroke();
    context.lineWidth = 1.5;
    context.strokeStyle = app._pickErasing ? BRUSH_COLORS.erase : BRUSH_COLORS.paint;
    if (app._pickErasing) context.setLineDash([4, 3]);
    context.stroke();
    context.restore();
  }
}

/**
 * Laid over the picture: dimmed outside the selection, filled and outlined inside it so its shape
 * shows even on dark art. Made again only when the selection changes.
 */
function getPickShade(source) {
  const mask = source.topDownMask;
  if (source._pickShade?.mask === mask && source._pickShade.version === source.topDownMaskVersion)
    return source._pickShade.canvas;
  const { width, height } = mask;
  const canvas = source._pickShade?.canvas ?? createCanvas(width, height);
  const layer = source._pickShade?.layer ?? createCanvas(width, height);
  const layerContext = layer.getContext('2d');
  const context = canvas.getContext('2d');
  context.save();
  context.globalCompositeOperation = 'copy';
  context.fillStyle = PICK_SHADE;
  context.fillRect(0, 0, width, height);
  context.globalCompositeOperation = 'destination-out';
  context.drawImage(mask, 0, 0);
  context.restore();
  // The fill: the selection's shape in the tint.
  const paintShape = (colour) => {
    layerContext.save();
    layerContext.globalCompositeOperation = 'source-in';
    layerContext.fillStyle = colour;
    layerContext.fillRect(0, 0, width, height);
    layerContext.restore();
  };
  layerContext.clearRect(0, 0, width, height);
  layerContext.drawImage(mask, 0, 0);
  paintShape(PICK_TINT);
  context.drawImage(layer, 0, 0);
  // The outline: the selection grown a little all round, less the selection itself.
  const edge = Math.max(2, Math.round(Math.max(width, height) / 250));
  layerContext.clearRect(0, 0, width, height);
  for (const [dx, dy] of [
    [-edge, 0],
    [edge, 0],
    [0, -edge],
    [0, edge],
    [-edge, -edge],
    [edge, edge],
    [-edge, edge],
    [edge, -edge],
  ])
    layerContext.drawImage(mask, dx, dy);
  paintShape(PICK_OUTLINE);
  layerContext.save();
  layerContext.globalCompositeOperation = 'destination-out';
  layerContext.drawImage(mask, 0, 0);
  layerContext.restore();
  context.drawImage(layer, 0, 0);
  source._pickShade = { mask, version: source.topDownMaskVersion, canvas, layer };
  return canvas;
}

/**
 * The selection: white where the creature is, the size of the picture. Removing from the
 * automatic crop starts from its box, so taking out a part (a rock) keeps the rest of it; adding
 * starts from nothing, or the wand and brush would only ever grow that rectangle.
 */
function getPickMask(source, mode) {
  if (source.topDownMask) return source.topDownMask;
  const mask = createCanvas(source.canvas.width, source.canvas.height);
  const box = source.topDownBox;
  if (box && mode === 'remove') {
    const context = mask.getContext('2d');
    context.fillStyle = '#ffffff';
    context.fillRect(box.x, box.y, box.width, box.height);
  }
  source.topDownMask = mask;
  source.topDownMaskVersion = 0;
  return mask;
}

/** Adds `region` (a canvas, white where it covers) to the selection, removes it, or starts over. */
function applyPickRegion(app, source, region, mode) {
  const mask = getPickMask(source, mode);
  const context = mask.getContext('2d');
  context.save();
  if (mode === 'replace') context.clearRect(0, 0, mask.width, mask.height);
  context.globalCompositeOperation = mode === 'remove' ? 'destination-out' : 'source-over';
  context.drawImage(region, 0, 0);
  context.restore();
  updatePickBox(app, source);
}

/** The box around the selection; a selection removed entirely goes back to the automatic crop. */
function updatePickBox(app, source) {
  const mask = source.topDownMask;
  if (!mask) return;
  source.topDownMaskVersion = (source.topDownMaskVersion ?? 0) + 1;
  const { data, width, height } = mask.getContext('2d').getImageData(0, 0, mask.width, mask.height);
  const alpha = new Uint8ClampedArray(width * height);
  for (let pixel = 0; pixel < alpha.length; pixel += 1) alpha[pixel] = data[pixel * 4 + 3];
  const box = findSubjectBox(alpha, width, height, { minShare: 0, margin: 0.06 });
  source.topDownReference = null;
  if (!box) {
    resetTopDownPick(app);
    return;
  }
  source.topDownBox = box;
  source.topDownPicked = true;
  setCreatorStatus(
    app,
    localize(
      'Creator.TopDownPicked',
      'Creature picked: only the selection goes to the generator. Right-click or Alt removes, Auto goes back.',
    ),
  );
}

/** A region of the picture as a canvas, white where `covers(pixel)` holds. */
function regionToCanvas(width, height, covers) {
  const pixels = new Uint8ClampedArray(width * height * 4);
  let count = 0;
  for (let pixel = 0; pixel < width * height; pixel += 1) {
    if (!covers(pixel)) continue;
    pixels.fill(255, pixel * 4, pixel * 4 + 4);
    count += 1;
  }
  if (!count) return null;
  const canvas = createCanvas(width, height);
  canvas.getContext('2d').putImageData(new ImageData(pixels, width, height), 0, 0);
  return canvas;
}

/** A press in the picker with the current tool; returns the brush drag to continue, if any. */
function startTopDownPick(app, point, event) {
  const source = getPortraitWorkspace(app)?.source;
  if (!source?.canvas || app.busy) return null;
  const tool = app._topDownPickTool ?? 'click';
  const mode = getPickMode({
    tool,
    button: event.button,
    altKey: event.altKey,
    shiftKey: event.shiftKey,
  });
  if (tool === 'brush') {
    app._pickErasing = mode === 'remove';
    paintTopDownPick(app, point, point, mode);
    return { mode, pick: true, last: point };
  }
  const imagePoint = getTopDownPickPoint(source, point);
  if (!imagePoint) return null;
  // Click takes the whole creature (or, removing, the part clicked); the wand only ever a part.
  void pickTopDownCreature(app, source, imagePoint, mode, {
    whole: tool === 'click' && mode !== 'remove',
  });
  return null;
}

/** The brush: paints the selection on (or, with `mode` 'remove', off) along a stroke. */
function paintTopDownPick(app, from, to, mode) {
  const source = getPortraitWorkspace(app)?.source;
  if (!source?.canvas) return;
  const layout = getTopDownPickerLayout(source.canvas, PREVIEW_SIZE);
  const toImage = (point) => ({
    x: (point.x - layout.x) / layout.scale,
    y: (point.y - layout.y) / layout.scale,
  });
  const start = toImage(from);
  const end = toImage(to);
  const width = app.brushSize / layout.scale;
  const context = getPickMask(source, mode).getContext('2d');
  context.save();
  context.globalCompositeOperation = mode === 'remove' ? 'destination-out' : 'source-over';
  context.strokeStyle = '#ffffff';
  context.fillStyle = '#ffffff';
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.lineWidth = width;
  context.beginPath();
  context.moveTo(start.x, start.y);
  context.lineTo(end.x, end.y);
  context.stroke();
  context.beginPath();
  context.arc(end.x, end.y, width / 2, 0, Math.PI * 2);
  context.fill();
  context.restore();
  // The box follows when the stroke ends; reading the whole mask back on every move is too slow.
  source.topDownMaskVersion = (source.topDownMaskVersion ?? 0) + 1;
  renderCreatorPreview(app);
}

/**
 * A Segment Anything click: the whole thing clicked (`whole`) or just the part under the click (a
 * wing, the rock). Painted art defeats a colour fill, so the wand works this way too.
 */
async function pickTopDownCreature(app, source, imagePoint, mode, { whole = true } = {}) {
  setCreatorBusy(app, true);
  try {
    setCreatorStatus(app, localize('Creator.TopDownPicking', 'Outlining the creature...'));
    source.topDownSelect ??= createSamSelector(source.canvas, {
      onStatus: ({ phase, percent }) =>
        phase === 'download' &&
        setCreatorStatus(app, formatDownloadStatus('SelectDownloading', percent)),
    });
    const select = await source.topDownSelect;
    const mask = await select(imagePoint, { whole });
    const region = regionToCanvas(mask.width, mask.height, (pixel) => mask.data[pixel * 4 + 3] > 0);
    if (!region) {
      setCreatorStatus(
        app,
        localize(
          'Creator.TopDownPickNothing',
          'Nothing found there; try clicking the middle of the creature.',
        ),
        true,
      );
      return;
    }
    applyPickRegion(app, source, region, mode);
  } catch (error) {
    source.topDownSelect = null;
    console.warn(`${MODULE_ID} | Could not outline the creature`, error);
    setCreatorStatus(app, describeError(error), true);
  } finally {
    setCreatorBusy(app, false);
    renderCreatorPreview(app);
  }
}

/** Paints (or, with `mode` 'erase', clears) the area the next repaint redraws. */
function paintRepaintMask(app, from, to, mode) {
  const workspace = app.workspaces.topDown;
  const source = workspace?.source?.canvas;
  if (!source) return;
  workspace.repaintMask ??= createCanvas(source.width, source.height);
  const start = getEditImagePoint(app, from);
  const end = getEditImagePoint(app, to);
  const width = app.brushSize * end.scale;
  const context = workspace.repaintMask.getContext('2d');
  context.save();
  context.globalCompositeOperation = mode === 'erase' ? 'destination-out' : 'source-over';
  context.strokeStyle = '#ffffff';
  context.fillStyle = '#ffffff';
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.lineWidth = width;
  context.beginPath();
  context.moveTo(start.x, start.y);
  context.lineTo(end.x, end.y);
  context.stroke();
  context.beginPath();
  context.arc(end.x, end.y, width / 2, 0, Math.PI * 2);
  context.fill();
  context.restore();
  renderCreatorPreview(app);
}

/** The painted area, tinted over the top-down token. */
function drawRepaintOverlay(context, app, size) {
  const mask = app.workspaces.topDown?.repaintMask;
  if (!mask || !app.cutout) return;
  const tint = createCanvas(mask.width, mask.height);
  const tintContext = tint.getContext('2d');
  tintContext.fillStyle = REPAINT_COLOR;
  tintContext.fillRect(0, 0, mask.width, mask.height);
  tintContext.globalCompositeOperation = 'destination-in';
  tintContext.drawImage(mask, 0, 0);
  const layout = getPreviewLayout(app, size);
  context.save();
  context.globalAlpha = 0.5;
  context.drawImage(tint, layout.x, layout.y, layout.width, layout.height);
  context.restore();
}

function hasPaint(canvas) {
  if (!canvas) return false;
  const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
  for (let index = 3; index < data.length; index += 4) if (data[index] > 32) return true;
  return false;
}

/**
 * Repaint: the model redraws only the area painted with the Repaint brush, following the
 * Change text, into three new versions next to the one they came from.
 */
async function runTopDownRepaint(app) {
  const stance = getTopDownStance(app);
  const entry = app._topDownStances?.[stance];
  const workspace = app.workspaces.topDown;
  const image = entry?.images?.[entry.applied];
  const fail = (key, text) => setCreatorStatus(app, localize(key, text), true);
  if (!image || entry.workspace !== workspace)
    return fail('Creator.TopDownRepaintNoToken', 'Generate a top-down token first.');
  const change = String(app._topDownChange ?? '').trim();
  if (!change) return fail('Creator.TopDownRepaintNoChange', 'Write what to change first.');
  if (!hasPaint(workspace.repaintMask))
    return fail(
      'Creator.TopDownRepaintNoPaint',
      'Paint the area to change with the Repaint brush first.',
    );
  const support = await checkTopDownSupport();
  if (!support.ok) {
    setCreatorStatus(app, describeTopDownSupport(support.reason), true);
    return;
  }
  setCreatorBusy(app, true);
  try {
    app._topDownRuns = (app._topDownRuns ?? 0) + 1;
    const seeds = TOP_DOWN_SEEDS.map(
      (seed) => seed + (app._topDownRuns - 1) * TOP_DOWN_SEEDS.length,
    );
    const results = await repaintTopDown(image, workspace.repaintMask, buildRepaintPrompt(change), {
      seeds,
      createCanvas,
      onStatus: (status) => setCreatorStatus(app, describeTopDownStatus(status)),
    });
    if (app._topDownStances?.[stance] !== entry) return;
    // The version it came from stays first, so a repaint can always be undone by picking it.
    entry.images = [image, ...results];
    entry.applied = 0;
    workspace.repaintMask = null;
    renderTopDownOptions(app);
    await applyTopDownOption(app, 1);
    void keepTopDown(app);
    setCreatorStatus(
      app,
      localize(
        'Creator.TopDownRepainted',
        'Repainted. Pick a version below; the first is the one before the change.',
      ),
    );
  } catch (error) {
    console.error(`${MODULE_ID} | Top-down repaint failed`, error);
    setCreatorStatus(
      app,
      localize('Creator.TopDownRepaintFailed', 'Repaint failed: {error}').replace(
        '{error}',
        describeError(error),
      ),
      true,
    );
  } finally {
    setCreatorBusy(app, false);
  }
}

/** A Top-down tab image: always cut out with RMBG-1.4, whatever the token's background mode. */
function createTopDownWorkspace() {
  return { ...createWorkspace(), topDown: true };
}

/** The current stance's look, if it has been made. */
function getTopDownEntry(app) {
  return app._topDownStances?.[getTopDownStance(app)] ?? null;
}

const ANIMATION_STATE_KEYS = Object.freeze([
  'animation',
  'effectRegions',
  'selectedPinIds',
  'selectedEffectId',
  'regionTarget',
]);

/** The animation being edited, taken off the creator. */
function takeAnimationState(app) {
  return Object.fromEntries(ANIMATION_STATE_KEYS.map((key) => [key, app[key]]));
}

/** Puts an animation (or, without one, an empty one of the same length) in front for editing. */
function loadAnimationState(app, state) {
  const fresh = {
    animation: resetAnimationForNewSource(app.animation),
    effectRegions: {},
    selectedPinIds: [],
    selectedEffectId: null,
    regionTarget: 'effect',
  };
  for (const key of ANIMATION_STATE_KEYS) app[key] = state ? state[key] : fresh[key];
  app._regionVersion += 1;
  app._previewBend = null;
  clearEffectCaches();
  syncAnimationControls(app);
}

/** Keeps the animation being edited with the current stance's look. */
function storeTopDownAnimation(app) {
  if (app.editTarget !== 'topdown') return;
  const entry = getTopDownEntry(app);
  if (entry) entry.animationState = takeAnimationState(app);
}

/** The top-down preview: the stance's token, moving when it has an animation, frameless. */
function drawTopDownPreview(context, app, size) {
  if (!shouldAnimatePreview(app)) {
    drawTopDownToken(context, app, size);
    return;
  }
  const regions = app.effectRegions ?? EMPTY_REGIONS;
  const view = app.topDownView;
  const key = {
    animation: app.animation,
    t: app.animationTime,
    zoom: view.zoom,
    offsetX: view.offsetX,
    offsetY: view.offsetY,
    cutout: app.cutout,
    regions,
    size,
  };
  const cached = app._previewBend;
  const reuse =
    cached && Object.keys(key).every((name) => cached.key[name] === key[name]) ? cached.bent : null;
  const bent = renderAnimationFrame({
    context,
    size,
    t: app.animationTime,
    art: { cutout: app.cutout, regions },
    view,
    animation: app.animation,
    createCanvas,
    // Frameless, so nothing else clears the canvas: without this, panning smears every frame.
    drawFrame: (frameContext, frameBent) => {
      if (!frameBent) return drawTopDownToken(frameContext, app, size);
      frameContext.clearRect(0, 0, size, size);
      frameContext.drawImage(frameBent.art, 0, 0, size, size);
    },
    bent: reuse,
    clips: requestClips(app, app.animation.effects),
  });
  app._previewBend = { key, bent };
}

/** A top-down look's animation as an alpha WebM, frameless, or null when it does not move. */
async function encodeTopDownAnimation(app, look, size) {
  const state = look.animationState;
  if (
    !state ||
    getAnimatedSavePlan({
      animation: state.animation,
      canEncode: app.animationSupported,
      regions: state.effectRegions,
    }) !== 'animated'
  )
    return null;
  const animation = structuredClone(state.animation);
  const cutout = copyCanvas(look.workspace.cutout);
  const view = { ...look.view };
  const regions = Object.fromEntries(
    Object.entries(state.effectRegions ?? {}).map(([key, canvas]) => [key, copyCanvas(canvas)]),
  );
  const clips = await loadAllClips(animation.effects);
  const frameSize = getAnimatedOutputSize(size);
  const canvas = createCanvas(frameSize, frameSize);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const still = { cutout, view };
  const times = getFrameTimes(animation);
  const frames = [];
  for (const [index, t] of times.entries()) {
    setCreatorStatus(app, getEncodingStatus(index, times.length));
    context.clearRect(0, 0, frameSize, frameSize);
    renderAnimationFrame({
      context,
      size: frameSize,
      t,
      art: { cutout, regions },
      view,
      animation,
      createCanvas,
      drawFrame: (frameContext, bent) =>
        bent
          ? frameContext.drawImage(bent.art, 0, 0, frameSize, frameSize)
          : drawTopDownToken(frameContext, app, frameSize, {
              workspace: { cutout },
              view: still.view,
            }),
      clips,
    });
    frames.push(context.getImageData(0, 0, frameSize, frameSize));
    if ((index + 1) % ANIMATION_FRAMES_PER_YIELD === 0) await yieldToBrowser();
  }
  await yieldToBrowser();
  return encodeAlphaWebm({
    frames,
    width: frameSize,
    height: frameSize,
    fps: animation.fps,
    durationMs: animation.duration * 1000,
    bitrate: frameSize * frameSize * 8,
  });
}

/** The stance being made: the user's pick, As in the picture at first. */
function getTopDownStance(app) {
  return (app._topDownStance ??= 'asis');
}

/**
 * Shows stance `stance` in the Top-down tab: its versions, pick and framing, or an empty image
 * until it is generated. The stance being left keeps its framing.
 */
function setTopDownStance(app, stance) {
  const leaving = app._topDownStances?.[getTopDownStance(app)];
  if (leaving && leaving.workspace === app.workspaces.topDown) leaving.view = app.topDownView;
  if (app.editTarget === 'topdown') {
    stopAnimationPlayback(app);
    storeTopDownAnimation(app);
  }
  app._topDownStance = stance;
  if (app.editTarget === 'topdown') loadAnimationState(app, getTopDownEntry(app)?.animationState);
  const look = app._topDownStances?.[stance];
  app.workspaces.topDown = look?.workspace ?? createTopDownWorkspace();
  app.topDownView = look?.view ?? { zoom: 1, offsetX: 0, offsetY: 0 };
  if (app.editTarget === 'topdown') app._maskHistory = { undo: [], redo: [] };
  renderTopDownOptions(app);
  syncTopDownOptions(app);
  syncTopDownStances(app);
  syncZoomInput(app);
  renderCreatorPreview(app);
}

/** The stance radios: the picked one checked, the ones already made marked. */
function syncTopDownStances(app) {
  getCreatorRoot(app)
    ?.querySelector('.pf2e-tokener-creator-topdown')
    ?.setAttribute('data-stance', getTopDownStance(app));
  getCreatorRoot(app)
    ?.querySelectorAll('input[name="topDownStance"]')
    .forEach((input) => {
      input.checked = input.value === getTopDownStance(app);
      input
        .closest('label')
        ?.classList.toggle(
          'is-made',
          Boolean(app._topDownStances?.[input.value]?.workspace?.cutout),
        );
    });
}

/** Forgets every top-down stance (a new portrait image makes them stale). */
function clearTopDown(app) {
  if (!app._topDownStances && !app.workspaces.topDown?.source) return;
  app._topDownStances = null;
  app.workspaces.topDown = createTopDownWorkspace();
  app.topDownView = { zoom: 1, offsetX: 0, offsetY: 0 };
  if (app.editTarget === 'topdown') loadAnimationState(app, null);
  renderTopDownOptions(app);
  syncTopDownStances(app);
  if (app.editTarget === 'topdown') renderCreatorPreview(app);
}

/** The made top-down stances, each with its look id (As in the picture is the 'topDown' look). */
function getTopDownLooks(app) {
  const current = app._topDownStances?.[getTopDownStance(app)];
  if (current && current.workspace === app.workspaces.topDown) current.view = app.topDownView;
  return TOP_DOWN_STANCES.filter((stance) => app._topDownStances?.[stance]?.workspace?.cutout).map(
    (stance) => ({
      stance,
      look: stance === 'asis' ? 'topDown' : stance,
      ...app._topDownStances[stance],
    }),
  );
}

/** A top-down token: a stance's cut-out at its framing, with no frame or ring. */
function drawTopDownToken(
  context,
  app,
  size,
  { workspace = app.workspaces.topDown, view = app.topDownView } = {},
) {
  context.clearRect(0, 0, size, size);
  const cutout = workspace?.cutout;
  if (!cutout) return;
  const layout = getTokenFrameLayout({
    imageWidth: cutout.width,
    imageHeight: cutout.height,
    size,
    zoom: view.zoom,
    offsetX: view.offsetX * size,
    offsetY: view.offsetY * size,
  });
  context.drawImage(cutout, layout.x, layout.y, layout.width, layout.height);
}

function renderTopDownOptions(app) {
  const container = getCreatorRoot(app)?.querySelector('.pf2e-tokener-creator-topdown-options');
  if (!container) return;
  container.replaceChildren();
  const topDown = app._topDownStances?.[getTopDownStance(app)];
  container
    .closest('.pf2e-tokener-creator-topdown')
    ?.classList.toggle('has-options', Boolean(topDown));
  if (!topDown) return;
  topDown.images.forEach((image, index) => {
    const button = globalThis.document.createElement('button');
    button.type = 'button';
    button.className = 'pf2e-tokener-creator-topdown-option';
    button.dataset.creatorAction = 'top-down-pick';
    button.dataset.topDownIndex = String(index);
    button.dataset.tooltip = localize('Creator.TopDownVersion', 'Version {number}').replace(
      '{number}',
      String(index + 1),
    );
    const size = COMPOSE_THUMBNAIL_SIZE;
    const canvas = createCanvas(size, size);
    const scale = Math.min(size / image.width, size / image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    canvas
      .getContext('2d')
      .drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
    button.append(canvas);
    container.append(button);
  });
}

function syncTopDownOptions(app) {
  const applied = app._topDownStances?.[getTopDownStance(app)]?.applied ?? -1;
  getCreatorRoot(app)
    ?.querySelectorAll('.pf2e-tokener-creator-topdown-option')
    .forEach((button) =>
      button.classList.toggle('is-active', Number(button.dataset.topDownIndex) === applied),
    );
}

function syncComposeOptions(app) {
  const applied = app._compose?.applied ?? -1;
  getCreatorRoot(app)
    ?.querySelectorAll('.pf2e-tokener-creator-compose-option')
    .forEach((button) =>
      button.classList.toggle('is-active', Number(button.dataset.composeIndex) === applied),
    );
}

export async function createToken(app, action) {
  // Saving works on the token's own animation: from the Top-down tab it is put back first (the
  // stance's animation is kept with its look and saved from there).
  const savedTarget = app.editTarget;
  if (savedTarget === 'topdown') {
    storeTopDownAnimation(app);
    loadAnimationState(app, app._tokenAnimationState);
    app.editTarget = 'token';
  }
  try {
    return await createTokenFromTarget(app, action, savedTarget);
  } finally {
    if (savedTarget === 'topdown') {
      app._tokenAnimationState = takeAnimationState(app);
      app.editTarget = 'topdown';
      loadAnimationState(app, getTopDownEntry(app)?.animationState);
    }
  }
}

/** The cut-out creature alone, no frame or ring, fitted in a `size` square. */
function drawStillCreature(cutout, size) {
  const scale = Math.min(1, size / Math.max(cutout.width, cutout.height));
  const canvas = createCanvas(Math.round(cutout.width * scale), Math.round(cutout.height * scale));
  canvas.getContext('2d').drawImage(cutout, 0, 0, canvas.width, canvas.height);
  return canvas;
}

async function createTokenFromTarget(app, action, savedTarget) {
  const tokenWorkspace = app.workspaces.token;
  const portraitWorkspace = app.workspaces.portrait ?? tokenWorkspace;
  if (!tokenWorkspace.cutout) {
    setCreatorStatus(app, localize('Creator.NoImage', 'Choose an image first.'), true);
    return;
  }

  // The saved loop is rendered from a snapshot, so the preview must not keep moving the pose.
  stopAnimationPlayback(app);
  // The project is frozen now, with playback stopped, so edits made while files upload never
  // mix into it.
  let projectState = null;
  try {
    projectState = snapshotProjectState(app);
  } catch (error) {
    console.warn(`${MODULE_ID} | Failed to snapshot the Token Creator project`, error);
  }
  setCreatorBusy(app, true);
  setCreatorStatus(app, localize('Creator.Saving', 'Saving token...'));
  try {
    const folder = getCreatedTokenFolder({
      worldId: globalThis.game?.world?.id,
      configured: readSetting(CREATED_TOKEN_FOLDER_SETTING_KEY),
    });
    await ensureDataFolder(folder);

    if (app.creatorOptions.frameStyle === 'ring') app.ringAssets ??= await loadWorldRingAssets();
    await ensureFrameAssets(app);
    const now = new Date();
    const label = tokenWorkspace.source.label;
    const size = app.creatorOptions.outputSize;
    const sourceVideo = tokenWorkspace.source?.video?.src ? tokenWorkspace.source.video : null;
    const animated =
      getAnimatedSavePlan({
        animation: app.animation,
        canEncode: app.animationSupported,
        regions: app.effectRegions,
      }) === 'animated' || Boolean(sourceVideo && app.animationSupported);
    let tokenSrc;
    let stillSrc;
    if (animated) {
      tokenSrc = await uploadBlob(
        await encodeTokenAnimation(app, getAnimatedOutputSize(size)),
        folder,
        buildCreatedTokenFileName(label, { now, extension: 'webm' }),
      );
      // Places that only show images (PF2e chat cards) get the creature itself, frameless,
      // instead of the portrait.
      stillSrc = await uploadCanvas(
        drawStillCreature(tokenWorkspace.cutout, size),
        folder,
        buildCreatedTokenFileName(label, { now, suffix: 'still' }),
      );
      setCreatorStatus(app, localize('Creator.Saving', 'Saving token...'));
    } else {
      const tokenCanvas = createCanvas(size, size);
      withEditTarget(app, 'token', () => drawCreatedToken(tokenCanvas.getContext('2d'), app, size));
      tokenSrc = await uploadCanvas(tokenCanvas, folder, buildCreatedTokenFileName(label, { now }));
    }

    const ringMode = app.creatorOptions.frameStyle === 'ring';
    const subjectSrc = ringMode ? tokenSrc : undefined;
    const ringColors =
      ringMode && app.creatorOptions.ringColors
        ? {
            ring: app.creatorOptions.ringColor,
            background: app.creatorOptions.ringBackgroundColor,
          }
        : undefined;

    let portraitPlan = getPortraitSavePlan({
      action,
      edited: !isPortraitUnchanged(
        app.creatorOptions,
        app.portraitView,
        portraitWorkspace.source?.flip,
      ),
      sourcePath: portraitWorkspace.source?.path,
      hasFile: Boolean(portraitWorkspace.source?.file),
    });
    if (portraitPlan === 'path' && isVideoPath(portraitWorkspace.source?.path))
      portraitPlan = 'upload-source';
    let portraitEdited = portraitPlan === 'render';
    let portraitSrc;
    // Animate portrait: the shared image, bent like the token, saved as an animated WebP.
    let portraitNote = '';
    if (action !== 'token' && wantsPortraitAnimation(app)) {
      // The token is already uploaded: a failed animated portrait falls back to the still one.
      let blob = null;
      let failed = false;
      try {
        blob = (await canEncodeWebp()) ? await encodePortraitAnimation(app) : null;
      } catch (error) {
        console.warn(`${MODULE_ID} | Failed to encode the animated portrait`, error);
        failed = true;
      }
      if (failed)
        portraitNote = localize(
          'Creator.AnimatePortraitFailed',
          'The animated portrait could not be made, so the portrait was saved as a still image.',
        );
      else if (blob) {
        portraitSrc = await uploadBlob(
          blob,
          folder,
          buildCreatedTokenFileName(label, { now, suffix: 'portrait' }),
        );
        portraitEdited = true;
      } else
        portraitNote = localize(
          'Creator.AnimatePortraitUnsupported',
          'This browser cannot save animated WebP, so the portrait was saved as a still image.',
        );
      setCreatorStatus(app, localize('Creator.Saving', 'Saving token...'));
    }
    if (portraitSrc) {
      // Already saved as an animated portrait.
    } else if (portraitPlan === 'render') {
      portraitSrc = await uploadCanvas(
        withEditTarget(app, 'portrait', () => renderPortraitCanvas(app)),
        folder,
        buildCreatedTokenFileName(label, { now, suffix: 'portrait' }),
      );
    } else if (portraitPlan === 'path') {
      portraitSrc = portraitWorkspace.source.path;
    } else if (portraitPlan === 'upload-source') {
      portraitSrc = await uploadCanvas(
        portraitWorkspace.source.canvas,
        folder,
        buildCreatedTokenFileName(label, { now, suffix: 'portrait' }),
      );
    }

    // A project that fails to save never fails the token: it is applied without the flag.
    let projectSrc;
    let projectNote = '';
    try {
      projectSrc = await saveCreatorProject(projectState, { folder, tokenSrc });
    } catch (error) {
      console.warn(`${MODULE_ID} | Failed to save the Token Creator project`, error);
      projectNote = localize(
        'Creator.ProjectSaveFailed',
        'The token was saved, but its project could not be saved for later editing.',
      );
    }

    const candidate = buildCreatedTokenCandidate({
      label,
      tokenSrc,
      portraitSrc,
      subjectSrc,
      ringColors,
      ringEffects: ringMode ? app.creatorOptions.ringEffects : undefined,
      breakoutScale: 1 / getActiveRingScale(app),
      animated,
      projectSrc,
      stillSrc,
    });
    // Every top-down stance made is saved next to it, frameless; the token gets all the looks,
    // showing the one whose tab (and stance) is open, and the Token HUD switches between them.
    const looks = { regular: candidate };
    storeTopDownAnimation(app);
    for (const look of getTopDownLooks(app)) {
      const suffix = look.stance === 'asis' ? 'top-down' : `top-down-${look.stance}`;
      const moving = await encodeTopDownAnimation(app, look, size);
      const lookCanvas = createCanvas(size, size);
      drawTopDownToken(lookCanvas.getContext('2d'), app, size, look);
      let lookSrc;
      let lookStill;
      if (moving) {
        lookSrc = await uploadBlob(
          moving,
          folder,
          buildCreatedTokenFileName(label, { now, suffix, extension: 'webm' }),
        );
        lookStill = await uploadCanvas(
          lookCanvas,
          folder,
          buildCreatedTokenFileName(label, { now, suffix: `${suffix}-still` }),
        );
      } else {
        lookSrc = await uploadCanvas(
          lookCanvas,
          folder,
          buildCreatedTokenFileName(label, { now, suffix }),
        );
      }
      looks[look.look] = buildCreatedTokenCandidate({
        label,
        tokenSrc: lookSrc,
        portraitSrc,
        projectSrc,
        look: look.look,
        facing: look.facing,
        stillSrc: lookStill,
      });
    }
    const stance = getTopDownStance(app);
    const shownLook =
      savedTarget === 'topdown' ? (stance === 'asis' ? 'topDown' : stance) : 'regular';
    const shown = looks[shownLook] ?? candidate;
    if (Object.keys(looks).length > 1)
      shown.otherLooks = Object.fromEntries(
        Object.entries(looks).filter(([, other]) => other !== shown),
      );
    if (action) {
      await applyCreatedTokenCandidate(action, shown, app.tokenDocument);
      app.onApplied?.(shown);
    } else {
      globalThis.ui?.notifications?.info?.(
        portraitEdited
          ? localize(
              'Creator.SavedWithPortrait',
              'Tokener: token and portrait saved to {path}.',
            ).replace('{path}', folder)
          : localize('Creator.Saved', 'Tokener: token saved to {path}.').replace(
              '{path}',
              tokenSrc,
            ),
      );
    }
    const notes = [portraitNote, projectNote].filter(Boolean);
    setCreatorStatus(
      app,
      notes.length ? `${tokenSrc} — ${notes.join(' ')}` : tokenSrc,
      Boolean(projectNote),
    );
  } catch (error) {
    console.error(`${MODULE_ID} | Failed to create token`, error);
    setCreatorStatus(app, localize('Creator.SaveFailed', 'Failed to save the token.'), true);
    globalThis.ui?.notifications?.error?.(
      localize('Creator.SaveFailedNotification', 'Tokener: failed to save the created token.'),
    );
  } finally {
    setCreatorBusy(app, false);
  }
}

/**
 * Everything a Token Creator project stores, frozen at save start. Sources are kept by
 * reference (they are replaced, never drawn into); masks and regions are painted in place, so
 * they are copied.
 */
export function snapshotProjectState(app) {
  const token = app.workspaces.token;
  const portrait = app.workspaces.portrait?.source ? app.workspaces.portrait : null;
  const cleanup = (workspace) => ({
    keep: copyCanvas(workspace.cleanup?.keep),
    remove: copyCanvas(workspace.cleanup?.remove),
  });
  // A source without a path is uploaded un-flipped (getProjectSourceCanvas), so every
  // source records its real flip.
  const flip = (source) => normalizeFlip(source?.flip);
  return {
    label: token.source?.label ?? '',
    options: structuredClone(app.creatorOptions),
    token: {
      source: token.source,
      view: { ...app.view },
      flip: flip(token.source),
      popOutMask: copyCanvas(app.popOutMask),
      cleanup: cleanup(token),
    },
    portrait: portrait
      ? {
          source: portrait.source,
          view: { ...app.portraitView },
          flip: flip(portrait.source),
          popOutMask: null,
          cleanup: cleanup(portrait),
        }
      : null,
    portraitView: { ...app.portraitView },
    animation: structuredClone(app.animation),
    regions: Object.fromEntries(
      Object.entries(app.effectRegions ?? {}).map(([key, canvas]) => [key, copyCanvas(canvas)]),
    ),
  };
}

/**
 * Writes `<stem>.tokener.json` next to the saved token and returns its path. Sources without a
 * path (file, paste, drop, generated) are uploaded first as lossless `<stem>-source.png` (and
 * `<stem>-portrait-source.png` for a separate portrait image) so the project can reload them.
 */
async function saveCreatorProject(state, { folder, tokenSrc }) {
  if (!state) throw new Error('No project snapshot.');
  const tokenFileName = String(tokenSrc).split('/').pop();
  const stem = tokenFileName.replace(/\.[^.]+$/, '');
  const uploadSource = async (source, fileName) => {
    if (source.path) return source.path;
    if (source.file && isVideoFile(source.file))
      return uploadBlob(source.file, folder, fileName.replace(/\.png$/i, '.webm'));
    return uploadBlob(
      await canvasToBlob(getProjectSourceCanvas(source), 'image/png'),
      folder,
      fileName,
    );
  };
  const tokenPath = await uploadSource(state.token.source, `${stem}-source.png`);
  let portraitPath = null;
  if (state.portrait)
    portraitPath =
      state.portrait.source === state.token.source
        ? tokenPath
        : await uploadSource(state.portrait.source, `${stem}-portrait-source.png`);
  const project = serializeProjectSnapshot(state, {
    tokenPath,
    portraitPath,
    output: tokenSrc,
    toDataUrl: (canvas) => canvas.toDataURL('image/png'),
  });
  return uploadBlob(
    new Blob([JSON.stringify(project)], { type: 'application/json' }),
    folder,
    buildProjectFileName(tokenFileName),
  );
}

/** The source image as it was given, before any flip: what a project stores and reloads. */
export function getProjectSourceCanvas(source) {
  return applyFlip(source.canvas, source.flip, createCanvas);
}

/**
 * The project object for a snapshot whose sources are stored at `tokenPath` / `portraitPath`
 * (the portrait path only matters while the portrait has its own workspace).
 */
export function serializeProjectSnapshot(state, { tokenPath, portraitPath, output, toDataUrl }) {
  return serializeProject({
    label: state.label,
    output,
    options: state.options,
    token: { ...state.token, sourcePath: tokenPath },
    portrait: state.portrait ? { ...state.portrait, sourcePath: portraitPath } : null,
    portraitView: state.portraitView,
    animation: state.animation,
    regions: state.regions,
    toDataUrl,
  });
}

/** Frames rendered between yields to the browser while an animation is prepared. */
const ANIMATION_FRAMES_PER_YIELD = 4;

/** Copies a canvas, so later edits to the original cannot reach a save in progress. */
function copyCanvas(source) {
  if (!source) return null;
  const canvas = createCanvas(source.width, source.height);
  canvas.getContext('2d').drawImage(source, 0, 0);
  return canvas;
}

/**
 * Everything `drawCreatedToken` reads for a bent token frame, frozen at save start: the pose,
 * cut-out, pop-out image and options cannot change while frames render across yields.
 */
function snapshotTokenAnimation(app) {
  return withEditTarget(app, 'token', () => {
    const tokenWorkspace = app.workspaces.token;
    const video = tokenWorkspace.source?.video?.src
      ? {
          src: tokenWorkspace.source.video.src,
          duration: tokenWorkspace.source.video.duration,
          fps: tokenWorkspace.source.video.fps,
          width: tokenWorkspace.source.video.width,
          height: tokenWorkspace.source.video.height,
          hasOpaqueBackdrop: Boolean(tokenWorkspace.source.video.hasOpaqueBackdrop),
          flip: normalizeFlip(tokenWorkspace.source.flip),
          cleanup: {
            keep: copyCanvas(tokenWorkspace.cleanup?.keep),
            remove: copyCanvas(tokenWorkspace.cleanup?.remove),
          },
        }
      : null;
    return {
      snapshot: {
        editTarget: 'token',
        creatorOptions: { ...app.creatorOptions },
        cutout: copyCanvas(app.cutout),
        view: { ...app.view },
        ringAssets: app.ringAssets,
        _frameAssets: { ...app._frameAssets },
        tokenDocument: app.tokenDocument,
        popOutMask: null,
        insideImage: getInsideImage(app) ? copyCanvas(getInsideImage(app)) : null,
      },
      video,
      popOutMask: isPopOutEnabled(app) ? copyCanvas(app.popOutMask) : null,
      popOutImage: isPopOutEnabled(app) ? copyCanvas(getPopOutImage(app)) : null,
      regions: Object.fromEntries(
        Object.entries(app.effectRegions ?? {}).map(([key, canvas]) => [key, copyCanvas(canvas)]),
      ),
      animation: structuredClone(app.animation),
    };
  });
}

/**
 * Renders every loop frame of the token (bent art under a still frame or ring) at `size` and
 * encodes them into a transparent looping WebM. `size` is already capped by
 * `getAnimatedOutputSize`; the bitrate follows it. The status line counts the rendered frames.
 */
async function encodeTokenAnimation(app, size) {
  const { snapshot, video, popOutMask, popOutImage, regions, animation } =
    snapshotTokenAnimation(app);
  const clips = await loadAllClips(animation.effects);
  const hasEffectsOrPins = hasActiveMotion(animation, regions);
  const pureVideo = Boolean(video && !hasEffectsOrPins);
  const fps = pureVideo ? video.fps : animation.fps;
  const durationMs = pureVideo ? video.duration * 1000 : animation.duration * 1000;
  const frameCount = pureVideo
    ? Math.min(VIDEO_SOURCE_MAX_FRAMES, Math.max(1, Math.round(video.duration * video.fps)))
    : null;
  const times = pureVideo
    ? Array.from({ length: frameCount }, (_, index) => (index + 0.5) / frameCount)
    : getFrameTimes(animation);
  const canvas = createCanvas(size, size);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const frames = [];
  let exportVideo = null;
  let videoScratch = null;
  if (video) {
    exportVideo = await openVideoElement(video.src);
    videoScratch = createCanvas(video.width, video.height);
  }
  try {
    for (const [index, t] of times.entries()) {
      setCreatorStatus(app, getEncodingStatus(index, times.length));
      context.clearRect(0, 0, size, size);
      let frameCutout = snapshot.cutout;
      let framePopOut = popOutImage;
      let frameInside = snapshot.insideImage;
      if (video && exportVideo) {
        await seekVideoFrame(exportVideo, (t - Math.floor(t)) * video.duration);
        const rawFrame = drawVideoElementToCanvas(
          exportVideo,
          video.width,
          video.height,
          video.flip,
          videoScratch,
        );
        frameCutout = buildVideoFrameCutout(rawFrame, {
          backgroundMode: snapshot.creatorOptions.backgroundMode,
          tolerance: snapshot.creatorOptions.tolerance,
          feather: snapshot.creatorOptions.feather,
          flip: video.flip,
          cleanup: video.cleanup,
          hasOpaqueBackdrop: video.hasOpaqueBackdrop,
        });
        framePopOut = popOutMask
          ? getPopOutImageForCutout(snapshot, frameCutout, popOutMask)
          : popOutImage;
        frameInside = snapshot.creatorOptions.originalInside ? rawFrame : snapshot.insideImage;
      }
      if (pureVideo) {
        drawCreatedToken(context, snapshot, size, {
          frame: { cutout: frameCutout, popOutImage: framePopOut, insideImage: frameInside },
        });
      } else {
        renderAnimationFrame({
          context,
          size,
          t,
          art: { cutout: frameCutout, popOutImage: framePopOut, background: frameInside, regions },
          view: snapshot.view,
          animation,
          createCanvas,
          drawFrame: (frameContext, bent) =>
            drawCreatedToken(frameContext, snapshot, size, { bent }),
          effectClip: getEffectClip(snapshot, size),
          clips,
        });
      }
      frames.push(context.getImageData(0, 0, size, size));
      if ((index + 1) % ANIMATION_FRAMES_PER_YIELD === 0) await yieldToBrowser();
    }
  } finally {
    if (exportVideo) {
      exportVideo.pause?.();
      exportVideo.removeAttribute?.('src');
      exportVideo.load?.();
    }
  }
  setCreatorStatus(app, getEncodingStatus(times.length, times.length));
  await yieldToBrowser();
  return encodeAlphaWebm({
    frames,
    width: size,
    height: size,
    fps,
    durationMs,
    bitrate: size * size * 8,
  });
}

/** Frame rate of animated portraits (animated WebP); lower than the token's to keep files small. */
const PORTRAIT_ANIMATION_FPS = 15;
const PORTRAIT_ANIMATION_QUALITY = 0.85;
/** Longest side of an animated portrait, in pixels. */
const MAX_ANIMATED_PORTRAIT_SIZE = 512;

/**
 * Whether the saved portrait is an animated WebP: only when asked for, when the portrait shares
 * the token's image (pins and effects live in that image's pixel space), when the token animation
 * moves, and when this browser can encode WebP.
 */
export function getPortraitAnimationPlan({
  options,
  sharedSource,
  hasActiveMotion: moving,
  canEncodeWebp: canEncode,
} = {}) {
  return options?.animatePortrait && sharedSource && moving && canEncode ? 'animated' : 'still';
}

/**
 * Everything but WebP support: what the Animate portrait checkbox asks for applies now. The
 * checkbox only shows while the token animation can be made, so the save follows that too.
 */
export function wantsPortraitAnimation(app) {
  return (
    Boolean(app.animationSupported) &&
    getPortraitAnimationPlan({
      options: app.creatorOptions,
      sharedSource: isPortraitShared(app),
      hasActiveMotion: hasActiveMotion(app.animation, app.effectRegions),
      canEncodeWebp: true,
    }) === 'animated'
  );
}

/** The portrait size `width` x `height` scaled down (never up) to `MAX_ANIMATED_PORTRAIT_SIZE`. */
export function getAnimatedPortraitSize(width, height) {
  const scale = Math.min(1, MAX_ANIMATED_PORTRAIT_SIZE / Math.max(1, width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/** The portrait has no image of its own (or the same one), so it can follow the token animation. */
function isPortraitShared(app) {
  const portrait = app.workspaces?.portrait;
  return !portrait || portrait.source === app.workspaces?.token?.source;
}

/** Whether `canvas.toBlob('image/webp')` really gives WebP here (some browsers fall back to PNG). */
async function canEncodeWebp() {
  try {
    const blob = await canvasToBlob(createCanvas(1, 1), 'image/webp', PORTRAIT_ANIMATION_QUALITY);
    if (blob.type && blob.type !== 'image/webp') return false;
    const head = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
    return String.fromCharCode(...head.subarray(0, 4), ...head.subarray(8, 12)) === 'RIFFWEBP';
  } catch {
    return false;
  }
}

/**
 * Renders the animation loop through the portrait layout (`drawPortrait` geometry: aspect, zoom,
 * offset, background; no frame or ring) at the portrait size capped to 512 px, 15 fps, and encodes
 * it as an animated WebP. Null when WebP cannot be encoded.
 */
async function encodePortraitAnimation(app) {
  const { image, backdrop, background, color, regions, animation, view } = withEditTarget(
    app,
    'portrait',
    () => ({
      // The figure is always the cut-out, so effects find its silhouette; with the 'original'
      // background the uncut image is bent with it underneath.
      image: copyCanvas(app.cutout),
      backdrop:
        app.creatorOptions.portraitBackground === 'original' ? copyCanvas(app.source.canvas) : null,
      background: app.creatorOptions.portraitBackground,
      color: app.creatorOptions.portraitColor,
      regions: Object.fromEntries(
        Object.entries(app.effectRegions ?? {}).map(([key, canvas]) => [key, copyCanvas(canvas)]),
      ),
      animation: structuredClone(app.animation),
      view: { ...app.portraitView },
    }),
  );
  const ratio = getPortraitAspectRatio(
    app.creatorOptions.portraitAspect,
    image.width,
    image.height,
  );
  const longSide = Math.max(image.width, image.height);
  const { width, height } = getAnimatedPortraitSize(
    Math.round(ratio >= 1 ? longSide : longSide * ratio),
    Math.round(ratio >= 1 ? longSide / ratio : longSide),
  );
  const times = getFrameTimes({ ...animation, fps: PORTRAIT_ANIMATION_FPS });
  const output = createCanvas(width, height);
  // One canvas redrawn per frame: each frame is encoded before the next is drawn.
  const frames = (function* () {
    for (const t of times) {
      renderPortraitAnimationFrame(output, {
        image,
        backdrop,
        regions,
        animation,
        view,
        background,
        color,
        t,
      });
      yield output;
    }
  })();
  return encodeAnimatedWebp(
    frames,
    { fps: PORTRAIT_ANIMATION_FPS, quality: PORTRAIT_ANIMATION_QUALITY },
    {
      total: times.length,
      onFrame: (done, total) =>
        setCreatorStatus(
          app,
          localize('Creator.AnimatePortraitEncoding', 'Encoding animated portrait… {n}/{total}')
            .replace('{n}', String(done))
            .replace('{total}', String(total)),
        ),
      yield: yieldToBrowser,
      yieldEvery: ANIMATION_FRAMES_PER_YIELD,
    },
  );
}

/**
 * One portrait frame at loop time `t` into `output` (the portrait size). The animation renderer
 * works on a square, so the frame is rendered on a square as large as the portrait's long side,
 * with the art laid out so the centred portrait rect matches `drawPortrait` exactly, then cropped.
 * `image` is the cut-out (the figure the effects act on). The portrait `background` is 'original'
 * (`backdrop`, the uncut image of the same size, is bent with the same warp and drawn under the
 * figure), 'transparent' or 'color'.
 */
export function renderPortraitAnimationFrame(
  output,
  { image, backdrop = null, regions, animation, view, background, color, t },
) {
  const { width, height } = output;
  const size = Math.max(width, height);
  const left = (size - width) / 2;
  const top = (size - height) / 2;
  const portraitScale =
    Math.max(width / Math.max(1, image.width), height / Math.max(1, image.height)) *
    (Number(view?.zoom) || 1);
  const squareCover = size / Math.max(1, Math.min(image.width, image.height));
  const squareView = {
    zoom: portraitScale / squareCover,
    offsetX: ((Number(view?.offsetX) || 0) * width) / size,
    offsetY: ((Number(view?.offsetY) || 0) * height) / size,
  };
  const under = background === 'original' ? backdrop : null;
  const square = createCanvas(size, size);
  renderAnimationFrame({
    context: square.getContext('2d'),
    size,
    t,
    art: { cutout: image, popOutImage: null, background: under, regions },
    view: squareView,
    animation,
    createCanvas,
    drawFrame: (frameContext, bent) => {
      if (background === 'color') {
        frameContext.fillStyle = color;
        frameContext.fillRect(left, top, width, height);
      }
      if (bent) {
        if (bent.background) frameContext.drawImage(bent.background, 0, 0, size, size);
        frameContext.drawImage(bent.art, 0, 0, size, size);
        return;
      }
      const layout = getTokenFrameLayout({
        imageWidth: image.width,
        imageHeight: image.height,
        size,
        zoom: squareView.zoom,
        offsetX: squareView.offsetX * size,
        offsetY: squareView.offsetY * size,
      });
      // Nothing moves: the uncut image alone is exactly the still portrait.
      frameContext.drawImage(under ?? image, layout.x, layout.y, layout.width, layout.height);
    },
  });
  const outputContext = output.getContext('2d');
  outputContext.clearRect(0, 0, width, height);
  outputContext.drawImage(square, -left, -top);
}

function getEncodingStatus(done, total) {
  return localize('Creator.Animate.Encoding', 'Encoding animation… {n}/{total}')
    .replace('{n}', String(done))
    .replace('{total}', String(total));
}

function yieldToBrowser() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function uploadCanvas(canvas, folder, fileName) {
  return uploadBlob(await canvasToBlob(canvas, 'image/webp', 0.92), folder, fileName);
}

async function uploadBlob(blob, folder, fileName) {
  const FilePicker = getFilePickerImplementation();
  if (!FilePicker?.upload) throw new Error('FilePicker upload is unavailable.');
  const file = new File([blob], fileName, { type: blob.type || 'image/webp' });
  const response = await FilePicker.upload('data', folder, file, {}, { notify: false });
  if (response?.status === 'error' || response === false)
    throw new Error(response?.message ?? 'Upload failed.');
  return response?.path ?? `${folder}/${fileName}`;
}

async function ensureDataFolder(folder) {
  const FilePicker = getFilePickerImplementation();
  if (!FilePicker?.browse) return;
  try {
    await FilePicker.browse('data', folder);
    return;
  } catch {}

  const parts = folder.split('/').filter(Boolean);
  for (let index = 1; index <= parts.length; index += 1) {
    const path = parts.slice(0, index).join('/');
    try {
      await FilePicker.browse('data', path);
    } catch {
      await FilePicker.createDirectory('data', path, {});
    }
  }
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Canvas export failed.'))),
      type,
      quality,
    );
  });
}

function createCanvas(width, height) {
  const canvas = globalThis.document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function setCreatorZoom(app, zoom) {
  getActiveView(app).zoom = clamp(numberOr(zoom, 1), ZOOM_MIN, ZOOM_MAX);
  syncZoomInput(app);
  renderCreatorPreview(app);
}

function syncZoomInput(app) {
  const input = getCreatorRoot(app)?.querySelector('input[name="zoom"]');
  if (!input) return;
  input.value = String(getActiveView(app).zoom);
  updateValueLabel(input);
}

function syncFrameControls(app) {
  const root = getCreatorRoot(app);
  const frame = root?.querySelector('.pf2e-tokener-creator-frame');
  frame?.setAttribute('data-style', app.creatorOptions.frameStyle);
  frame?.setAttribute('data-inside', app.creatorOptions.frameInside);
  for (const key of FRAME_ASSET_KEYS) {
    const path = app.creatorOptions[key];
    const name = root?.querySelector(`[data-frame-asset-name="${key}"]`);
    if (name) {
      name.textContent = path ? getFileLabel(path) : localize('Creator.NoImage', 'None chosen');
      name.setAttribute('title', path);
    }
    const thumb = root?.querySelector(`[data-frame-asset-thumb="${key}"]`);
    if (thumb) {
      if (path) thumb.setAttribute('src', getAssetRoute(path));
      else thumb.removeAttribute('src');
      thumb.toggleAttribute('hidden', !path);
    }
    root?.querySelector(`[data-frame-asset-clear="${key}"]`)?.toggleAttribute('hidden', !path);
  }
  renderRecentRings(app);
  syncLayerControls(app);
  syncMoreOptions(app);
  root
    ?.querySelectorAll('[data-fill-view]')
    .forEach((element) => element.toggleAttribute('hidden', !app.creatorOptions.fillImage));
  const zoom = root?.querySelector('input[name="fillZoom"]');
  if (zoom) {
    zoom.value = String(app.creatorOptions.fillZoom);
    updateValueLabel(zoom);
  }
  getCreatorSection(app)?.setAttribute(
    'data-pop-out',
    app.creatorOptions.popOut ? 'true' : 'false',
  );
}

function syncBackgroundControls(app) {
  const root = getCreatorRoot(app);
  root
    ?.querySelector('.pf2e-tokener-creator-background')
    ?.setAttribute('data-mode', app.creatorOptions.backgroundMode);
}

function updateCreatorOption(app, input) {
  const value = input.type === 'checkbox' ? input.checked : input.value;
  const path = getCreatorOptionKey(input.name, app.creatorOptions);
  if (!path) return;
  app.creatorOptions = normalizeTokenCreatorOptions(
    path.key
      ? {
          ...app.creatorOptions,
          [path.group]: { ...app.creatorOptions[path.group], [path.key]: value },
        }
      : { ...app.creatorOptions, [path.group]: value },
  );
}

const NESTED_OPTION_GROUPS = Object.freeze(['ringEffects']);

/**
 * Maps an input name to the creator option it edits: a flat option name, or `group.key` for a
 * whitelisted nested group such as `ringEffects.pulse`. Anything else is not an option.
 */
export function getCreatorOptionKey(name, options = {}) {
  if (typeof name !== 'string' || !name) return null;
  if (!name.includes('.')) return name in options ? { group: name, key: null } : null;
  const [group, key, ...rest] = name.split('.');
  if (rest.length || !NESTED_OPTION_GROUPS.includes(group)) return null;
  const nested = options[group];
  if (!nested || typeof nested !== 'object' || !(key in nested)) return null;
  return { group, key };
}

function updateValueLabel(input) {
  const label = input
    .closest?.('.pf2e-tokener-creator-slider')
    ?.querySelector('.pf2e-tokener-creator-value');
  if (!label) return;
  if (input.name === 'zoom' || input.name === 'fillZoom')
    label.textContent = formatZoom(input.value);
  else if (input.name === 'brushSize') label.textContent = `${input.value}px`;
  else if (input.name === 'brushHardness') label.textContent = `${input.value}%`;
  else if (input.name === 'breakoutRoom') label.textContent = `${input.value}%`;
  else label.textContent = input.value;
}

function formatZoom(value) {
  return `${Number(value).toFixed(2)}x`;
}

/** `value` escaped for a quoted attribute selector (`CSS.escape` when the browser has it). */
export function escapeSelectorValue(value) {
  const text = String(value ?? '');
  if (typeof globalThis.CSS?.escape === 'function') return globalThis.CSS.escape(text);
  return text.replace(/["\\]/g, '\\$&').replace(/[\n\r\f]/g, ' ');
}

function setCreatorStatus(app, message, isError = false) {
  const status = getCreatorRoot(app)?.querySelector('.pf2e-tokener-creator-status');
  if (!status) return;
  status.textContent = message ?? '';
  status.classList.toggle('is-error', Boolean(isError));
}

function setCreatorBusy(app, busy) {
  app.busy = busy;
  getCreatorRoot(app)
    ?.querySelectorAll('[data-creator-action]')
    .forEach((button) => (button.disabled = busy));
  if (!busy) syncAnimationControls(app);
}

function getCreatorRoot(app) {
  return normalizeHudElement(app?.parts?.main) ?? normalizeHudElement(app?.element);
}

/** The Animate card, which holds playback, the timeline and the presets. */
export function getAnimationSection(app) {
  return getCreatorRoot(app)?.querySelector?.('.pf2e-tokener-creator-animate') ?? null;
}

/** The template's top-level section, which may be the part element itself rather than a child. */
export function getCreatorSection(app) {
  const root = getCreatorRoot(app);
  if (root?.matches?.('.pf2e-tokener-creator')) return root;
  return root?.querySelector?.('.pf2e-tokener-creator') ?? null;
}

function deriveSourceLabel(app, path, file) {
  const actorName = getDocumentActor(app.tokenDocument)?.name;
  if (actorName) return actorName;
  const name =
    file?.name ??
    String(path ?? '')
      .split('/')
      .pop() ??
    '';
  return decodeURIComponent(name).replace(/\.[^.]+$/, '');
}

/**
 * The URL to load a Foundry file path from. Local paths get the server's route prefix; a full
 * URL (files on The Forge or S3 are stored as one), `data:` or `blob:` is used as it is, since
 * Foundry's `getRoute` would turn it into a broken local path.
 */
export function routeAssetPath(path) {
  const text = String(path ?? '');
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(text)) return text;
  return globalThis.foundry?.utils?.getRoute?.(text) ?? text;
}

function getAssetRoute(path) {
  return routeAssetPath(path);
}

function getFileLabel(path) {
  const name = String(path).split('/').pop() ?? '';
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
}

function isDefaultArtwork(path) {
  return /^icons\/svg\/mystery-man|^systems\/[^/]+\/icons\/default-icons\//.test(String(path));
}

/** The inside-the-frame choice, worked out from the older switches when it was never made. */
function getFrameInside(value) {
  if (FRAME_INSIDES.includes(value?.frameInside)) return value.frameInside;
  if (value?.originalInside) return 'original';
  if (normalizePath(value?.fillImage)) return 'image';
  return value?.fill ? 'color' : 'none';
}

function normalizePath(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeColor(value, fallback) {
  return /^#[0-9a-f]{6}$/i.test(String(value ?? '')) ? String(value).toLowerCase() : fallback;
}

function readCreatorDefaults() {
  return readSetting(TOKEN_CREATOR_DEFAULTS_SETTING_KEY) ?? {};
}

function saveCreatorDefaults(options) {
  try {
    void globalThis.game?.settings?.set?.(MODULE_ID, TOKEN_CREATOR_DEFAULTS_SETTING_KEY, options);
  } catch {}
}

/** Registers the configured created token folder as a ring subject path (see ring-video.js). */
export function syncCreatedTokenSubjectPath() {
  return registerCreatedTokenSubjectPath(
    getCreatedTokenFolder({
      worldId: globalThis.game?.world?.id,
      configured: readSetting(CREATED_TOKEN_FOLDER_SETTING_KEY),
    }),
  );
}

function readSetting(key) {
  try {
    return globalThis.game?.settings?.get?.(MODULE_ID, key);
  } catch {
    return undefined;
  }
}

function getFilePickerImplementation() {
  return (
    globalThis.foundry?.applications?.apps?.FilePicker?.implementation ??
    globalThis.FilePicker ??
    null
  );
}
