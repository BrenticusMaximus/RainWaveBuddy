import { callable, definePlugin } from "@decky/api";
import { Focusable, staticClasses } from "@decky/ui";
import { useEffect, useRef, useState } from "react";
import { FaBroadcastTower } from "react-icons/fa";

type RainwaveInfoResult = Record<string, unknown>;

type StationInfoResponse = {
  ok: boolean;
  error?: string;
  payload?: RainwaveInfoResult;
};

type StreamCandidatesResponse = {
  ok: boolean;
  error?: string;
  urls?: string[];
};
type ArtResolveResponse = {
  ok: boolean;
  error?: string;
  data?: string;
  mime?: string;
};
type ArtLookupResponse = {
  ok: boolean;
  error?: string;
  data?: string;
  mime?: string;
};

type TrackInfo = {
  id?: number;
  title: string;
  artist?: string;
  album?: string;
  artUrl?: string;
  durationSec?: number;
  elapsedSec?: number;
  endsAtSec?: number;
};

type Station = {
  id: number;
  label: string;
};

type PlayerSnapshot = {
  stationId: number;
  isPlaying: boolean;
  resolvingStream: boolean;
  playError: string;
  volume: number;
};
type ChannelData = {
  nowPlaying: TrackInfo | null;
  upcoming: TrackInfo[];
  infoError: string;
};

const STATIONS: Station[] = [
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

const getStationInfo = callable<[sid: number], StationInfoResponse>("get_station_info");
const getStreamCandidates = callable<[sid: number], StreamCandidatesResponse>("get_stream_candidates");
const resolveAlbumArt = callable<[sourceUrl: string], ArtResolveResponse>("resolve_album_art");
const lookupAlbumArt = callable<[artist: string, album: string, title: string], ArtLookupResponse>("lookup_album_art");

const asRecord = (value: unknown): Record<string, unknown> | null => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
};

const asRecordLoose = (value: unknown): Record<string, unknown> | null => {
  const direct = asRecord(value);
  if (direct) return direct;
  const arr = asArray(value);
  if (!arr || arr.length === 0) return null;
  for (const item of arr) {
    const record = asRecord(item);
    if (record) return record;
  }
  return null;
};

const asArray = (value: unknown): unknown[] | null => {
  return Array.isArray(value) ? value : null;
};

const asNumber = (value: unknown): number | undefined => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
};

const firstString = (...values: unknown[]): string | undefined => {
  for (const value of values) {
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed.length > 0) return trimmed;
    }
  }
  return undefined;
};

const toAbsoluteRainwaveUrl = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;
  const text = value.trim();
  if (!text) return undefined;
  let url = text;
  if (url.startsWith("//")) url = `https:${url}`;
  else if (url.startsWith("/")) url = `https://rainwave.cc${url}`;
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

const nameFromEntity = (value: unknown): string | undefined => {
  const record = asRecord(value);
  if (!record) return undefined;
  return firstString(record.name, record.title, record.artist_name, record.album_name);
};

const firstAlbumArtFromAlbums = (value: unknown): string | undefined => {
  const arr = asArray(value);
  if (!arr || arr.length === 0) return undefined;
  for (const item of arr) {
    const album = asRecord(item);
    if (!album) continue;
    const art = toAbsoluteRainwaveUrl(
      firstString(album.album_art, album.album_art_url, album.art, album.art_url, album.cover, album.cover_url)
    );
    if (art) return art;
  }
  return undefined;
};

const parseArtistNames = (value: unknown): string | undefined => {
  const arr = asArray(value);
  if (arr) {
    const names = arr
      .map((item) => nameFromEntity(item))
      .filter((name): name is string => Boolean(name));
    if (names.length === 0) return undefined;
    return Array.from(new Set(names)).join(", ");
  }

  const one = nameFromEntity(value);
  if (one) return one;

  if (typeof value === "string") {
    const text = value.trim();
    if (!text) return undefined;
    // Ignore parse/debug strings that look like serialized objects.
    if (text.includes("{") || text.includes("id")) return undefined;
    return text;
  }

  return undefined;
};

