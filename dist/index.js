const manifest = {"name":"RainWave Buddy"};
const API_VERSION = 2;
const internalAPIConnection = window.__DECKY_SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED_deckyLoaderAPIInit;
if (!internalAPIConnection) {
    throw new Error('[@decky/api]: Failed to connect to the loader as as the loader API was not initialized. This is likely a bug in Decky Loader.');
}
let api;
try {
    api = internalAPIConnection.connect(API_VERSION, manifest.name);
}
catch {
    api = internalAPIConnection.connect(1, manifest.name);
    console.warn(`[@decky/api] Requested API version ${API_VERSION} but the running loader only supports version 1. Some features may not work.`);
}
if (api._version != API_VERSION) {
    console.warn(`[@decky/api] Requested API version ${API_VERSION} but the running loader only supports version ${api._version}. Some features may not work.`);
}
const callable = api.callable;
const definePlugin = (fn) => {
    return (...args) => {
        return fn(...args);
    };
};

var DefaultContext = {
  color: undefined,
  size: undefined,
  className: undefined,
  style: undefined,
  attr: undefined
};
var IconContext = SP_REACT.createContext && /*#__PURE__*/SP_REACT.createContext(DefaultContext);

var _excluded = ["attr", "size", "title"];
function _objectWithoutProperties(source, excluded) { if (source == null) return {}; var target = _objectWithoutPropertiesLoose(source, excluded); var key, i; if (Object.getOwnPropertySymbols) { var sourceSymbolKeys = Object.getOwnPropertySymbols(source); for (i = 0; i < sourceSymbolKeys.length; i++) { key = sourceSymbolKeys[i]; if (excluded.indexOf(key) >= 0) continue; if (!Object.prototype.propertyIsEnumerable.call(source, key)) continue; target[key] = source[key]; } } return target; }
function _objectWithoutPropertiesLoose(source, excluded) { if (source == null) return {}; var target = {}; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { if (excluded.indexOf(key) >= 0) continue; target[key] = source[key]; } } return target; }
function _extends() { _extends = Object.assign ? Object.assign.bind() : function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; }; return _extends.apply(this, arguments); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), true).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == typeof i ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != typeof t || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r); if ("object" != typeof i) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function Tree2Element(tree) {
  return tree && tree.map((node, i) => /*#__PURE__*/SP_REACT.createElement(node.tag, _objectSpread({
    key: i
  }, node.attr), Tree2Element(node.child)));
}
function GenIcon(data) {
  return props => /*#__PURE__*/SP_REACT.createElement(IconBase, _extends({
    attr: _objectSpread({}, data.attr)
  }, props), Tree2Element(data.child));
}
function IconBase(props) {
  var elem = conf => {
    var {
        attr,
        size,
        title
      } = props,
      svgProps = _objectWithoutProperties(props, _excluded);
    var computedSize = size || conf.size || "1em";
    var className;
    if (conf.className) className = conf.className;
    if (props.className) className = (className ? className + " " : "") + props.className;
    return /*#__PURE__*/SP_REACT.createElement("svg", _extends({
      stroke: "currentColor",
      fill: "currentColor",
      strokeWidth: "0"
    }, conf.attr, attr, svgProps, {
      className: className,
      style: _objectSpread(_objectSpread({
        color: props.color || conf.color
      }, conf.style), props.style),
      height: computedSize,
      width: computedSize,
      xmlns: "http://www.w3.org/2000/svg"
    }), title && /*#__PURE__*/SP_REACT.createElement("title", null, title), props.children);
  };
  return IconContext !== undefined ? /*#__PURE__*/SP_REACT.createElement(IconContext.Consumer, null, conf => elem(conf)) : elem(DefaultContext);
}

// THIS FILE IS AUTO GENERATED
function FaBroadcastTower (props) {
  return GenIcon({"attr":{"viewBox":"0 0 640 512"},"child":[{"tag":"path","attr":{"d":"M150.94 192h33.73c11.01 0 18.61-10.83 14.86-21.18-4.93-13.58-7.55-27.98-7.55-42.82s2.62-29.24 7.55-42.82C203.29 74.83 195.68 64 184.67 64h-33.73c-7.01 0-13.46 4.49-15.41 11.23C130.64 92.21 128 109.88 128 128c0 18.12 2.64 35.79 7.54 52.76 1.94 6.74 8.39 11.24 15.4 11.24zM89.92 23.34C95.56 12.72 87.97 0 75.96 0H40.63c-6.27 0-12.14 3.59-14.74 9.31C9.4 45.54 0 85.65 0 128c0 24.75 3.12 68.33 26.69 118.86 2.62 5.63 8.42 9.14 14.61 9.14h34.84c12.02 0 19.61-12.74 13.95-23.37-49.78-93.32-16.71-178.15-.17-209.29zM614.06 9.29C611.46 3.58 605.6 0 599.33 0h-35.42c-11.98 0-19.66 12.66-14.02 23.25 18.27 34.29 48.42 119.42.28 209.23-5.72 10.68 1.8 23.52 13.91 23.52h35.23c6.27 0 12.13-3.58 14.73-9.29C630.57 210.48 640 170.36 640 128s-9.42-82.48-25.94-118.71zM489.06 64h-33.73c-11.01 0-18.61 10.83-14.86 21.18 4.93 13.58 7.55 27.98 7.55 42.82s-2.62 29.24-7.55 42.82c-3.76 10.35 3.85 21.18 14.86 21.18h33.73c7.02 0 13.46-4.49 15.41-11.24 4.9-16.97 7.53-34.64 7.53-52.76 0-18.12-2.64-35.79-7.54-52.76-1.94-6.75-8.39-11.24-15.4-11.24zm-116.3 100.12c7.05-10.29 11.2-22.71 11.2-36.12 0-35.35-28.63-64-63.96-64-35.32 0-63.96 28.65-63.96 64 0 13.41 4.15 25.83 11.2 36.12l-130.5 313.41c-3.4 8.15.46 17.52 8.61 20.92l29.51 12.31c8.15 3.4 17.52-.46 20.91-8.61L244.96 384h150.07l49.2 118.15c3.4 8.16 12.76 12.01 20.91 8.61l29.51-12.31c8.15-3.4 12-12.77 8.61-20.92l-130.5-313.41zM271.62 320L320 203.81 368.38 320h-96.76z"},"child":[]}]})(props);
}

