import asyncio
from fastapi.websockets import WebSocket

class ESPConnectionManager:
    def __init__(self):
        self.connections: dict[str, WebSocket] = {}
        self.lock = asyncio.Lock()
    
    async def connect(self, device_id: str, websocket: WebSocket):
        await websocket.accept()
        async with self.lock:
            self.connections[device_id] = websocket
        
    async def disconnect(self, device_id: str):
        async with self.lock:
            self.connections.pop(device_id, None)
            
    async def send(self, device_id: str, message: str):
        async with self.lock:
            ws = self.connections.get(device_id)
            
        if not ws:
            return RuntimeError(f"Device offline")
        
        await ws.send_text(message)
        
    async def is_online(self, device_id: str) -> bool:
        async with self.lock:
            return device_id in self.connections