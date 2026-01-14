import socketio
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from repositories.DataRepository import DataRepository
from models.models import Car, ErrorNotFound, Ride, DTOaction


# App setup

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins="*", logger=True)
sio_app = socketio.ASGIApp(sio, app)

ENDPOINT = ""


# Add logging
import logging

logging.basicConfig(
    level=logging.INFO,                    
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",        
    force=True,                          
)
logger = logging.getLogger(__name__)

# Lifespan Manager (Startup/Shutdown)
async def lifespan_manager(app: FastAPI):
    import asyncio
    global async_loop
    async_loop = asyncio.get_running_loop()
    #async_loop.create_task(tweede_thread()) => als we nog een thread nodig hebben

    # GPIO initialisatie
    import RPi.GPIO as GPIO
    import threading
    import time

    logger.info("GPIO initialised")

    threading.Thread(
    target=gpio_keep_alive,
    daemon=True               
    ).start()

    # Geef controle aan FastAPI/Socket.IO
    yield

    # GPIO cleanup and goodbye
    GPIO.cleanup()
    logger.info("GPIO cleaned up - bye!")


# FastAPI endpoints
@app.get("/")
async def root():
    return {"message": "Welcome to the TagRun Backend!"}
    


# Socket.IO Handlers
@sio.event
async def connect(sid, environ):
    print(f"[Socket.IO] Client geconnecteerd: {sid}")
    await sio.emit('B2F_connect', {"hello":"world"}, to=sid)
    print("B2F_connect from py")


# Run the app
if __name__ == "__main__":
    uvicorn.run(sio_app, host="0.0.0.0", port=8000, reload_dirs=["backend"])