const STATIONS = [
    { id: 1, label: "Game" },
    { id: 4, label: "Chiptune" },
    { id: 2, label: "OC ReMix" },
    { id: 3, label: "Covers" },
    { id: 6, label: "Chill" },
    { id: 5, label: "All" },
];
const STREAM_LATENCY_COMPENSATION_SEC = 8;
const METADATA_TRANSITION_DELAY_SEC = 8;
const STORAGE_KEY_STATION = "rainwave-buddy:station";
const STORAGE_KEY_VOLUME = "rainwave-buddy:volume";
const getStationInfo = callable("get_station_info");
const getStreamCandidates = callable("get_stream_candidates");
const resolveAlbumArt = callable("resolve_album_art");
const lookupAlbumArt = callable("lookup_album_art");
const asRecord = (value) => {
    if (value && typeof value === "object" && !Array.isArray(value)) {
        return value;
    }
    return null;
};
const asRecordLoose = (value) => {
    const direct = asRecord(value);
    if (direct)
        return direct;
    const arr = asArray(value);
    if (!arr || arr.length === 0)
        return null;
    for (const item of arr) {
        const record = asRecord(item);
        if (record)
            return record;
    }
    return null;
};
const asArray = (value) => {
    return Array.isArray(value) ? value : null;
};
const asNumber = (value) => {
    if (typeof value === "number" && Number.isFinite(value))
        return value;
    if (typeof value === "string") {
        const parsed = Number(value);
        if (Number.isFinite(parsed))
            return parsed;
    }
    return undefined;
};
const firstString = (...values) => {
    for (const value of values) {
        if (typeof value === "string") {
            const trimmed = value.trim();
            if (trimmed.length > 0)
                return trimmed;
        }
    }
    return undefined;
};
const toAbsoluteRainwaveUrl = (value) => {
    if (typeof value !== "string")
        return undefined;
    const text = value.trim();
    if (!text)
        return undefined;
    let url = text;
    if (url.startsWith("//"))
        url = `https:${url}`;
    else if (url.startsWith("/"))
        url = `https://rainwave.cc${url}`;
    else if (!(url.startsWith("https://") || url.startsWith("http://"))) {
        url = `https://rainwave.cc/${url.replace(/^\/+/, "")}`;
    }
    // Rainwave album art tokens are frequently returned as /album_art/<sid>_<albumid>
    // and require size suffixes such as _120/_240/_320.jpg.
    if (/\/album_art\/\d+_\d+$/i.test(url)) {
        url = `${url}_320.jpg`;
    }
    return url;
};
const nameFromEntity = (value) => {
    const record = asRecord(value);
    if (!record)
        return undefined;
    return firstString(record.name, record.title, record.artist_name, record.album_name);
};
const firstAlbumArtFromAlbums = (value) => {
    const arr = asArray(value);
    if (!arr || arr.length === 0)
        return undefined;
    for (const item of arr) {
        const album = asRecord(item);
        if (!album)
            continue;
        const art = toAbsoluteRainwaveUrl(firstString(album.album_art, album.album_art_url, album.art, album.art_url, album.cover, album.cover_url));
        if (art)
            return art;
    }
    return undefined;
};
const parseArtistNames = (value) => {
    const arr = asArray(value);
    if (arr) {
        const names = arr
            .map((item) => nameFromEntity(item))
            .filter((name) => Boolean(name));
        if (names.length === 0)
            return undefined;
        return Array.from(new Set(names)).join(", ");
    }
    const one = nameFromEntity(value);
    if (one)
        return one;
    if (typeof value === "string") {
        const text = value.trim();
        if (!text)
            return undefined;
        // Ignore parse/debug strings that look like serialized objects.
        if (text.includes("{") || text.includes("id"))
            return undefined;
        return text;
    }
    return undefined;
};
const parseAlbumName = (value) => {
    const arr = asArray(value);
    if (arr) {
        for (const item of arr) {
            const name = nameFromEntity(item);
            if (name)
                return name;
        }
        return undefined;
    }
    return nameFromEntity(value);
};
const parseTrack = (entry) => {
    const record = asRecordLoose(entry);
    if (!record)
        return null;
    const songData = asRecordLoose(record.song_data);
    const song = asRecordLoose(record.song);
    const album = asRecordLoose(record.album);
    const title = firstString(songData?.title, songData?.song_title, songData?.name, song?.title, song?.song_title, song?.name, record.title, record.song_title, record.name);
    if (!title)
        return null;
    const artist = firstString(songData?.artist, songData?.artist_name, parseArtistNames(songData?.artists), song?.artist, song?.artist_name, parseArtistNames(song?.artists), record.artist, record.artist_name, parseArtistNames(record.artists));
    const albumName = firstString(songData?.album, songData?.album_name, parseAlbumName(songData?.albums), song?.album, song?.album_name, parseAlbumName(song?.albums), record.album, record.album_name, parseAlbumName(record.albums), album?.name, album?.title);
    const artUrl = toAbsoluteRainwaveUrl(firstString(songData?.album_art, songData?.album_art_url, songData?.art, songData?.art_url, firstAlbumArtFromAlbums(songData?.albums), firstAlbumArtFromAlbums(songData?.album), song?.album_art, song?.album_art_url, song?.art, song?.art_url, firstAlbumArtFromAlbums(song?.albums), firstAlbumArtFromAlbums(song?.album), firstAlbumArtFromAlbums(record.albums), record.album_art, record.album_art_url, record.art, record.art_url, record.image, record.image_url, record.icon, record.icon_url, record.cover, record.cover_url, album?.album_art, album?.album_art_url, album?.art, album?.art_url, album?.image, album?.image_url));
    const durationCandidates = [
        asNumber(songData?.song_seconds),
        asNumber(songData?.song_length),
        asNumber(songData?.duration),
        asNumber(songData?.length),
        asNumber(song?.song_seconds),
        asNumber(song?.song_length),
        asNumber(song?.duration),
        asNumber(song?.length),
        asNumber(record.song_seconds),
        asNumber(record.song_length),
        asNumber(record.duration),
        asNumber(record.length),
    ].filter((value) => value != null && value > 0);
    const elapsedCandidates = [
        asNumber(songData?.elapsed),
        asNumber(songData?.song_elapsed),
        asNumber(songData?.elapsed_seconds),
        asNumber(song?.elapsed),
        asNumber(song?.song_elapsed),
        asNumber(song?.elapsed_seconds),
        asNumber(record.elapsed),
        asNumber(record.song_elapsed),
        asNumber(record.elapsed_seconds),
    ].filter((value) => value != null && value >= 0);
    const remainingCandidates = [
        asNumber(songData?.remaining),
        asNumber(songData?.remaining_seconds),
        asNumber(songData?.time_remaining),
        asNumber(song?.remaining),
        asNumber(song?.remaining_seconds),
        asNumber(song?.time_remaining),
        asNumber(record.remaining),
        asNumber(record.remaining_seconds),
        asNumber(record.time_remaining),
    ].filter((value) => value != null && value >= 0);
    const startAtCandidates = [
        asNumber(songData?.start_time),
        asNumber(songData?.start_timestamp),
        asNumber(songData?.starts_at),
        asNumber(song?.start_time),
        asNumber(song?.start_timestamp),
        asNumber(song?.starts_at),
        asNumber(record.start_time),
        asNumber(record.start_timestamp),
        asNumber(record.starts_at),
        asNumber(record.song_start_time),
    ].filter((value) => value != null && value > 0);
    const endAtCandidates = [
        asNumber(songData?.end_time),
        asNumber(songData?.end_timestamp),
        asNumber(songData?.ends_at),
        asNumber(song?.end_time),
        asNumber(song?.end_timestamp),
        asNumber(song?.ends_at),
        asNumber(record.end_time),
        asNumber(record.end_timestamp),
        asNumber(record.ends_at),
        asNumber(record.song_end_time),
    ].filter((value) => value != null && value > 0);
    const durationSec = durationCandidates[0];
    let elapsedSec = elapsedCandidates[0];
    const remainingSec = remainingCandidates[0];
    const startAtSec = startAtCandidates[0];
    let endsAtSec = endAtCandidates[0];
    if (!endsAtSec && durationSec != null && startAtSec != null) {
        endsAtSec = startAtSec + durationSec;
    }
    if (elapsedSec == null && durationSec != null && remainingSec != null) {
        elapsedSec = Math.max(0, durationSec - remainingSec);
    }
    if (elapsedSec == null && durationSec != null && endsAtSec != null) {
        const now = Math.floor(Date.now() / 1000);
        const remaining = Math.max(0, endsAtSec - now);
        elapsedSec = Math.max(0, durationSec - remaining);
    }
    return {
        id: asNumber(songData?.song_id) ??
            asNumber(song?.song_id) ??
            asNumber(record.song_id) ??
            asNumber(record.id),
        title,
        artist,
        album: albumName,
        artUrl,
        durationSec,
        elapsedSec,
        endsAtSec,
    };
};
const clamp01 = (value) => {
    if (value <= 0)
        return 0;
    if (value >= 1)
        return 1;
    return value;
};
const remainingRatio = (track, nowSec) => {
    if (!track)
        return null;
    const duration = track.durationSec;
    if (duration == null || duration <= 0)
        return null;
    if (track.endsAtSec != null) {
        const remaining = Math.max(0, track.endsAtSec - nowSec);
        return clamp01(remaining / duration);
    }
    if (track.elapsedSec != null) {
        const remaining = Math.max(0, duration - track.elapsedSec);
        return clamp01(remaining / duration);
    }
    return null;
};
const remainingSeconds = (track, nowSec) => {
    if (!track)
        return null;
    if (track.endsAtSec != null)
        return Math.max(0, track.endsAtSec - nowSec);
    if (track.durationSec != null && track.elapsedSec != null) {
        return Math.max(0, track.durationSec - track.elapsedSec);
    }
    return null;
};
const formatRemaining = (seconds) => {
    const total = Math.max(0, Math.floor(seconds));
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${mins}:${String(secs).padStart(2, "0")}`;
};
const trackIdentity = (track) => {
    if (!track)
        return "";
    if (track.id != null)
        return `id:${track.id}`;
    return `${track.title}|${track.album || ""}|${track.artist || ""}`.toLowerCase();
};
const eventSongs = (value) => {
    const record = asRecord(value);
    if (!record)
        return [];
    const songs = asArray(record.songs);
    return songs ?? [];
};
const scheduleSongs = (value) => {
    const arr = asArray(value);
    if (!arr)
        return [];
    return arr.flatMap((event) => eventSongs(event));
};
const orderedSongs = (songs) => {
    return [...songs].sort((a, b) => {
        const left = asRecord(a);
        const right = asRecord(b);
        const lpos = asNumber(left?.entry_position);
        const rpos = asNumber(right?.entry_position);
        if (lpos != null && rpos != null)
            return lpos - rpos;
        if (lpos != null)
            return -1;
        if (rpos != null)
            return 1;
        return 0;
    });
};
const parseNowPlaying = (payload) => {
    const parseFromEvent = (eventValue) => {
        const event = asRecord(eventValue);
        if (!event)
            return null;
        const songs = orderedSongs(eventSongs(event));
        for (const song of songs) {
            const parsed = parseTrack(song);
            if (!parsed)
                continue;
            const eventStart = asNumber(event.start_actual) ??
                asNumber(event.start) ??
                asNumber(event.start_time) ??
                asNumber(event.start_timestamp);
            const eventEnd = asNumber(event.end) ??
                asNumber(event.end_time) ??
                asNumber(event.end_timestamp);
            const eventLength = asNumber(event.length);
            const eventDuration = eventLength != null && eventLength > 0
                ? eventLength
                : eventStart != null && eventEnd != null && eventEnd > eventStart
                    ? eventEnd - eventStart
                    : undefined;
            // Prefer server event timing for progress baseline; track length can differ slightly.
            const durationSec = eventDuration ?? parsed.durationSec;
            const endsAtSec = (eventEnd ?? parsed.endsAtSec) != null ? (eventEnd ?? parsed.endsAtSec) + STREAM_LATENCY_COMPENSATION_SEC : undefined;
            let elapsedSec = parsed.elapsedSec;
            if (eventStart != null) {
                const now = Math.floor(Date.now() / 1000);
                elapsedSec = Math.max(0, now - (eventStart + STREAM_LATENCY_COMPENSATION_SEC));
            }
            if (elapsedSec == null && durationSec != null && endsAtSec != null) {
                const now = Math.floor(Date.now() / 1000);
                elapsedSec = Math.max(0, durationSec - Math.max(0, endsAtSec - now));
            }
            return {
                ...parsed,
                durationSec,
                elapsedSec,
                endsAtSec,
            };
        }
        return null;
    };
    const current = parseFromEvent(payload.sched_current);
    if (current)
        return current;
    const station = asRecord(payload.station);
    return parseFromEvent(station?.sched_current);
};
const parseUpNext = (payload, nowPlaying) => {
    const output = [];
    const seen = new Set();
    const nowKey = nowPlaying?.id != null
        ? `id:${nowPlaying.id}`
        : `${(nowPlaying?.title || "").toLowerCase().trim()}|${(nowPlaying?.artist || "").toLowerCase().trim()}`;
    const pushSong = (rawSong) => {
        const parsed = parseTrack(rawSong);
        if (!parsed)
            return false;
        const key = parsed.id != null
            ? `id:${parsed.id}`
            : `${parsed.title.toLowerCase().trim()}|${(parsed.artist || "").toLowerCase().trim()}`;
        if (!key || seen.has(key) || key === nowKey)
            return false;
        seen.add(key);
        output.push(parsed);
        return output.length >= 3;
    };
    for (const song of scheduleSongs(payload.sched_next)) {
        if (pushSong(song))
            return output;
    }
    const station = asRecord(payload.station);
    for (const song of scheduleSongs(station?.sched_next)) {
        if (pushSong(song))
            return output;
    }
    return output;
};
const readNumber = (key, fallback) => {
    try {
        const raw = window.localStorage.getItem(key);
        if (raw == null)
            return fallback;
        const parsed = Number(raw);
        return Number.isFinite(parsed) ? parsed : fallback;
    }
    catch {
        return fallback;
    }
};
const persist = (key, value) => {
    try {
        window.localStorage.setItem(key, value);
    }
    catch {
        // ignore
    }
};
const isRainwaveUrl = (url) => {
    const text = (url || "").toLowerCase();
    return text.includes("rainwave.cc") || text.includes("relay.rainwave.cc");
};
const mediaCompetition = {
    patched: false,
    originalPlay: null,
    originalPause: null,
    activeNonRainwave: new Set(),
};
const normalizeMediaUrl = (element) => {
    return `${element.currentSrc || element.src || ""}`;
};
const cleanupCompetingMediaSet = () => {
    for (const media of Array.from(mediaCompetition.activeNonRainwave)) {
        if (media.paused || media.ended) {
            mediaCompetition.activeNonRainwave.delete(media);
        }
    }
};
const hasCompetingMediaPlaying = () => {
    cleanupCompetingMediaSet();
    return mediaCompetition.activeNonRainwave.size > 0;
};
const attachMediaCompetitionHooks = () => {
    if (mediaCompetition.patched)
        return;
    mediaCompetition.patched = true;
    mediaCompetition.originalPlay = HTMLMediaElement.prototype.play;
    mediaCompetition.originalPause = HTMLMediaElement.prototype.pause;
    HTMLMediaElement.prototype.play = function patchedPlay() {
        const playResult = mediaCompetition.originalPlay?.call(this) ?? Promise.resolve();
        Promise.resolve(playResult)
            .then(() => {
            const src = normalizeMediaUrl(this);
            if (!isRainwaveUrl(src) && !this.paused && !this.ended) {
                mediaCompetition.activeNonRainwave.add(this);
                if (playerStore.isPlaying) {
                    void playerStop();
                    playerStore.playError = "RainWave paused because another audio source is active.";
                    notifyPlayer();
                }
            }
        })
            .catch(() => {
            // ignore
        });
        return playResult;
    };
    HTMLMediaElement.prototype.pause = function patchedPause() {
        mediaCompetition.activeNonRainwave.delete(this);
        mediaCompetition.originalPause?.call(this);
    };
};
const playerStore = {
    audio: null,
    stationId: readNumber(STORAGE_KEY_STATION, 1),
    isPlaying: false,
    resolvingStream: false,
    playError: "",
    streamUrlsByStation: new Map(),
    playSeq: 0,
    volume: Math.max(0, Math.min(1, readNumber(STORAGE_KEY_VOLUME, 0.7))),
    listeners: new Set(),
};
const ensurePlayerAudio = () => {
    if (!playerStore.audio) {
        const audio = new Audio();
        audio.preload = "none";
        audio.volume = playerStore.volume;
        audio.addEventListener("play", () => {
            playerStore.isPlaying = true;
            notifyPlayer();
        });
        audio.addEventListener("pause", () => {
            playerStore.isPlaying = false;
            notifyPlayer();
        });
        audio.addEventListener("error", () => {
            playerStore.isPlaying = false;
            notifyPlayer();
        });
        playerStore.audio = audio;
    }
    return playerStore.audio;
};
const notifyPlayer = () => {
    for (const listener of playerStore.listeners)
        listener();
};
const playerSnapshot = () => ({
    stationId: playerStore.stationId,
    isPlaying: playerStore.isPlaying,
    resolvingStream: playerStore.resolvingStream,
    playError: playerStore.playError,
    volume: playerStore.volume,
});
const subscribePlayer = (listener) => {
    playerStore.listeners.add(listener);
    return () => playerStore.listeners.delete(listener);
};
const playerSetStation = (sid) => {
    playerStore.stationId = sid;
    persist(STORAGE_KEY_STATION, String(sid));
    notifyPlayer();
    if (playerStore.isPlaying) {
        void playerPlay();
    }
};
const playerSetVolume = (volume) => {
    const next = Math.max(0, Math.min(1, volume));
    playerStore.volume = next;
    persist(STORAGE_KEY_VOLUME, String(next));
    const audio = ensurePlayerAudio();
    audio.volume = next;
    notifyPlayer();
};
const playerStop = () => {
    playerStore.playSeq += 1;
    const audio = ensurePlayerAudio();
    audio.pause();
    audio.currentTime = 0;
    audio.src = "";
    playerStore.resolvingStream = false;
    playerStore.isPlaying = false;
    playerStore.playError = "";
    notifyPlayer();
};
const resolveStreamUrls = async (sid) => {
    const cached = playerStore.streamUrlsByStation.get(sid);
    if (cached && cached.length > 0)
        return cached;
    const response = await getStreamCandidates(sid);
    const urls = Array.isArray(response.urls)
        ? response.urls.filter((url) => typeof url === "string" && url.trim().length > 0)
        : [];
    if (urls.length > 0) {
        playerStore.streamUrlsByStation.set(sid, urls);
        return urls;
    }
    if (!response.ok) {
        throw new Error(response.error || "No stream source found.");
    }
    throw new Error("No stream source found.");
};
const playerPlay = async () => {
    attachMediaCompetitionHooks();
    if (hasCompetingMediaPlaying()) {
        playerStore.playError = "RainWave blocked: ThemeDeck or another audio source is currently playing.";
        notifyPlayer();
        return false;
    }
    const seq = ++playerStore.playSeq;
    const sid = playerStore.stationId;
    playerStore.playError = "";
    playerStore.resolvingStream = true;
    notifyPlayer();
    let urls = [];
    try {
        urls = await resolveStreamUrls(sid);
    }
    catch (error) {
        if (seq !== playerStore.playSeq)
            return false;
        playerStore.resolvingStream = false;
        playerStore.isPlaying = false;
        playerStore.playError = error instanceof Error ? error.message : String(error);
        notifyPlayer();
        return false;
    }
    if (seq !== playerStore.playSeq)
        return false;
    playerStore.resolvingStream = false;
    notifyPlayer();
    let lastError = "";
    const audio = ensurePlayerAudio();
    for (const url of urls) {
        if (seq !== playerStore.playSeq)
            return false;
        try {
            audio.pause();
            audio.src = url;
            audio.volume = playerStore.volume;
            audio.load();
            await audio.play();
            if (seq !== playerStore.playSeq)
                return false;
            playerStore.playError = "";
            playerStore.isPlaying = true;
            notifyPlayer();
            return true;
        }
        catch (error) {
            if (seq !== playerStore.playSeq)
                return false;
            lastError = error instanceof Error ? error.message : String(error);
        }
    }
    if (seq === playerStore.playSeq) {
        playerStore.isPlaying = false;
        playerStore.playError = lastError || "Could not start stream.";
        notifyPlayer();
    }
    return false;
};
function RainWavePanel() {
    const [snapshot, setSnapshot] = SP_REACT.useState(() => playerSnapshot());
    const [clockSec, setClockSec] = SP_REACT.useState(() => Math.floor(Date.now() / 1000));
    const [selectedStationId, setSelectedStationId] = SP_REACT.useState(() => playerSnapshot().stationId);
    const [channels, setChannels] = SP_REACT.useState(() => Object.fromEntries(STATIONS.map((station) => [
        station.id,
        { nowPlaying: null, upcoming: [], infoError: "" },
    ])));
    const [artMap, setArtMap] = SP_REACT.useState({});
    const [trackArtMap, setTrackArtMap] = SP_REACT.useState({});
    const artMapRef = SP_REACT.useRef({});
    const trackArtMapRef = SP_REACT.useRef({});
    const stationRefs = SP_REACT.useRef({});
    const nowPlayingHoldRef = SP_REACT.useRef({});
    SP_REACT.useEffect(() => {
        attachMediaCompetitionHooks();
        ensurePlayerAudio();
        return subscribePlayer(() => setSnapshot(playerSnapshot()));
    }, []);
    SP_REACT.useEffect(() => {
        setSelectedStationId(snapshot.stationId);
    }, [snapshot.stationId]);
    SP_REACT.useEffect(() => {
        const timer = window.setInterval(() => setClockSec(Math.floor(Date.now() / 1000)), 1000);
        return () => window.clearInterval(timer);
    }, []);
    SP_REACT.useEffect(() => {
        let cancelled = false;
        const loadAllStationInfo = async () => {
            const results = await Promise.all(STATIONS.map(async (station) => {
                try {
                    const response = await getStationInfo(station.id);
                    const payload = response.payload ?? {};
                    const current = parseNowPlaying(payload);
                    const upcoming = parseUpNext(payload, current);
                    return {
                        id: station.id,
                        data: {
                            nowPlaying: current,
                            upcoming,
                            infoError: response.ok ? "" : response.error || "Metadata request failed.",
                        },
                    };
                }
                catch (error) {
                    return {
                        id: station.id,
                        data: {
                            nowPlaying: null,
                            upcoming: [],
                            infoError: error instanceof Error ? error.message : String(error),
                        },
                    };
                }
            }));
            if (cancelled)
                return;
            setChannels((prev) => {
                const next = { ...prev };
                const nowSec = Math.floor(Date.now() / 1000);
                for (const result of results) {
                    const incomingNow = result.data.nowPlaying;
                    const prevNow = prev[result.id]?.nowPlaying ?? null;
                    const hold = nowPlayingHoldRef.current[result.id];
                    let visibleNow = incomingNow;
                    if (hold) {
                        if (nowSec >= hold.releaseAt) {
                            delete nowPlayingHoldRef.current[result.id];
                            visibleNow = hold.target ?? incomingNow;
                        }
                        else {
                            if (incomingNow && trackIdentity(incomingNow) !== trackIdentity(hold.display)) {
                                hold.target = incomingNow;
                            }
                            visibleNow = hold.display;
                        }
                    }
                    else if (prevNow && incomingNow && trackIdentity(prevNow) !== trackIdentity(incomingNow)) {
                        nowPlayingHoldRef.current[result.id] = {
                            display: prevNow,
                            target: incomingNow,
                            releaseAt: nowSec + METADATA_TRANSITION_DELAY_SEC,
                        };
                        visibleNow = prevNow;
                    }
                    next[result.id] = {
                        ...result.data,
                        nowPlaying: visibleNow,
                    };
                }
                return next;
            });
        };
        void loadAllStationInfo();
        const interval = window.setInterval(() => void loadAllStationInfo(), 3000);
        return () => {
            cancelled = true;
            window.clearInterval(interval);
        };
    }, []);
    const trackKey = (track) => track ? `${track.title}|${track.album || ""}|${track.artist || ""}` : "";
    SP_REACT.useEffect(() => {
        let cancelled = false;
        const artTargets = new Set();
        for (const station of STATIONS) {
            const data = channels[station.id];
            if (!data)
                continue;
            if (data.nowPlaying?.artUrl)
                artTargets.add(data.nowPlaying.artUrl);
            for (const track of data.upcoming) {
                if (track.artUrl)
                    artTargets.add(track.artUrl);
            }
        }
        const unresolved = Array.from(artTargets).filter((url) => !artMap[url]);
        if (unresolved.length === 0)
            return;
        const resolveAll = async () => {
            const updates = {};
            for (const url of unresolved) {
                try {
                    const result = await resolveAlbumArt(url);
                    if (cancelled)
                        return;
                    if (result.ok && result.data) {
                        const binary = window.atob(result.data);
                        const buffer = new Uint8Array(binary.length);
                        for (let i = 0; i < binary.length; i += 1)
                            buffer[i] = binary.charCodeAt(i);
                        const blob = new Blob([buffer], { type: result.mime || "image/jpeg" });
                        updates[url] = URL.createObjectURL(blob);
                    }
                }
                catch {
                    // ignore
                }
            }
            if (cancelled)
                return;
            if (Object.keys(updates).length > 0) {
                setArtMap((prev) => ({ ...prev, ...updates }));
            }
        };
        void resolveAll();
        return () => {
            cancelled = true;
        };
    }, [channels, artMap]);
    SP_REACT.useEffect(() => {
        let cancelled = false;
        const tracks = [];
        for (const station of STATIONS) {
            const data = channels[station.id];
            if (!data)
                continue;
            if (data.nowPlaying)
                tracks.push(data.nowPlaying);
            tracks.push(...data.upcoming);
        }
        const unresolved = tracks.filter((track) => {
            const key = trackKey(track);
            return key && !trackArtMap[key];
        });
        if (unresolved.length === 0)
            return;
        const toBlobUrl = (b64, mime) => {
            const binary = window.atob(b64);
            const buffer = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i += 1)
                buffer[i] = binary.charCodeAt(i);
            const blob = new Blob([buffer], { type: mime || "image/jpeg" });
            return URL.createObjectURL(blob);
        };
        const resolveByMetadata = async () => {
            const updates = {};
            for (const track of unresolved) {
                const key = trackKey(track);
                if (!key || updates[key] || trackArtMap[key])
                    continue;
                try {
                    let resolved = null;
                    if (track.artUrl) {
                        const direct = await resolveAlbumArt(track.artUrl);
                        if (cancelled)
                            return;
                        if (direct.ok && direct.data)
                            resolved = toBlobUrl(direct.data, direct.mime);
                    }
                    if (!resolved) {
                        const fallback = await lookupAlbumArt(track.artist || "", track.album || "", track.title);
                        if (cancelled)
                            return;
                        if (fallback.ok && fallback.data)
                            resolved = toBlobUrl(fallback.data, fallback.mime);
                    }
                    if (resolved)
                        updates[key] = resolved;
                }
                catch {
                    // ignore
                }
            }
            if (cancelled)
                return;
            if (Object.keys(updates).length > 0)
                setTrackArtMap((prev) => ({ ...prev, ...updates }));
        };
        void resolveByMetadata();
        return () => {
            cancelled = true;
        };
    }, [channels, trackArtMap]);
    SP_REACT.useEffect(() => {
        artMapRef.current = artMap;
    }, [artMap]);
    SP_REACT.useEffect(() => {
        trackArtMapRef.current = trackArtMap;
    }, [trackArtMap]);
    SP_REACT.useEffect(() => {
        return () => {
            for (const blobUrl of Object.values(artMapRef.current)) {
                try {
                    URL.revokeObjectURL(blobUrl);
                }
                catch {
                    // ignore
                }
            }
            for (const blobUrl of Object.values(trackArtMapRef.current)) {
                try {
                    URL.revokeObjectURL(blobUrl);
                }
                catch {
                    // ignore
                }
            }
        };
    }, []);
    SP_REACT.useEffect(() => {
        const node = stationRefs.current[snapshot.stationId];
        if (!node)
            return;
        node.scrollIntoView({ block: "start", behavior: "smooth" });
    }, [snapshot.stationId]);
    return (window.SP_REACT.createElement("div", { style: { width: "100%", margin: 0, padding: 0 } },
        window.SP_REACT.createElement("div", { style: {
                width: "100%",
                boxSizing: "border-box",
                borderRadius: 14,
                padding: "10px 10px 0 10px",
                background: "linear-gradient(155deg, #0f172a 0%, #1f2937 45%, #111827 100%)",
                color: "#f9fafb",
            } },
            snapshot.playError ? window.SP_REACT.createElement("div", { style: { color: "#fca5a5", marginBottom: 10 } }, snapshot.playError) : null,
            window.SP_REACT.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 6, marginBottom: 0, paddingBottom: 0 } }, STATIONS.map((station) => {
                const channel = channels[station.id] ?? { nowPlaying: null, upcoming: [], infoError: "" };
                const isActive = station.id === snapshot.stationId;
                const isSelected = station.id === selectedStationId;
                const isPlayingThis = snapshot.isPlaying && snapshot.stationId === station.id;
                const now = channel.nowPlaying;
                const nowArt = now?.artUrl && (trackArtMap[trackKey(now)] ?? artMap[now.artUrl] ?? now.artUrl);
                const nowRemainingRatio = remainingRatio(now, clockSec);
                const nowRemainingSec = remainingSeconds(now, clockSec);
                return (window.SP_REACT.createElement(DFL.Focusable, { key: station.id, ref: (node) => {
                        stationRefs.current[station.id] = node;
                    }, onGamepadFocus: () => {
                        setSelectedStationId(station.id);
                        stationRefs.current[station.id]?.scrollIntoView({ block: "start", behavior: "smooth" });
                    }, onOKButton: (event) => {
                        event?.preventDefault?.();
                        event?.stopPropagation?.();
                        const sameStation = snapshot.stationId === station.id;
                        if (sameStation && snapshot.isPlaying)
                            return;
                        playerSetStation(station.id);
                        void playerPlay();
                    }, onCancelButton: (event) => {
                        event?.preventDefault?.();
                        event?.stopPropagation?.();
                        playerStop();
                    }, style: {
                        border: isActive ? "1px solid rgba(34,197,94,0.6)" : "1px solid rgba(255,255,255,0.16)",
                        boxShadow: isSelected ? "0 0 0 2px rgba(148,163,184,0.45)" : "none",
                        borderRadius: 10,
                        padding: 10,
                        background: isActive ? "rgba(34,197,94,0.08)" : "rgba(255,255,255,0.04)",
                    } },
                    window.SP_REACT.createElement("div", { role: "button", tabIndex: 0, style: {
                            display: "grid",
                            gridTemplateColumns: "84px 1fr",
                            gap: 10,
                            width: "100%",
                            textAlign: "left",
                            border: "none",
                            padding: 0,
                            background: "transparent",
                            color: "inherit",
                            cursor: "pointer",
                        }, onClick: () => {
                            setSelectedStationId(station.id);
                            const sameStation = snapshot.stationId === station.id;
                            if (sameStation && snapshot.isPlaying)
                                return;
                            playerSetStation(station.id);
                            void playerPlay();
                        }, onKeyDown: (event) => {
                            if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                setSelectedStationId(station.id);
                                const sameStation = snapshot.stationId === station.id;
                                if (sameStation && snapshot.isPlaying)
                                    return;
                                playerSetStation(station.id);
                                void playerPlay();
                            }
                        } },
                        window.SP_REACT.createElement("div", null,
                            nowArt ? (window.SP_REACT.createElement("img", { src: nowArt, alt: `${station.label} album art`, style: { width: 84, height: 84, objectFit: "cover", borderRadius: 8, display: "block" } })) : (window.SP_REACT.createElement("div", { style: {
                                    width: 84,
                                    height: 84,
                                    borderRadius: 8,
                                    background: "rgba(255,255,255,0.12)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: 11,
                                    opacity: 0.8,
                                } }, "No Art")),
                            isPlayingThis && nowRemainingSec != null ? (window.SP_REACT.createElement("div", { style: { marginTop: 6, fontSize: 14, opacity: 0.92, textAlign: "center" } }, formatRemaining(nowRemainingSec))) : null),
                        window.SP_REACT.createElement("div", { style: { minWidth: 0 } },
                            window.SP_REACT.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 4 } },
                                window.SP_REACT.createElement("div", { style: { fontWeight: 800 } }, station.label),
                                window.SP_REACT.createElement("button", { type: "button", style: {
                                        border: "1px solid rgba(255,255,255,0.22)",
                                        borderRadius: 8,
                                        padding: "4px 8px",
                                        fontSize: 12,
                                        fontWeight: 700,
                                        background: isPlayingThis ? "rgba(239,68,68,0.25)" : "rgba(34,197,94,0.2)",
                                        color: "#f9fafb",
                                        cursor: "pointer",
                                    }, onClick: (event) => {
                                        event.stopPropagation();
                                        if (isPlayingThis) {
                                            void playerStop();
                                            return;
                                        }
                                        playerSetStation(station.id);
                                        void playerPlay();
                                    } }, isPlayingThis ? "Stop (B)" : "Play (A)")),
                            isActive ? (window.SP_REACT.createElement("div", { style: { fontSize: 12, opacity: 0.78, marginBottom: 4 } }, "Now Playing")) : null,
                            channel.infoError ? (window.SP_REACT.createElement("div", { style: { color: "#fca5a5", fontSize: 12 } }, channel.infoError)) : now ? (window.SP_REACT.createElement(window.SP_REACT.Fragment, null,
                                window.SP_REACT.createElement("div", { style: { fontWeight: 700, lineHeight: 1.25 } }, now.title),
                                window.SP_REACT.createElement("div", { style: { opacity: 0.74, fontSize: 12 } }, now.album || "Album unavailable"),
                                window.SP_REACT.createElement("div", { style: { opacity: 0.9, fontSize: 13 } }, now.artist || "Artist unavailable"),
                                nowRemainingRatio != null ? (window.SP_REACT.createElement("div", { style: { marginTop: 6, height: 4, borderRadius: 9999, background: "rgba(255,255,255,0.16)" } },
                                    window.SP_REACT.createElement("div", { style: {
                                            width: `${Math.round(nowRemainingRatio * 100)}%`,
                                            height: "100%",
                                            borderRadius: 9999,
                                            background: "linear-gradient(90deg, #ef4444 0%, #f59e0b 55%, #22c55e 100%)",
                                            transition: "width 1s linear",
                                        } }))) : null)) : (window.SP_REACT.createElement("div", { style: { opacity: 0.82 } }, "Loading track info...")))),
                    isActive ? (window.SP_REACT.createElement("div", { style: { marginTop: 8 } },
                        window.SP_REACT.createElement("div", { style: { fontWeight: 700, marginBottom: 6 } }, "Up Next"),
                        channel.upcoming.length === 0 ? (window.SP_REACT.createElement("div", { style: { opacity: 0.84 } }, "No upcoming tracks listed.")) : (window.SP_REACT.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 6 } }, channel.upcoming.map((track, idx) => (window.SP_REACT.createElement("div", { key: `${station.id}-${track.title}-${idx}`, style: { display: "grid", gridTemplateColumns: "40px 1fr", gap: 8 } },
                            track.artUrl ? (window.SP_REACT.createElement("img", { src: trackArtMap[trackKey(track)] ?? artMap[track.artUrl] ?? track.artUrl, alt: `Upcoming album art ${idx + 1}`, style: { width: 40, height: 40, objectFit: "cover", borderRadius: 6, display: "block" } })) : (window.SP_REACT.createElement("div", { style: { width: 40, height: 40, borderRadius: 6, background: "rgba(255,255,255,0.1)" } })),
                            window.SP_REACT.createElement("div", { style: { minWidth: 0 } },
                                window.SP_REACT.createElement("div", { style: { fontWeight: 700, lineHeight: 1.2 } }, track.title),
                                window.SP_REACT.createElement("div", { style: { opacity: 0.74, fontSize: 12 } }, track.album || "Album unavailable"),
                                window.SP_REACT.createElement("div", { style: { opacity: 0.9, fontSize: 13 } }, track.artist || "Artist unavailable"))))))))) : null));
            })),
            window.SP_REACT.createElement("div", { style: { marginTop: 10, padding: "4px 2px 10px 2px" } },
                window.SP_REACT.createElement("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 12, opacity: 0.88, marginBottom: 6 } },
                    window.SP_REACT.createElement("span", null, "Volume"),
                    window.SP_REACT.createElement("span", null,
                        Math.round(snapshot.volume * 100),
                        "%")),
                window.SP_REACT.createElement("input", { type: "range", min: 0, max: 100, step: 1, value: Math.round(snapshot.volume * 100), onChange: (event) => {
                        const next = Number(event.target.value) / 100;
                        playerSetVolume(next);
                    }, style: { width: "100%" } })))));
}
var index = definePlugin(() => {
    attachMediaCompetitionHooks();
    return {
        name: "RainWave Buddy",
        title: window.SP_REACT.createElement("div", { className: DFL.staticClasses.Title }, "RainWave Buddy"),
        icon: window.SP_REACT.createElement(FaBroadcastTower, null),
        content: window.SP_REACT.createElement(RainWavePanel, null),
    };
});

export { index as default };
//# sourceMappingURL=index.js.map
