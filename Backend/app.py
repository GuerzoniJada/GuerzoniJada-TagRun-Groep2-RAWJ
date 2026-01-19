import socketio
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.responses import HTMLResponse
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import json
from repositories.DataRepository import DataRepository



# App setup

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins="*", logger=True)
sio_app = socketio.ASGIApp(sio, app)

ENDPOINT = ""

active_connections = []

# Websocket Config
async def ws_connect(websocket: WebSocket):
    await websocket.accept()
    websocket.client_ip = websocket.client.host
    active_connections.append(websocket)

async def ws_disconnect(websocket: WebSocket):
    active_connections.remove(websocket)
    
async def ws_broadcast(message: str):
    for connection in active_connections:
        await connection.send_text(message)
        
async def ws_send_to_ip(ip: str, message: str):
    for ws in active_connections:
        if getattr(ws, 'client_ip', None) == ip:
            await ws.send_text(message)
            return
    raise Exception(f"No active WebSocket connection found for IP {ip}")

        

# Websocket Routes
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await ws_connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            print(f"Received van ESP: {data}")
            data = json.loads(data)
            msg_type = data.get("type")
            if msg_type == "rfid":
                await handle_rfid(data)
            if msg_type == "confirm":
                await handle_confirm(data)
            
            await websocket.send_text(f"ACK: {data}")
    except WebSocketDisconnect:
        ws_disconnect(websocket)
        print("ESP32 disconnected")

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
    
