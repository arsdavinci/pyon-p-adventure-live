"""Forward voluntarily submitted post-game feedback; no request-body logging."""
import os
import time
import asyncio
import aiohttp
from aiohttp import web

feedback_lock=asyncio.Lock()
feedback_after=0
async def feedback(request):
    global feedback_after
    origin="https://arsdavinci.github.io"
    headers={"Access-Control-Allow-Origin":origin,"Cache-Control":"no-store"}
    if request.headers.get("Origin")!=origin or request.content_type!="application/x-www-form-urlencoded":
        raise web.HTTPForbidden()
    if request.content_length is None or request.content_length>90000:
        raise web.HTTPBadRequest()
    form=await request.post()
    body={k:str(form.get(k,""))[:2000] for k in ("name","good","bad","other","fun","version")}
    if not any(body[k].strip() for k in ("good","bad","other")) and body["fun"] not in ("1","2","3","4","5"):
        return web.Response(status=400,headers=headers)
    body.update(kind="ぴょんぴー TikTok LIVE版の感想",message="\n".join(f"{k}: {v}" for k,v in body.items()),email="")
    async with feedback_lock:
        if time.monotonic()<feedback_after:return web.Response(status=429,headers=headers)
        feedback_after=time.monotonic()+8
        url=os.getenv("LIVE_FEEDBACK_URL","")
        if not url:return web.Response(status=503,headers=headers)
        try:
            async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=12)) as client:
                async with client.post(url,data=body) as response:
                    return web.Response(status=204 if 200<=response.status<300 else 502,headers=headers)
        except (aiohttp.ClientError,asyncio.TimeoutError):
            return web.Response(status=503,headers=headers)

