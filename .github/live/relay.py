"""Read-only relay for one authorised LIVE rehearsal. No client event ingestion."""
import asyncio
import os
import time
from collections import deque
from aiohttp import web
from TikTokLive import TikTokLiveClient
from TikTokLive.client.web.web_settings import WebDefaults
from TikTokLive.events import ConnectEvent, CommentEvent, GiftEvent, DisconnectEvent

WebDefaults.tiktok_sign_api_key = os.environ["EULER_API_KEY"]
room = "moonians0422"
history = deque(maxlen=512)
seq = 0
status = "waiting"
seen = {}
session = os.urandom(12).hex()

def record(event, kind, **data):
    global seq
    key = str(event.base_message.message_id)
    if key == "0" or key in seen:
        return
    seen[key] = True
    if len(seen) > 4096:
        del seen[next(iter(seen))]
    seq += 1
    user = event.user
    history.append(dict(seq=seq, at=int(time.time()*1000), type=kind,
                        name=str(user.nickname or user.unique_id)[:24], **data))

async def receive_loop():
    global status
    failures = 0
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
            if event.comment.strip() == "応援":
                record(event, "comment")

        @client.on(GiftEvent)
        async def gift(event):
            if event.gift.streakable and event.streaking:
                return
            record(event, "gift", giftId=int(event.gift.id), gift=event.gift.name,
                   count=max(1,int(event.repeat_count or 1)))
        try:
            await client.connect()
        except Exception as error:
            print("Connection:", type(error).__name__, flush=True)
        status = "waiting"
        failures += 1
        await asyncio.sleep(min(120, 15*failures))

async def feed(request):
    try:
        after = int(request.query.get("after",seq))
    except ValueError:
        raise web.HTTPBadRequest()
    events = [e for e in history if e["seq"]>after and time.time()*1000-e["at"]<12000]
    return web.json_response(dict(session=session,seq=seq,status=status,events=events),
        headers={"Access-Control-Allow-Origin":"https://arsdavinci.github.io","Cache-Control":"no-store"})

async def main():
    app = web.Application()
    app.router.add_get("/feed",feed)
    runner = web.AppRunner(app, access_log=None)
    await runner.setup()
    await web.TCPSite(runner,"127.0.0.1",8080).start()
    await receive_loop()

asyncio.run(main())
