"""Read-only relay for one authorised LIVE rehearsal. No client event ingestion."""
from feedback import feedback
import hashlib
import asyncio
import os
import time
from collections import deque
from aiohttp import web
from TikTokLive import TikTokLiveClient
from TikTokLive.client.web.web_settings import WebDefaults
from TikTokLive.events import ConnectEvent, CommentEvent, GiftEvent, DisconnectEvent, EnvelopeEvent

WebDefaults.tiktok_sign_api_key = os.environ["EULER_API_KEY"]
room = os.environ.get("LIVE_ROOM","moonians0422")
if room not in {"moonians0422","louis_dezon"}:
    raise ValueError("Unregistered LIVE room")
history = deque(maxlen=512)
seq = 0
status = "waiting"
seen = {}
combos = {}
counts = {"comment": 0, "gift": 0}
last_error = ""
session = os.urandom(12).hex()

def record(event, kind, *, chest_id=None, sender=None, **data):
    global seq
    key = str(event.base_message.message_id)
    if key == "0":
        key = hashlib.sha256(bytes(event)).hexdigest()
    key = ("chest",chest_id) if chest_id else (kind,key,data.get("total",0))
    if key in seen:
        return
    seen[key] = True
    if len(seen) > 4096:
        del seen[next(iter(seen))]
    if kind == "gift" and not chest_id:
        group = int(getattr(event,"group_id",0))
        total = data.pop("total")
        if group and event.gift.streakable:
            combo = (group,event.user.unique_id,data["giftId"])
            previous = combos.get(combo,0)
            if total <= previous:
                return
            combos[combo] = total
            if len(combos)>4096:
                del combos[next(iter(combos))]
            data["count"] = total-previous
        elif event.gift.streakable and event.streaking:
            return
        else:
            data["count"] = total
    counts[kind] += 1
    seq += 1
    name = sender if chest_id else (event.user.nickname or event.user.unique_id)
    user = getattr(event, "user", None)
    unique = getattr(event.envelope_info, "send_user_id", "") if chest_id else getattr(user, "unique_id", "")
    if unique:
        data["uid"] = hashlib.sha256(f"{session}:{unique}".encode()).hexdigest()[:16]
    if not chest_id and "avatar" not in data:
        urls = getattr(getattr(user, "avatar_thumb", None), "m_urls", ()) or ()
        data["avatar"] = next((u for u in urls if u.startswith("https://")), "")
    history.append(dict(seq=seq, at=int(time.time()*1000), type=kind,
                        name=str(name or "視聴者")[:24], **data))

async def receive_loop():
    global status,last_error
    failures = 0
    retry_room_api = False
    while True:
        client = TikTokLiveClient(unique_id="@"+room)

        @client.on(ConnectEvent)
        async def connected(_):
            global status
            nonlocal failures
            failures = 0
            status = "connected"
            print("LIVE connected", flush=True)

        @client.on(DisconnectEvent)
        async def disconnected(_):
            global status
            status = "waiting"

        @client.on(CommentEvent)
        async def comment(event):
            body = event.comment.strip()
            if body:
                urls = getattr(getattr(event.user, "avatar_thumb", None), "m_urls", ())
                record(event, "comment", text=body, avatar=next((u for u in urls if u.startswith("https://")), ""))

        @client.on(EnvelopeEvent)
        async def chest(event):
            # Envelope announcements use a separate message, without event.user.
            info = event.envelope_info
            if event.display == 2 or not info.envelope_id or info.envelope_id == "0":
                return
            record(event, "gift", chest_id=info.envelope_id, sender=info.send_user_name,
                   gift="宝箱", count=1, unitCoins=0)

        @client.on(GiftEvent)
        async def gift(event):
            record(event, "gift", giftId=int(event.gift.id), gift=event.gift.name,unitCoins=int(getattr(event.gift,"diamond_count",0) or 0),
                   total=max(1,int(event.repeat_count or 1)))
        last_error = ""
        try:
            override = None
            if retry_room_api:
                try:
                    override = await client.web.fetch_room_id_from_api(room)
                except Exception:
                    pass
            await client.connect(room_id=override)
        except Exception as error:
            last_error = type(error).__name__
            print("Connection:", last_error, flush=True)
        status = "waiting" if last_error in ("","UserOfflineError") else "error"
        retry_room_api = not retry_room_api if last_error == "UserOfflineError" else False
        failures += 1
        await asyncio.sleep(min(45, 10*failures))

async def feed(request):
    try:
        after = int(request.query.get("after",seq))
    except ValueError:
        raise web.HTTPBadRequest()
    reset = bool(request.query.get("session") and request.query["session"] != session)
    if reset:
        after = 0
    cutoff = int(time.time()*1000)-120000
    events = [e for e in history if e["seq"]>after and e["at"]>cutoff] if after < seq else []
    return web.json_response(dict(room=room,session=session,seq=seq,reset=reset,status=status,events=events,counts=counts,reason=last_error),
        headers={"Access-Control-Allow-Origin":"https://arsdavinci.github.io","Cache-Control":"no-store"})

async def main():
    app = web.Application()
    app.router.add_get("/feed",feed)
    app.router.add_post("/feedback",feedback)
    runner = web.AppRunner(app, access_log=None)
    await runner.setup()
    await web.TCPSite(runner,"127.0.0.1",8080).start()
    await receive_loop()

asyncio.run(main())
