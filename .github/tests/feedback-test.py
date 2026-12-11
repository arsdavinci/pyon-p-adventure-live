"""Exercise the production handler against a local-only receiving service."""
import asyncio
import os
import sys
from pathlib import Path
from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"live"))
import feedback as f

async def main():
    copies=[]
    async def receive(req):
        copies.append(dict(await req.post()))
        return web.Response(status=202)
    fake=web.Application()
    fake.router.add_post("/accept",receive)
    app=web.Application()
    app.router.add_post("/feedback",f.feedback)
    async with TestServer(fake) as dest, TestClient(TestServer(app)) as client:
        os.environ["LIVE_FEEDBACK_URL"]=str(dest.make_url("/accept"))
        h={"Origin":"https://arsdavinci.github.io"}
        async def send(data,headers=h):
            async with client.post("/feedback",data=data,headers=headers) as r:return r.status
        assert await send({"fun":"4"},{})==403
        assert await send({"fun":"0"})==400
        assert await send({"good":"fixture","fun":"4"})==204
        assert copies[0]["good"]=="fixture" and copies[0]["fun"]=="4"
        assert await send({"fun":"5"})==429
        f.feedback_after=0
        os.environ["LIVE_FEEDBACK_URL"]=str(dest.make_url("/missing"))
        assert await send({"other":"fixture"})==502
    print("Feedback validation, forwarding, throttle and upstream failure passed.")
asyncio.run(main())
