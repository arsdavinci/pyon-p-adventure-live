"""Offline replay against the deployed relay's listeners and feed. No requests to TikTok."""
import asyncio, os, sys, runpy, json
from pathlib import Path
from unittest.mock import patch
from aiohttp.test_utils import make_mocked_request
import TikTokLive
from TikTokLive.events import GiftEvent,CommentEvent,EnvelopeEvent
game=Path(sys.argv[1])
sys.path.insert(0,str(game/'.github/live'))
env={"LIVE_ROOM":"louis_dezon","EULER_API_KEY":"fixture-not-a-real-key"}
ids=[5655,15564,11960,7934,15849,232592,7168,11046,18157,9608,7481,1444208,5487,6267,5978,6099,105817,59511,6007,973132,54566,59313,19448,15232,1462842,14488,5780,1428886,59314,14382,15192,7842,12316]
class RuntimeCase(BaseException): pass
class Done(BaseException): pass
class MockClient:
 def __init__(self,unique_id): self.listeners={}
 def on(self,kind):
  def reg(fn): self.listeners[kind]=fn;return fn
  return reg
 async def connect(self,**kwargs):
  try: await self.emit_all()
  except Exception as exc: raise RuntimeCase(str(exc)) from exc
 async def emit_all(self):
  for i,gid in enumerate(ids,1):
   e=GiftEvent();e.base_message.message_id=i;e.gift.id=gid;e.user.username="tester";e.user.nick_name="test";e.user.avatar_thumb.m_urls=["https://avatar.invalid/test"];e.repeat_count=1
   await self.listeners[GiftEvent](e);await self.listeners[GiftEvent](e)
  for i,n in enumerate((1,2,2,3),100):
   e=GiftEvent();e.base_message.message_id=i;e.group_id=42;e.gift.id=5655;e.gift.type=1;e.user.username="tester";e.repeat_count=n
   await self.listeners[GiftEvent](e)
  e=CommentEvent();e.base_message.message_id=444;e.user.username="tester";e.content="hello";await self.listeners[CommentEvent](e)
  for i,display in enumerate([1,1,2,2]):
   e=EnvelopeEvent();e.base_message.message_id=600+i;e.display=display
   e.envelope_info.envelope_id="123" if i<3 else "456"
   e.envelope_info.send_user_name="luna"
   await self.listeners[EnvelopeEvent](EnvelopeEvent().parse(bytes(e)))
  raise Done()
async def replay(relay):
 try:await relay['receive_loop']()
 except Done:pass
 out=json.loads((await relay['feed'](make_mocked_request('GET','/feed?after=0'))).body)
 assert out["events"][0]["avatar"]=="https://avatar.invalid/test"
 assert len(out['events'][0]['uid'])==16 and out['events'][0]['uid']==out['events'][-2]['uid']
 assert out['room']=='louis_dezon' and [r['giftId'] for r in out['events'][:len(ids)]]==ids
 assert [(e['giftId'],e['count']) for e in out['events'][len(ids):-2]]==[(5655,1)]*3,out['events'][len(ids):]
 reset=json.loads((await relay['feed'](make_mocked_request('GET','/feed?after=5000&session=previous'))).body)
 assert reset['reset'] and len(reset['events'])==38
 current=json.loads((await relay['feed'](make_mocked_request('GET','/feed?after=38&session='+out['session']))).body)
 assert not current['reset'] and not current['events']
 assert out['seq']==38 and out['events'][-2]['text']=='hello'
 assert out["events"][-1]["gift"]=="宝箱" and out["events"][-1]["name"]=="luna" and out["events"][-1]["count"]==1
 print("PASS: chest, hide, duplicate envelope ID, reset")
 print("PASS: real TikTokLive 6.6.5 message objects -> production handlers -> HTTP feed, all 33 IDs, duplicate IDs, streak deltas and comment")
with patch.dict(os.environ,env),patch.object(TikTokLive,"TikTokLiveClient",MockClient):
 with patch.object(asyncio,"run",lambda c:c.close()):relay=runpy.run_path(str(game/'.github/live/relay.py'))
 asyncio.run(replay(relay))