const parseAlbumName = (value: unknown): string | undefined => {
  const arr = asArray(value);
  if (arr) {
    for (const item of arr) {
      const name = nameFromEntity(item);
      if (name) return name;
    }
    return undefined;
  }
  return nameFromEntity(value);
};

const parseTrack = (entry: unknown): TrackInfo | null => {
  const record = asRecordLoose(entry);
  if (!record) return null;

  const songData = asRecordLoose(record.song_data);
  const song = asRecordLoose(record.song);
  const album = asRecordLoose(record.album);

  const title = firstString(
    songData?.title,
    songData?.song_title,
    songData?.name,
    song?.title,
    song?.song_title,
    song?.name,
    record.title,
    record.song_title,
    record.name
  );

  if (!title) return null;

  const artist = firstString(
    songData?.artist,
    songData?.artist_name,
    parseArtistNames(songData?.artists),
    song?.artist,
    song?.artist_name,
    parseArtistNames(song?.artists),
    record.artist,
    record.artist_name,
    parseArtistNames(record.artists)
  );

  const albumName = firstString(
    songData?.album,
    songData?.album_name,
    parseAlbumName(songData?.albums),
    song?.album,
    song?.album_name,
    parseAlbumName(song?.albums),
    record.album,
    record.album_name,
    parseAlbumName(record.albums),
    album?.name,
    album?.title
  );

  const artUrl = toAbsoluteRainwaveUrl(
    firstString(
      songData?.album_art,
      songData?.album_art_url,
      songData?.art,
      songData?.art_url,
      firstAlbumArtFromAlbums(songData?.albums),
      firstAlbumArtFromAlbums(songData?.album),
      song?.album_art,
      song?.album_art_url,
      song?.art,
      song?.art_url,
      firstAlbumArtFromAlbums(song?.albums),
      firstAlbumArtFromAlbums(song?.album),
      firstAlbumArtFromAlbums(record.albums),
      record.album_art,
      record.album_art_url,
      record.art,
      record.art_url,
      record.image,
      record.image_url,
      record.icon,
      record.icon_url,
      record.cover,
      record.cover_url,
      album?.album_art,
      album?.album_art_url,
      album?.art,
      album?.art_url,
      album?.image,
      album?.image_url
    )
  );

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
  ].filter((value): value is number => value != null && value > 0);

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
  ].filter((value): value is number => value != null && value >= 0);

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
  ].filter((value): value is number => value != null && value >= 0);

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
  ].filter((value): value is number => value != null && value > 0);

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
  ].filter((value): value is number => value != null && value > 0);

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
    id:
      asNumber(songData?.song_id) ??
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

const clamp01 = (value: number): number => {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
};