@app.get("/runs")
async def get_runs():
    try:
        runs = DataRepository.get_runs()
        return {"runs": runs}
    except Exception as e:
        logger.error(f"Error fetching runs: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    
@app.get("/top_parcour/{parcour_id}")
async def get_top_by_parcourid(parcour_id: int):
    try:
        top_runs = DataRepository.get_top_by_parcourid(parcour_id)
        return {"top_runs": top_runs}
    except Exception as e:
        logger.error(f"Error fetching top runs for parcour {parcour_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    
@app.get("/active_users")
async def get_active_users():
    try:
        users = DataRepository.get_active_users()
        return {"active_users": users}
    except Exception as e:
        logger.error(f"Error fetching active users: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    
@app.get("/checkpoints")
async def get_checkpoints():
    try:
        checkpoints = DataRepository.get_checkpoints()
        return {"checkpoints": checkpoints}
    except Exception as e:
        logger.error(f"Error fetching checkpoints: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")

@app.get("/users/{user_id}/runs")
async def get_user_runs(user_id: int):
    try:
        runs = DataRepository.get_runs_by_user(user_id)
        return {"user_runs": runs}
    except Exception as e:
        logger.error(f"Error fetching runs for user {user_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    
@app.get("/users/{user_id}/best_run")
async def get_best_run_by_user(user_id: int):
    try:
        best_run = DataRepository.get_best_run_by_user(user_id)
        return {"best_run": best_run}
    except Exception as e:
        logger.error(f"Error fetching best run for user {user_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    
@app.get("/parcours/{parcour_id}")
async def get_parcour_by_id(parcour_id: int):
    try:
        parcour = DataRepository.get_parcour_by_id(parcour_id)
        return {"parcour": parcour}
    except Exception as e:
        logger.error(f"Error fetching parcour {parcour_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    
@app.get("/parcours_names")
async def get_parcour_names():
    try:
        names = DataRepository.get_parcour_names()
        return {"parcour_names": names}
    except Exception as e:
        logger.error(f"Error fetching parcour names: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    
@app.get("/users/email/{email}")
async def get_user_by_email(email: str):
    try:
        user = DataRepository.get_user_by_email(email)
        return {"user": user}
    except Exception as e:
        logger.error(f"Error fetching user by email {email}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    
@app.get("/runs/date/{date}")
async def get_runs_by_date(date: str):
    try:
        runs = DataRepository.get_runs_by_date(date)
        return {"runs": runs}
    except Exception as e:
        logger.error(f"Error fetching runs by date {date}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    
@app.get("/checkpoints/names")
async def get_checkpoint_names():
    try:
        names = DataRepository.get_checkpoint_names()
        return {"checkpoint_names": names}
    except Exception as e:
        logger.error(f"Error fetching checkpoint names: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    
@app.get("/users/{user_id}")
async def get_user_by_id(user_id: int):
    try:
        user = DataRepository.get_user_by_id(user_id)
        return {"user": user}
    except Exception as e:
        logger.error(f"Error fetching user by ID {user_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    
@app.get("/logs/{user_id}/runs/{run_id}")
async def get_logs_per_run_per_user(user_id: int, run_id: int):
    try:
        logs = DataRepository.get_logs_per_run_per_user(user_id, run_id)
        return {"logs": logs}
    except Exception as e:
        logger.error(f"Error fetching logs for user {user_id} and run {run_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    
@app.get("/bracelets")
async def get_all_bracelets():
    try:
        bracelets = DataRepository.get_all_bracelets()
        return {"bracelets": bracelets}
    except Exception as e:
        logger.error(f"Error fetching all bracelets: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    
@app.put("/checkpoint_update")
async def update_checkpoints(checkpoint_data: dict):
    try:
        updated_checkpoint = DataRepository.update_checkpoints(checkpoint_data.get('checkpoint_ip'), checkpoint_data.get('checkpoint_name'))
        return {"updated_checkpoint": checkpoint_data.get('checkpoint_name')}
    except Exception as e:
        logger.error(f"Error updating checkpoint {checkpoint_data.get('checkpoint_name')}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")

@app.put("/users/{user_id}")
async def update_user(user_id: int, user_data: dict):
    try:
        updated_user = DataRepository.update_user_info(user_id, user_data.get('name'), user_data.get('email'), user_data.get('avatar_path'))
        return {"updated_user": user_id}
    except Exception as e:
        logger.error(f"Error updating user {user_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")

@app.put("/parcours/{parcour_id}")
async def update_parcour(parcour_id: int, parcour_data: dict):
    try:
        updated_parcour = DataRepository.update_parcour_info(parcour_data.get('name'), parcour_data.get('max_time'), parcour_data.get('max_persons'), parcour_data.get('checkpoint_order'), parcour_id)
        return {"updated_parcour": parcour_id}
    except Exception as e:
        logger.error(f"Error updating parcour {parcour_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    
@app.post("/parcours")
async def create_parcour(parcour_data: dict):
    try:
        new_parcour = DataRepository.add_parcour(parcour_data.get('name'), parcour_data.get('max_time'), parcour_data.get('max_persons'), parcour_data.get('checkpoint_order'))
        return {"new_parcour": new_parcour}
    except Exception as e:
        logger.error(f"Error creating parcour: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    
@app.post("/users")
async def create_user(user_data: dict):
    try:
        new_user = DataRepository.add_user(user_data.get('email'), user_data.get('name'), user_data.get('avatar_path'))
        return {"new_user": new_user}
    except Exception as e:
        logger.error(f"Error creating user: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    
@app.post("/logs")
async def create_log(log_data: dict):
    try:
        new_log = DataRepository.add_log(log_data.get('runid'), log_data.get('checkpointid'), log_data.get('bracelet_id'))
        return {"new_log": new_log}
    except Exception as e:
        logger.error(f"Error creating log: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")

@app.put("/bracelets/{bracelet_id}")
async def update_bracelet_status(bracelet_id: str):
    try:
        updated_bracelet = DataRepository.remove_bracelet_from_user(bracelet_id)
        return {"deleted_bracelet": bracelet_id}
    except Exception as e:
        logger.error(f"Error updating bracelet {bracelet_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    
@app.put("/bracelets_reset")
async def reset_all_bracelets():
    try:
        result = DataRepository.set_all_bracelets_to_null()
        return {"result": result}
    except Exception as e:
        logger.error(f"Error resetting all bracelets: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")

@app.get("/locate/{checkpoint_id}")
async def locate_checkpoint(checkpoint_id: int):
    try:
        ip = DataRepository.get_checkpoint_ip_by_id(checkpoint_id)
        if not ip:
            return {"message": f"No IP found for checkpoint {checkpoint_id}"}
        ws_message = json.dumps({"type": "locate"})
        
        await ws_send_to_ip(ip, ws_message)
        return {"message": f"Locate command sent to checkpoint {checkpoint_id} at IP {ip}"}
        
    except Exception as e:
        logger.error(f"Error sending locate command to checkpoint {checkpoint_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    finally:
        return {"message": "Locate command sent"}
    
@app.get("/checkpoint/on/{checkpoint_id}")
async def activate_checkpoint(checkpoint_id: int):
    try:
        ip = DataRepository.get_checkpoint_ip_by_id(checkpoint_id)
        if not ip:
            return {"message": f"No IP found for checkpoint {checkpoint_id}"}
        ws_message = json.dumps({"type": "checkpoint_on"})
        
        await ws_send_to_ip(ip, ws_message)
        return {"message": f"Activate command sent to checkpoint {checkpoint_id} at IP {ip}"}
        
    except Exception as e:
        logger.error(f"Error sending activate command to checkpoint {checkpoint_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    finally:
        return {"message": "Activate command sent"}
    
@app.get("/checkpoint/off/{checkpoint_id}")
async def deactivate_checkpoint(checkpoint_id: int):
    try:
        ip = DataRepository.get_checkpoint_ip_by_id(checkpoint_id)
        if not ip:
            return {"message": f"No IP found for checkpoint {checkpoint_id}"}
        ws_message = json.dumps({"type": "checkpoint_off"})
        
        await ws_send_to_ip(ip, ws_message)
        return {"message": f"Deactivate command sent to checkpoint {checkpoint_id} at IP {ip}"}
        
    except Exception as e:
        logger.error(f"Error sending deactivate command to checkpoint {checkpoint_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    finally:
        return {"message": "Deactivate command sent"}



# Functions
async def handle_rfid(data: dict):
    rfid_tag = data.get("uid")
    checkpoint_name = data.get("device")
    logger.info(f"Handling RFID tag: {rfid_tag}")
    checkpoint_id = DataRepository.get_checkpoint_by_name(checkpoint_name)
    DataRepository.add_log(runid=1, checkpointid=checkpoint_id['checkpointid'], bracelet_id=rfid_tag)
    
async def handle_confirm(data: dict):
    ip = data.get("ip")
    device = data.get("device")
    DataRepository.update_checkpoints(ip, device)
    print(f"Checkpoint {device} updated with IP {ip}")
    return
    
 
 
# Socket.IO Handlers
@sio.event
async def connect(sid, environ):
    print(f"[Socket.IO] Client geconnecteerd: {sid}")
    await sio.emit('B2F_connect', {"hello":"world"}, to=sid)
    print("B2F_connect from py")


# Run the app
if __name__ == "__main__":
    uvicorn.run(sio_app, host="0.0.0.0", port=8000, reload_dirs=["backend"])