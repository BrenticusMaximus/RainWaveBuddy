from __future__ import annotations

import asyncio
import base64
import json
import shutil
import ssl
import urllib.parse
import urllib.request
from typing import Any

import decky

USER_AGENT = "RainWaveBuddy/1.0 (+Decky Loader plugin)"


class Plugin:
    def __init__(self) -> None:
        self._ssl_context = ssl._create_unverified_context()
        self._player_process: asyncio.subprocess.Process | None = None
        self._current_stream_url: str = ""
        self._volume: float = 0.7
        self._muted: bool = False

    async def _main(self) -> None:
        decky.logger.info("RainWave Buddy backend ready")

    async def _unload(self) -> None:
        await self._stop_player()
        decky.logger.info("RainWave Buddy backend unloaded")

    async def _migration(self) -> None:
        return None

    async def get_station_info(self, sid: int) -> dict[str, Any]:
        try:
            station_id = int(sid)
            query = urllib.parse.urlencode({"sid": station_id})
            url = f"https://rainwave.cc/api4/info?{query}"

            req = urllib.request.Request(
                url,
                headers={
                    "User-Agent": USER_AGENT,
                    "Accept": "application/json",
                },
            )

            with urllib.request.urlopen(req, context=self._ssl_context, timeout=15) as res:
                payload = res.read()

            data = json.loads(payload)
            if not isinstance(data, dict):
                return {
                    "ok": False,
                    "error": "Unexpected Rainwave response format",
                    "payload": {},
                }

            return {"ok": True, "payload": data}
        except Exception as error:
            decky.logger.error(f"get_station_info failed sid={sid}: {error}")
            return {"ok": False, "error": str(error), "payload": {}}

    async def get_stream_candidates(self, sid: int) -> dict[str, Any]:
        station_id = int(sid)
        try:
            urls = await asyncio.to_thread(self._build_stream_candidates, station_id)
            if not urls:
                return {
                    "ok": False,
                    "error": "No stream URLs found for station",
                    "urls": [],
                }
            return {"ok": True, "urls": urls}
        except Exception as error:
            decky.logger.error(f"get_stream_candidates failed sid={sid}: {error}")
            return {"ok": False, "error": str(error), "urls": []}

    async def resolve_album_art(self, source_url: str) -> dict[str, Any]:
        try:
            raw = (source_url or "").strip()
            if not raw:
                return {"ok": False, "error": "Missing source URL", "data": "", "mime": ""}
            for url in self._candidate_art_urls(raw):
                try:
                    req = urllib.request.Request(
                        url,
                        headers={
                            "User-Agent": USER_AGENT,
                            "Accept": "image/*,*/*",
                            "Referer": "https://rainwave.cc/",
                            "Origin": "https://rainwave.cc",
                        },
                    )
                    with urllib.request.urlopen(req, context=self._ssl_context, timeout=20) as res:
                        payload = res.read()
                        content_type = (res.headers.get("Content-Type", "") or "").split(";")[0].strip()

                    if not payload:
                        continue
                    if not content_type.startswith("image/"):
                        continue
                    if len(payload) > 3_000_000:
                        continue

                    encoded = base64.b64encode(payload).decode("ascii")
                    return {"ok": True, "data": encoded, "mime": content_type or "image/jpeg", "url": url}
                except Exception:
                    continue

            return {"ok": False, "error": "No valid album art URL responded with an image", "data": "", "mime": ""}
        except Exception as error:
            decky.logger.warning(f"resolve_album_art failed url={source_url}: {error}")
            return {"ok": False, "error": str(error), "data": "", "mime": ""}

    async def lookup_album_art(
        self, artist: str = "", album: str = "", title: str = ""
    ) -> dict[str, Any]:
        try:
            artist_text = (artist or "").strip()
            album_text = (album or "").strip()
            title_text = (title or "").strip()
            query_parts = [part for part in (artist_text, album_text, title_text) if part]
            if not query_parts:
                return {"ok": False, "error": "Missing lookup terms", "data": "", "mime": ""}

            term = " ".join(query_parts)
            search_query = urllib.parse.urlencode(
                {"term": term, "media": "music", "entity": "album", "limit": 1}
            )
            search_url = f"https://itunes.apple.com/search?{search_query}"
            req = urllib.request.Request(
                search_url,
                headers={
                    "User-Agent": USER_AGENT,
                    "Accept": "application/json",
                },
            )
            with urllib.request.urlopen(req, context=self._ssl_context, timeout=20) as res:
                raw = res.read()
            payload = json.loads(raw)
            results = payload.get("results") if isinstance(payload, dict) else None
            if not isinstance(results, list) or len(results) == 0:
                return {"ok": False, "error": "No lookup results", "data": "", "mime": ""}

            candidate = results[0] if isinstance(results[0], dict) else {}
            art_url = candidate.get("artworkUrl100") or candidate.get("artworkUrl60")
            if not isinstance(art_url, str) or not art_url.strip():
                return {"ok": False, "error": "No artwork URL in lookup result", "data": "", "mime": ""}

            # Ask for a larger iTunes image where possible.
            art_url = art_url.replace("100x100bb", "600x600bb").replace("60x60bb", "600x600bb")
            art_req = urllib.request.Request(
                art_url,
                headers={
                    "User-Agent": USER_AGENT,
                    "Accept": "image/*,*/*",
                },
            )
            with urllib.request.urlopen(art_req, context=self._ssl_context, timeout=20) as res:
                image_data = res.read()
                content_type = (res.headers.get("Content-Type", "") or "").split(";")[0].strip()

            if not image_data:
                return {"ok": False, "error": "Lookup artwork empty", "data": "", "mime": ""}
            if not content_type.startswith("image/"):
                return {"ok": False, "error": "Lookup artwork was not image data", "data": "", "mime": ""}
            if len(image_data) > 3_000_000:
                return {"ok": False, "error": "Lookup artwork too large", "data": "", "mime": ""}

            encoded = base64.b64encode(image_data).decode("ascii")
            return {"ok": True, "data": encoded, "mime": content_type or "image/jpeg", "url": art_url}
        except Exception as error:
            decky.logger.warning(
                f"lookup_album_art failed artist={artist!r} album={album!r} title={title!r}: {error}"
            )
            return {"ok": False, "error": str(error), "data": "", "mime": ""}

    def _candidate_art_urls(self, raw: str) -> list[str]:
        text = raw.strip()
        if text.startswith("//"):
            text = f"https:{text}"
        elif text.startswith("/"):
            text = urllib.parse.urljoin("https://rainwave.cc", text)
        elif not (text.startswith("http://") or text.startswith("https://")):
            text = urllib.parse.urljoin("https://rainwave.cc/", text)

        candidates: list[str] = []
        seen: set[str] = set()

        def add(url: str) -> None:
            normalized = (url or "").strip()
            if not normalized or normalized in seen:
                return
            if not (normalized.startswith("http://") or normalized.startswith("https://")):
                return
            seen.add(normalized)
            candidates.append(normalized)

        add(text)

        parsed = urllib.parse.urlparse(text)
        path = parsed.path or ""

        if path.startswith("/album_art/"):
            token = path.rsplit("/", 1)[-1]
            for host in ("https://rainwave.cc", "https://core.rainwave.cc"):
                add(f"{host}/album_art/{token}_120.jpg")
                add(f"{host}/album_art/{token}_240.jpg")
                add(f"{host}/album_art/{token}_320.jpg")
                add(f"{host}/album_art/{token}")
                add(f"{host}/album_art/{token}/")
                add(f"{host}/album_art/{token}.jpg")
                add(f"{host}/album_art/{token}.jpeg")
                add(f"{host}/album_art/{token}.png")
                add(f"{host}/album_art/{token}.webp")
                add(f"{host}/api4/album_art/{token}")
                add(f"{host}/api4/album_art/{token}.jpg")
                add(f"{host}/api4/album_art/{token}.png")
                add(f"{host}/static/album_art/{token}")
                add(f"{host}/static/album_art/{token}.jpg")
                add(f"{host}/static/images4/album/{token}.jpg")
                add(f"{host}/static/images4/album/{token}.png")

        return candidates

    async def play_stream(
        self, stream_url: str, volume: float = 0.7, muted: bool = False
    ) -> dict[str, Any]:
        try:
            decky.logger.info(
                f"play_stream request url={stream_url} volume={volume} muted={muted}"
            )
            url = (stream_url or "").strip()
            if not url:
                return {"ok": False, "error": "Missing stream URL", "running": False}

            self._volume = max(0.0, min(1.0, float(volume)))
            self._muted = bool(muted)
            await self._stop_player()

            mpg123_path = shutil.which("mpg123")
            if not mpg123_path:
                return {
                    "ok": False,
                    "error": "mpg123 is not installed on this device",
                    "running": False,
                }

            # mpg123 scale factor is 0..32768 (approx).
            scale = 0 if self._muted else max(0, min(32768, int(self._volume * 32768)))
            self._player_process = await asyncio.create_subprocess_exec(
                mpg123_path,
                "-q",
                "--buffer",
                "1024",
                "-f",
                str(scale),
                url,
                stdout=asyncio.subprocess.DEVNULL,
                stderr=asyncio.subprocess.PIPE,
            )
            self._current_stream_url = url
            decky.logger.info(
                f"play_stream started url={url} pid={self._player_process.pid} scale={scale}"
            )

            # Give process a short window to fail fast on invalid stream URLs.
            await asyncio.sleep(0.35)
            if self._player_process.returncode is not None:
                stderr = ""
                if self._player_process.stderr is not None:
                    raw = await self._player_process.stderr.read()
                    stderr = raw.decode("utf-8", errors="ignore").strip()
                self._player_process = None
                self._current_stream_url = ""
                message = stderr or "Player exited immediately"
                decky.logger.error(f"play_stream failed fast: {message}")
                return {"ok": False, "error": message, "running": False}

            return {"ok": True, "running": True}
        except Exception as error:
            decky.logger.error(f"play_stream failed: {error}")
            return {"ok": False, "error": str(error), "running": False}

    async def stop_stream(self) -> dict[str, Any]:
        try:
            decky.logger.info("stop_stream request")
            await self._stop_player()
            return {"ok": True, "running": False}
        except Exception as error:
            decky.logger.error(f"stop_stream failed: {error}")
            return {"ok": False, "error": str(error), "running": False}

    async def set_output(self, volume: float = 0.7, muted: bool = False) -> dict[str, Any]:
        try:
            decky.logger.info(f"set_output request volume={volume} muted={muted}")
            self._volume = max(0.0, min(1.0, float(volume)))
            self._muted = bool(muted)
            running = self._player_process is not None and self._player_process.returncode is None
            if running and self._current_stream_url:
                # Restart with updated gain; mpg123 has no simple external runtime gain control.
                return await self.play_stream(self._current_stream_url, self._volume, self._muted)
            return {"ok": True, "running": running}
        except Exception as error:
            decky.logger.error(f"set_output failed: {error}")
            return {"ok": False, "error": str(error), "running": False}

    async def get_playback_status(self) -> dict[str, Any]:
        running = self._player_process is not None and self._player_process.returncode is None
        return {
            "ok": True,
            "running": running,
            "stream_url": self._current_stream_url if running else "",
            "volume": self._volume,
            "muted": self._muted,
        }

    async def log_client_error(self, message: str, details: str = "") -> bool:
        trimmed_message = (message or "").strip()[:1000]
        trimmed_details = (details or "").strip()[:4000]
        decky.logger.error(
            f"frontend-error message={trimmed_message} details={trimmed_details}"
        )
        return True

    async def _stop_player(self) -> None:
        process = self._player_process
        self._player_process = None
        self._current_stream_url = ""
        if process is None:
            return
        if process.returncode is None:
            process.terminate()
            try:
                await asyncio.wait_for(process.wait(), timeout=2.0)
            except asyncio.TimeoutError:
                process.kill()
                await process.wait()

    def _build_stream_candidates(self, station_id: int) -> list[str]:
        candidates: list[str] = []
        seen: set[str] = set()

        def add_url(url: str) -> None:
            normalized = (url or "").strip()
            if not normalized or normalized in seen:
                return
            if not (normalized.startswith("http://") or normalized.startswith("https://")):
                return
            seen.add(normalized)
            candidates.append(normalized)

        playlist_urls = [
            f"https://rainwave.cc/tune_in/{station_id}.mp3.m3u",
            f"https://rainwave.cc/tune_in/{station_id}.ogg.m3u",
        ]
        for playlist_url in playlist_urls:
            add_url(playlist_url)
            try:
                req = urllib.request.Request(
                    playlist_url,
                    headers={
                        "User-Agent": USER_AGENT,
                        "Accept": "audio/x-mpegurl,text/plain,*/*",
                    },
                )
                with urllib.request.urlopen(req, context=self._ssl_context, timeout=15) as res:
                    body = res.read().decode("utf-8", errors="ignore")
                for raw_line in body.splitlines():
                    line = raw_line.strip()
                    if not line or line.startswith("#"):
                        continue
                    if line.startswith("/"):
                        add_url(urllib.parse.urljoin("https://rainwave.cc", line))
                    else:
                        add_url(line)
            except Exception as error:
                decky.logger.warning(
                    f"get_stream_candidates playlist fetch failed sid={station_id} url={playlist_url}: {error}"
                )

        # Fallback patterns in case playlist parsing fails.
        add_url(f"https://rainwave.cc/tune_in/{station_id}.mp3")
        add_url(f"https://rainwave.cc/tune_in/{station_id}.ogg")
        add_url(f"https://relay.rainwave.cc/all.mp3?sid={station_id}")
        add_url(f"https://relay.rainwave.cc/all.ogg?sid={station_id}")
        return candidates