const remainingRatio = (track: TrackInfo | null | undefined, nowSec: number): number | null => {
  if (!track) return null;
  const duration = track.durationSec;
  if (duration == null || duration <= 0) return null;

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

const remainingSeconds = (track: TrackInfo | null | undefined, nowSec: number): number | null => {
  if (!track) return null;
  if (track.endsAtSec != null) return Math.max(0, track.endsAtSec - nowSec);
  if (track.durationSec != null && track.elapsedSec != null) {
    return Math.max(0, track.durationSec - track.elapsedSec);
  }
  return null;
};

const formatRemaining = (seconds: number): string => {
  const total = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
};

const trackIdentity = (track: TrackInfo | null | undefined): string => {
  if (!track) return "";
  if (track.id != null) return `id:${track.id}`;
  return `${track.title}|${track.album || ""}|${track.artist || ""}`.toLowerCase();
};

const eventSongs = (value: unknown): unknown[] => {
  const record = asRecord(value);
  if (!record) return [];
  const songs = asArray(record.songs);
  return songs ?? [];
};

const scheduleSongs = (value: unknown): unknown[] => {
  const arr = asArray(value);
  if (!arr) return [];
  return arr.flatMap((event) => eventSongs(event));
};

const orderedSongs = (songs: unknown[]): unknown[] => {
  return [...songs].sort((a, b) => {
    const left = asRecord(a);
    const right = asRecord(b);
    const lpos = asNumber(left?.entry_position);
    const rpos = asNumber(right?.entry_position);
    if (lpos != null && rpos != null) return lpos - rpos;
    if (lpos != null) return -1;
    if (rpos != null) return 1;
    return 0;
  });
};

const parseNowPlaying = (payload: RainwaveInfoResult): TrackInfo | null => {
  const parseFromEvent = (eventValue: unknown): TrackInfo | null => {
    const event = asRecord(eventValue);
    if (!event) return null;
    const songs = orderedSongs(eventSongs(event));
    for (const song of songs) {
      const parsed = parseTrack(song);
      if (!parsed) continue;

      const eventStart =
        asNumber(event.start_actual) ??
        asNumber(event.start) ??
        asNumber(event.start_time) ??
        asNumber(event.start_timestamp);
      const eventEnd =
        asNumber(event.end) ??
        asNumber(event.end_time) ??
        asNumber(event.end_timestamp);
      const eventLength = asNumber(event.length);

      const eventDuration =
        eventLength != null && eventLength > 0
          ? eventLength
          : eventStart != null && eventEnd != null && eventEnd > eventStart
            ? eventEnd - eventStart
            : undefined;

      // Prefer server event timing for progress baseline; track length can differ slightly.
      const durationSec = eventDuration ?? parsed.durationSec;
      const endsAtSec = (eventEnd ?? parsed.endsAtSec) != null ? (eventEnd ?? parsed.endsAtSec)! + STREAM_LATENCY_COMPENSATION_SEC : undefined;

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
  if (current) return current;

  const station = asRecord(payload.station);
  return parseFromEvent(station?.sched_current);
};

const parseUpNext = (payload: RainwaveInfoResult, nowPlaying: TrackInfo | null): TrackInfo[] => {
  const output: TrackInfo[] = [];
  const seen = new Set<string>();
  const nowKey =
    nowPlaying?.id != null
      ? `id:${nowPlaying.id}`
      : `${(nowPlaying?.title || "").toLowerCase().trim()}|${(nowPlaying?.artist || "").toLowerCase().trim()}`;

  const pushSong = (rawSong: unknown): boolean => {
    const parsed = parseTrack(rawSong);
    if (!parsed) return false;
    const key =
      parsed.id != null
        ? `id:${parsed.id}`
        : `${parsed.title.toLowerCase().trim()}|${(parsed.artist || "").toLowerCase().trim()}`;
    if (!key || seen.has(key) || key === nowKey) return false;
    seen.add(key);
    output.push(parsed);
    return output.length >= 3;
  };

  for (const song of scheduleSongs(payload.sched_next)) {
    if (pushSong(song)) return output;
  }

  const station = asRecord(payload.station);
  for (const song of scheduleSongs(station?.sched_next)) {
    if (pushSong(song)) return output;
  }

  return output;
};

const readNumber = (key: string, fallback: number): number => {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw == null) return fallback;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const persist = (key: string, value: string): void => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore
  }
};

const isRainwaveUrl = (url: string): boolean => {
  const text = (url || "").toLowerCase();
  return text.includes("rainwave.cc") || text.includes("relay.rainwave.cc");
};

const mediaCompetition = {
  patched: false,
  originalPlay: null as ((this: HTMLMediaElement) => Promise<void>) | null,
  originalPause: null as ((this: HTMLMediaElement) => void) | null,
  activeNonRainwave: new Set<HTMLMediaElement>(),
};

const normalizeMediaUrl = (element: HTMLMediaElement): string => {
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
  if (mediaCompetition.patched) return;
  mediaCompetition.patched = true;

  mediaCompetition.originalPlay = HTMLMediaElement.prototype.play;
  mediaCompetition.originalPause = HTMLMediaElement.prototype.pause;

  HTMLMediaElement.prototype.play = function patchedPlay(this: HTMLMediaElement) {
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

  HTMLMediaElement.prototype.pause = function patchedPause(this: HTMLMediaElement) {
    mediaCompetition.activeNonRainwave.delete(this);
    mediaCompetition.originalPause?.call(this);
  };
};

const playerStore = {
  audio: null as HTMLAudioElement | null,
  stationId: readNumber(STORAGE_KEY_STATION, 1),
  isPlaying: false,
  resolvingStream: false,
  playError: "",
  streamUrlsByStation: new Map<number, string[]>(),
  playSeq: 0,
  volume: Math.max(0, Math.min(1, readNumber(STORAGE_KEY_VOLUME, 0.7))),
  listeners: new Set<() => void>(),
};

const ensurePlayerAudio = (): HTMLAudioElement => {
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
  for (const listener of playerStore.listeners) listener();
};

const playerSnapshot = (): PlayerSnapshot => ({
  stationId: playerStore.stationId,
  isPlaying: playerStore.isPlaying,
  resolvingStream: playerStore.resolvingStream,
  playError: playerStore.playError,
  volume: playerStore.volume,
});

const subscribePlayer = (listener: () => void): (() => void) => {
  playerStore.listeners.add(listener);
  return () => playerStore.listeners.delete(listener);
};

const playerSetStation = (sid: number) => {
  playerStore.stationId = sid;
  persist(STORAGE_KEY_STATION, String(sid));
  notifyPlayer();
  if (playerStore.isPlaying) {
    void playerPlay();
  }
};

const playerSetVolume = (volume: number) => {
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

const resolveStreamUrls = async (sid: number): Promise<string[]> => {
  const cached = playerStore.streamUrlsByStation.get(sid);
  if (cached && cached.length > 0) return cached;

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

const playerPlay = async (): Promise<boolean> => {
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

  let urls: string[] = [];
  try {
    urls = await resolveStreamUrls(sid);
  } catch (error) {
    if (seq !== playerStore.playSeq) return false;
    playerStore.resolvingStream = false;
    playerStore.isPlaying = false;
    playerStore.playError = error instanceof Error ? error.message : String(error);
    notifyPlayer();
    return false;
  }

  if (seq !== playerStore.playSeq) return false;

  playerStore.resolvingStream = false;
  notifyPlayer();

  let lastError = "";
  const audio = ensurePlayerAudio();
  for (const url of urls) {
    if (seq !== playerStore.playSeq) return false;
    try {
      audio.pause();
      audio.src = url;
      audio.volume = playerStore.volume;
      audio.load();
      await audio.play();
      if (seq !== playerStore.playSeq) return false;
      playerStore.playError = "";
      playerStore.isPlaying = true;
      notifyPlayer();
      return true;
    } catch (error) {
      if (seq !== playerStore.playSeq) return false;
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
  const [snapshot, setSnapshot] = useState<PlayerSnapshot>(() => playerSnapshot());
  const [clockSec, setClockSec] = useState<number>(() => Math.floor(Date.now() / 1000));
  const [selectedStationId, setSelectedStationId] = useState<number>(() => playerSnapshot().stationId);
  const [channels, setChannels] = useState<Record<number, ChannelData>>(() =>
    Object.fromEntries(
      STATIONS.map((station) => [
        station.id,
        { nowPlaying: null, upcoming: [], infoError: "" } satisfies ChannelData,
      ])
    )
  );
  const [artMap, setArtMap] = useState<Record<string, string>>({});
  const [trackArtMap, setTrackArtMap] = useState<Record<string, string>>({});
  const artMapRef = useRef<Record<string, string>>({});
  const trackArtMapRef = useRef<Record<string, string>>({});
  const stationRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const nowPlayingHoldRef = useRef<Record<number, { display: TrackInfo; target: TrackInfo | null; releaseAt: number }>>({});

  useEffect(() => {
    attachMediaCompetitionHooks();
    ensurePlayerAudio();
    return subscribePlayer(() => setSnapshot(playerSnapshot()));
  }, []);

  useEffect(() => {
    setSelectedStationId(snapshot.stationId);
  }, [snapshot.stationId]);

  useEffect(() => {
    const timer = window.setInterval(() => setClockSec(Math.floor(Date.now() / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadAllStationInfo = async () => {
      const results = await Promise.all(
        STATIONS.map(async (station) => {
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
              } satisfies ChannelData,
            };
          } catch (error) {
            return {
              id: station.id,
              data: {
                nowPlaying: null,
                upcoming: [],
                infoError: error instanceof Error ? error.message : String(error),
              } satisfies ChannelData,
            };
          }
        })
      );

      if (cancelled) return;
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
            } else {
              if (incomingNow && trackIdentity(incomingNow) !== trackIdentity(hold.display)) {
                hold.target = incomingNow;
              }
              visibleNow = hold.display;
            }
          } else if (prevNow && incomingNow && trackIdentity(prevNow) !== trackIdentity(incomingNow)) {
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

  const trackKey = (track: TrackInfo | null | undefined) =>
    track ? `${track.title}|${track.album || ""}|${track.artist || ""}` : "";

  useEffect(() => {
    let cancelled = false;
    const artTargets = new Set<string>();
    for (const station of STATIONS) {
      const data = channels[station.id];
      if (!data) continue;
      if (data.nowPlaying?.artUrl) artTargets.add(data.nowPlaying.artUrl);
      for (const track of data.upcoming) {
        if (track.artUrl) artTargets.add(track.artUrl);
      }
    }

    const unresolved = Array.from(artTargets).filter((url) => !artMap[url]);
    if (unresolved.length === 0) return;

    const resolveAll = async () => {
      const updates: Record<string, string> = {};
      for (const url of unresolved) {
        try {
          const result = await resolveAlbumArt(url);
          if (cancelled) return;
          if (result.ok && result.data) {
            const binary = window.atob(result.data);
            const buffer = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i += 1) buffer[i] = binary.charCodeAt(i);
            const blob = new Blob([buffer], { type: result.mime || "image/jpeg" });
            updates[url] = URL.createObjectURL(blob);
          }
        } catch {
          // ignore
        }
      }
      if (cancelled) return;
      if (Object.keys(updates).length > 0) {
        setArtMap((prev) => ({ ...prev, ...updates }));
      }
    };

    void resolveAll();
    return () => {
      cancelled = true;
    };
  }, [channels, artMap]);

  useEffect(() => {
    let cancelled = false;
    const tracks: TrackInfo[] = [];
    for (const station of STATIONS) {
      const data = channels[station.id];
      if (!data) continue;
      if (data.nowPlaying) tracks.push(data.nowPlaying);
      tracks.push(...data.upcoming);
    }

    const unresolved = tracks.filter((track) => {
      const key = trackKey(track);
      return key && !trackArtMap[key];
    });
    if (unresolved.length === 0) return;

    const toBlobUrl = (b64: string, mime?: string): string => {
      const binary = window.atob(b64);
      const buffer = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) buffer[i] = binary.charCodeAt(i);
      const blob = new Blob([buffer], { type: mime || "image/jpeg" });
      return URL.createObjectURL(blob);
    };

    const resolveByMetadata = async () => {
      const updates: Record<string, string> = {};
      for (const track of unresolved) {
        const key = trackKey(track);
        if (!key || updates[key] || trackArtMap[key]) continue;
        try {
          let resolved: string | null = null;
          if (track.artUrl) {
            const direct = await resolveAlbumArt(track.artUrl);
            if (cancelled) return;
            if (direct.ok && direct.data) resolved = toBlobUrl(direct.data, direct.mime);
          }
          if (!resolved) {
            const fallback = await lookupAlbumArt(track.artist || "", track.album || "", track.title);
            if (cancelled) return;
            if (fallback.ok && fallback.data) resolved = toBlobUrl(fallback.data, fallback.mime);
          }
          if (resolved) updates[key] = resolved;
        } catch {
          // ignore
        }
      }
      if (cancelled) return;
      if (Object.keys(updates).length > 0) setTrackArtMap((prev) => ({ ...prev, ...updates }));
    };

    void resolveByMetadata();
    return () => {
      cancelled = true;
    };
  }, [channels, trackArtMap]);

  useEffect(() => {
    artMapRef.current = artMap;
  }, [artMap]);

  useEffect(() => {
    trackArtMapRef.current = trackArtMap;
  }, [trackArtMap]);

  useEffect(() => {
    return () => {
      for (const blobUrl of Object.values(artMapRef.current)) {
        try {
          URL.revokeObjectURL(blobUrl);
        } catch {
          // ignore
        }
      }
      for (const blobUrl of Object.values(trackArtMapRef.current)) {
        try {
          URL.revokeObjectURL(blobUrl);
        } catch {
          // ignore
        }
      }
    };
  }, []);

  useEffect(() => {
    const node = stationRefs.current[snapshot.stationId];
    if (!node) return;
    node.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [snapshot.stationId]);

  return (
    <div style={{ width: "100%", margin: 0, padding: 0 }}>
      <div
        style={{
          width: "100%",
          boxSizing: "border-box",
          borderRadius: 14,
          padding: "10px 10px 0 10px",
          background: "linear-gradient(155deg, #0f172a 0%, #1f2937 45%, #111827 100%)",
          color: "#f9fafb",
        }}
      >
          {snapshot.playError ? <div style={{ color: "#fca5a5", marginBottom: 10 }}>{snapshot.playError}</div> : null}

          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 0, paddingBottom: 0 }}>
            {STATIONS.map((station) => {
              const channel = channels[station.id] ?? { nowPlaying: null, upcoming: [], infoError: "" };
              const isActive = station.id === snapshot.stationId;
              const isSelected = station.id === selectedStationId;
              const isPlayingThis = snapshot.isPlaying && snapshot.stationId === station.id;
              const now = channel.nowPlaying;
              const nowArt =
                now?.artUrl && (trackArtMap[trackKey(now)] ?? artMap[now.artUrl] ?? now.artUrl);
              const nowRemainingRatio = remainingRatio(now, clockSec);
              const nowRemainingSec = remainingSeconds(now, clockSec);

              return (
                <Focusable
                  key={station.id}
                  ref={(node: HTMLDivElement | null) => {
                    stationRefs.current[station.id] = node;
                  }}
                  onGamepadFocus={() => {
                    setSelectedStationId(station.id);
                    stationRefs.current[station.id]?.scrollIntoView({ block: "start", behavior: "smooth" });
                  }}
                  onOKButton={(event: any) => {
                    event?.preventDefault?.();
                    event?.stopPropagation?.();
                    const sameStation = snapshot.stationId === station.id;
                    if (sameStation && snapshot.isPlaying) return;
                    playerSetStation(station.id);
                    void playerPlay();
                  }}
                  onCancelButton={(event: any) => {
                    event?.preventDefault?.();
                    event?.stopPropagation?.();
                    playerStop();
                  }}
                  style={{
                    border: isActive ? "1px solid rgba(34,197,94,0.6)" : "1px solid rgba(255,255,255,0.16)",
                    boxShadow: isSelected ? "0 0 0 2px rgba(148,163,184,0.45)" : "none",
                    borderRadius: 10,
                    padding: 10,
                    background: isActive ? "rgba(34,197,94,0.08)" : "rgba(255,255,255,0.04)",
                  }}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    style={{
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
                    }}
                    onClick={() => {
                      setSelectedStationId(station.id);
                      const sameStation = snapshot.stationId === station.id;
                      if (sameStation && snapshot.isPlaying) return;
                      playerSetStation(station.id);
                      void playerPlay();
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelectedStationId(station.id);
                        const sameStation = snapshot.stationId === station.id;
                        if (sameStation && snapshot.isPlaying) return;
                        playerSetStation(station.id);
                        void playerPlay();
                      }
                    }}
                  >
                    <div>
                      {nowArt ? (
                        <img
                          src={nowArt}
                          alt={`${station.label} album art`}
                          style={{ width: 84, height: 84, objectFit: "cover", borderRadius: 8, display: "block" }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 84,
                            height: 84,
                            borderRadius: 8,
                            background: "rgba(255,255,255,0.12)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 11,
                            opacity: 0.8,
                          }}
                        >
                          No Art
                        </div>
                      )}
                      {isPlayingThis && nowRemainingSec != null ? (
                        <div style={{ marginTop: 6, fontSize: 14, opacity: 0.92, textAlign: "center" }}>
                          {formatRemaining(nowRemainingSec)}
                        </div>
                      ) : null}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 4 }}>
                        <div style={{ fontWeight: 800 }}>{station.label}</div>
                        <button
                          type="button"
                          style={{
                            border: "1px solid rgba(255,255,255,0.22)",
                            borderRadius: 8,
                            padding: "4px 8px",
                            fontSize: 12,
                            fontWeight: 700,
                            background: isPlayingThis ? "rgba(239,68,68,0.25)" : "rgba(34,197,94,0.2)",
                            color: "#f9fafb",
                            cursor: "pointer",
                          }}
                          onClick={(event) => {
                            event.stopPropagation();
                            if (isPlayingThis) {
                              void playerStop();
                              return;
                            }
                            playerSetStation(station.id);
                            void playerPlay();
                          }}
                        >
                          {isPlayingThis ? "Stop (B)" : "Play (A)"}
                        </button>
                      </div>
                      {isActive ? (
                        <div style={{ fontSize: 12, opacity: 0.78, marginBottom: 4 }}>Now Playing</div>
                      ) : null}
                      {channel.infoError ? (
                        <div style={{ color: "#fca5a5", fontSize: 12 }}>{channel.infoError}</div>
                      ) : now ? (
                        <>
                          <div style={{ fontWeight: 700, lineHeight: 1.25 }}>{now.title}</div>
                          <div style={{ opacity: 0.74, fontSize: 12 }}>{now.album || "Album unavailable"}</div>
                          <div style={{ opacity: 0.9, fontSize: 13 }}>{now.artist || "Artist unavailable"}</div>
                          {nowRemainingRatio != null ? (
                            <div style={{ marginTop: 6, height: 4, borderRadius: 9999, background: "rgba(255,255,255,0.16)" }}>
                              <div
                                style={{
                                  width: `${Math.round(nowRemainingRatio * 100)}%`,
                                  height: "100%",
                                  borderRadius: 9999,
                                  background: "linear-gradient(90deg, #ef4444 0%, #f59e0b 55%, #22c55e 100%)",
                                  transition: "width 1s linear",
                                }}
                              />
                            </div>
                          ) : null}
                        </>
                      ) : (
                        <div style={{ opacity: 0.82 }}>Loading track info...</div>
                      )}
                    </div>
                  </div>

                  {isActive ? (
                    <div style={{ marginTop: 8 }}>
                      <div style={{ fontWeight: 700, marginBottom: 6 }}>Up Next</div>
                      {channel.upcoming.length === 0 ? (
                        <div style={{ opacity: 0.84 }}>No upcoming tracks listed.</div>
                      ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          {channel.upcoming.map((track, idx) => (
                            <div key={`${station.id}-${track.title}-${idx}`} style={{ display: "grid", gridTemplateColumns: "40px 1fr", gap: 8 }}>
                              {track.artUrl ? (
                                <img
                                  src={trackArtMap[trackKey(track)] ?? artMap[track.artUrl] ?? track.artUrl}
                                  alt={`Upcoming album art ${idx + 1}`}
                                  style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 6, display: "block" }}
                                />
                              ) : (
                                <div style={{ width: 40, height: 40, borderRadius: 6, background: "rgba(255,255,255,0.1)" }} />
                              )}
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontWeight: 700, lineHeight: 1.2 }}>{track.title}</div>
                                <div style={{ opacity: 0.74, fontSize: 12 }}>{track.album || "Album unavailable"}</div>
                                <div style={{ opacity: 0.9, fontSize: 13 }}>{track.artist || "Artist unavailable"}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : null}
                </Focusable>
              );
            })}
          </div>
          <div style={{ marginTop: 10, padding: "4px 2px 10px 2px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, opacity: 0.88, marginBottom: 6 }}>
              <span>Volume</span>
              <span>{Math.round(snapshot.volume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(snapshot.volume * 100)}
              onChange={(event) => {
                const next = Number((event.target as HTMLInputElement).value) / 100;
                playerSetVolume(next);
              }}
              style={{ width: "100%" }}
            />
          </div>
      </div>
    </div>
  );
}

export default definePlugin(() => {
  attachMediaCompetitionHooks();

  return {
    name: "RainWave Buddy",
    title: <div className={staticClasses.Title}>RainWave Buddy</div>,
    icon: <FaBroadcastTower />,
    content: <RainWavePanel />,
  };
});
