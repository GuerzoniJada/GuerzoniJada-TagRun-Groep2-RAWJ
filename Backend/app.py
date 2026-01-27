import socketio
import math
from contextlib import asynccontextmanager
from fastapi import (
    FastAPI,
    WebSocket,
    WebSocketDisconnect,
    HTTPException
    )
from datetime import datetime
import hashlib
from functools import wraps
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import json
from repositories.DataRepository import DataRepository
import asyncio
import logging
import threading
import time
from Classes.ESPState import ESPState
from Classes.ESPConnectionManager import ESPConnectionManager
from Classes.TeamVsTeamEngine import TeamVsTeamEngine


manager = ESPConnectionManager()

# Initalisaties
esp_states = {}
current_checkpoint_index = 0
checkpoint_sequence = []
scanned_checkpoints_per_run = []
tvt = TeamVsTeamEngine()
session_start_time = 0

global session_ids
session_ids = []

global game_in_progress
game_in_progress = False

global game_loaded
game_loaded = False

current_game = None

button_pressed_event = asyncio.Event()

button_pressed_team = asyncio.Event()

# Delayed startup
async def delayed_deactivate():
    await asyncio.sleep(5)
    await deactivate_all_checkpoints()
    await end_game()
    print("Checkpoints gedacitveerd na dealy", flush=True)

# Lifespan Manager (Startup/Shutdown)
@asynccontextmanager
async def lifespan_manager(app: FastAPI):
    print("Startup Started", flush=True)
    await end_game()
    asyncio.create_task(delayed_deactivate())  
    watchdog_task = asyncio.create_task(heartbeat_watchdog())
    
    # Geef controle aan FastAPI/Socket.IO
    yield
    
    print("Shutdown Started", flush=True)
    watchdog_task.cancel()
    try:
        await watchdog_task
    except asyncio.CancelledError:
        pass

# App setup
app = FastAPI(lifespan=lifespan_manager)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

sio = socketio.AsyncServer(
    async_mode="asgi", 
    cors_allowed_origins="*", 
    logger=False)
sio_app = socketio.ASGIApp(sio, app)

ENDPOINT = ""

# Configuratie
ADMIN_PASSWORD_HASH = "ce0bb01fb0546673a17f6fa46f2c288809b0772340e9474368fc7a9634fb3b8e"


# Websocket Routes
@app.websocket("/ws/{device_id}")
async def esp_ws(websocket: WebSocket, device_id: str):
    await manager.connect(device_id, websocket)

    try:
        while True:
            data = await websocket.receive_json()
            await handle_esp_message(device_id, data)

    except WebSocketDisconnect:
        await manager.disconnect(device_id)


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
    force=True,
)
logger = logging.getLogger(__name__)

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


@app.get("/custom_info/{parcour_id}")
async def get_custom_info(parcour_id: int):
    try:
        parcour = DataRepository.get_custom_info(parcour_id)
        return {"parcour": parcour}
    except Exception as e:
        logger.error(f"Error fetching parcour by ID {parcour_id}: {e}")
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


@app.get("/users")
async def get_users():
    try:
        users = DataRepository.get_users()
        return {"users": users}
    except Exception as e:
        logger.error(f"Error fetching users: {e}")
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
        updated_checkpoint = DataRepository.update_checkpoints(
            checkpoint_data.get("checkpoint_ip"), checkpoint_data.get("checkpoint_name")
        )
        return {"updated_checkpoint": checkpoint_data.get("checkpoint_name")}
    except Exception as e:
        logger.error(
            f"Error updating checkpoint {checkpoint_data.get('checkpoint_name')}: {e}"
        )
        raise HTTPException(status_code=500, detail="Internal Server Error")


@app.put("/users/{user_id}")
async def update_user(user_id: int, user_data: dict):
    try:
        updated_user = DataRepository.update_user_info(
            user_id,
            user_data.get("name"),
            user_data.get("email"),
            user_data.get("bracelet_id"),
            user_data.get("avatar_path"),
        )
        print(user_data)
        return {"updated_user": user_id}
    except Exception as e:
        logger.error(f"Error updating user {user_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


@app.put("/parcours/{parcour_id}")
async def update_parcour(parcour_id: int, parcour_data: dict):
    try:
        updated_parcour = DataRepository.update_parcour_info(
            parcour_data.get("name"),
            seconds_to_time(parcour_data.get("max_time")),
            parcour_data.get("max_persons"),
            parcour_data.get("checkpoint_order"),
            parcour_id,
        )
        return {"updated_parcour": parcour_id}
    except Exception as e:
        logger.error(f"Error updating parcour {parcour_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


@app.post("/parcours")
async def create_parcour(parcour_data: dict):
    try:
        new_parcour = DataRepository.add_parcour(
            parcour_data.get("name"),
            seconds_to_time(parcour_data.get("max_time")),
            parcour_data.get("max_persons"),
            parcour_data.get("checkpoint_order"),
        )
        return {"new_parcour": new_parcour}
    except Exception as e:
        logger.error(f"Error creating parcour: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


@app.post("/users")
async def create_user(user_data: dict):
    try:
        new_user = DataRepository.add_user(
            user_data.get("email"), user_data.get("name"), user_data.get("bracelet_id"), user_data.get("avatar_path")
        )
        print(user_data)
        return {"new_user": new_user}
    except Exception as e:
        logger.error(f"Error creating user: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


@app.post("/logs")
async def create_log(log_data: dict):
    try:
        new_log = DataRepository.add_log(
            log_data.get("runid"),
            log_data.get("checkpointid"),
            log_data.get("bracelet_id"),
        )

        return {"new_log": new_log}
    except Exception as e:
        logger.error(f"Error creating log: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


@app.post("/runs")
async def create_run(run_data: dict):
    try:
        new_run = DataRepository.add_run(
            run_data.get("starttime"),
            run_data.get("stoptime"),
            run_data.get("userid"),
            run_data.get("parcourid"),
            run_data.get("type_run_id"),
        )
        return {"new_run": new_run}
    except Exception as e:
        logger.error(f"Error creating run: {e}")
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
        # Reset session_start_time to clear current_session runs
        session_start_time = time.time()
        # Also clear scoreboard session
        # DataRepository.clear_scoreboard_session()
        await session_delete()
        return {"result": result}
    except Exception as e:
        logger.error(f"Error resetting all bracelets: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


@app.get("/locate/{checkpoint_id}")
async def locate_checkpoint(checkpoint_id: int):
    try:
        device_id = DataRepository.get_device_id_by_checkpoint_id(checkpoint_id)
        if not device_id:
            return {"message": f"No device ID found for checkpoint {checkpoint_id}"}
        ws_message = json.dumps({"type": "locate"})

        await manager.send(device_id, ws_message)
        return {"message": f"Locate command sent to checkpoint {device_id}"}

    except Exception as e:
        logger.error(f"Error sending locate command to checkpoint {checkpoint_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


@app.get("/checkpoint/on/{checkpoint_id}")
async def activate_checkpoint(checkpoint_id: int):
    try:
        device_id = DataRepository.get_device_id_by_checkpoint_id(checkpoint_id)
        if not device_id:
            return {"message": f"No device ID found for checkpoint {checkpoint_id}"}
        ws_message = json.dumps({"type": "checkpoint_on"})

        await manager.send(device_id, ws_message)
        return {"message": f"Activate command sent to checkpoint {device_id}"}

    except Exception as e:
        logger.error(f"Error sending activate command to checkpoint {device_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")


@app.get("/checkpoint/off/{checkpoint_id}")
async def deactivate_checkpoint(checkpoint_id: int):
    try:
        device_id = DataRepository.get_device_id_by_checkpoint_id(checkpoint_id)
        if not device_id:
            return {"message": f"No device ID found for checkpoint {checkpoint_id}"}
        ws_message = json.dumps({"type": "checkpoint_off"})

        await manager.send(device_id, ws_message)
        return {"message": f"Deactivate command sent to checkpoint {device_id}"}

    except Exception as e:
        logger.error(f"Error sending deactivate command to checkpoint {device_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")

@app.get("/checkpoint/all_off")
async def deactivate_all_checkpoints():
    try:
        checkpoints = DataRepository.get_checkpoints()
        for checkpoint in checkpoints:
            device_id = checkpoint.get("checkpoint_name")
            if device_id:
                if device_id == "tagrun_button":
                    ws_message = json.dumps({"type": "game_stop"})
                    await manager.send(device_id, ws_message)
                ws_message = json.dumps({"type": "checkpoint_off"})
                await manager.send(device_id, ws_message)
        return {"message": "Deactivate command sent to all checkpoints"}
    except Exception as e:
        logger.error(f"Error sending deactivate command to all checkpoints: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")

@app.post("/admin/login")
async def admin_login(data: dict):
    global session_start_time
    session_start_time = time.time()
    passw = data.get("password")
    print(passw)
    hashed_pass = hashlib.sha256(passw.encode()).hexdigest()
    print(hashed_pass)
    if hashed_pass == ADMIN_PASSWORD_HASH:
        print("True")
        return {"authenticated":True}
    else:
        return {"authenticated":False}

    
@app.get("/runs/current_session")
async def get_runs_current_session():
    global session_ids
    try:
        ids = tuple(session_ids)
        runs = DataRepository.get_runs_session(ids)
        return {"runs": runs}
    except Exception as e:
        logger.error(f"Error fetching runs: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")

@app.post("/game/setup")
async def receive_game(data: dict):
    global game_loaded, current_game
    if game_loaded:
        print("Game al geladen")
        return {"message": "Game already loaded"}
    await sio.emit("server_message", {"msg": "game_loaded"})
    device_name = DataRepository.get_device_id_by_checkpoint_id(0)
    ws_message = json.dumps({"type": "game_loaded"})
    await manager.send(device_name, ws_message)
    print("Received game data: ", data, flush=True)
    print("game type: ", data.get("run_type"), flush=True)
    type_id = data.get("run_type")
    current_game = type_id
    game_loaded = True
    
    if type_id != 1:
        print("Non TVT game, run toevoegen aan database")
        if type_id == 3 or type_id == 4:
            parcour_id = 0
        else:
            parcour_id = data.get("parcour_id")
        DataRepository.add_run(
            starttime=None,
            stoptime=None,
            userid=0,
            parcourid=parcour_id,
            type_run_id=type_id,
        )
    else:
        print('TVT game, geen run toevoegen aan database')
    if (type_id != 1):
        await wait_for_button()
    
    match type_id:
        case 1:  # Team Vs Team
            # print("TVT", flush=True)
            # await handle_team_vs_team(data)
            raise HTTPException(status_code=404, detail="Deze gamemode is tijdelijk onbeschikbaar of werkt niet zoals het hoort!")
            pass
        case 2:  # Reverse Run
            await handle_reverse_run(data)
            pass
        case 3:  # Randomizer
            await handle_randomizer(data)
            pass
        case 4:  # Checkpoint Hunt
            await checkpoint_hunt(data)
        case 5:  # Time Trial
            await handle_time_trial(data)
            pass
        case _:
            print("Unknown game type")

    return {"received": data}

@app.delete("/parcours/{parcour_id}")
async def delete_parcour(parcour_id: int):
    try:
        result = DataRepository.remove_parcour(parcour_id)
        return {"deleted_parcour": parcour_id}
    except Exception as e:
        logger.error(f"Error deleting parcour {parcour_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")

# Functions

def is_run_completed():
    global current_game, current_checkpoint_index, checkpoint_sequence, checkpoint_hunt_state
    match current_game:
        case 1:
            return False
        case 4:
            return len(checkpoint_hunt_state["available"])-1 == 0
        case _:
            return (checkpoint_sequence and current_checkpoint_index >= len(checkpoint_sequence))
        
async def session_add():
    id = DataRepository.get_lateset_run_id()
    session_ids.append(id)

async def session_delete():
    session_ids.clear()
    print('Sessions deleted', flush=True)
    print(session_ids, flush=True)
    

async def wait_for_button():
    global game_in_progress
    if current_game == 1:
        await button_pressed_team.wait()
    print("wachten op start...")
    await button_pressed_event.wait()
    button_pressed_event.clear()
    game_in_progress = True
    now = datetime.now()
    time_str = now.strftime("%H:%M:%S.%f")[:-3]
    DataRepository.start_run(time_str)
    print("button pressed, doorgaan...")
    
# async def wait_button_tvt():
#     global game_in_progress
#     print("wachten op start...")
#     await button_pressed_team.wait()
#     button_pressed_team.clear()
#     for j in range (2):
#         for i in range(len(tvt.teams[j+1])):
#             print('Speler ', tvt.teams[j+1][i], ' van team ', j+1, ' is aan de beurt')
#             parcour_seq = json.loads(tvt.parcour_sequence)
#             for k in parcour_seq:
#                 print(k)
#                 await activate_checkpoint(k)
            
#     game_in_progress = True
#     now = datetime.now()
#     time_str = now.strftime("%H:%M:%S.%f")[:-3]

async def wait_button_tvt():
    global game_in_progress

    for team_id in range(1, 3):

        print(f"Wachten op start voor team {team_id}...")
        await button_pressed_team.wait()
        button_pressed_team.clear()

        # Loop door alle spelers van dit team
        for speler in tvt.teams[team_id]:
            print(f"Speler {speler} van team {team_id} is aan de beurt")

            # Parcours laden
            parcour_seq = json.loads(tvt.parcour_sequence)

            # Loop door alle checkpoints
            for checkpoint_id in parcour_seq:
                print(f"Checkpoint {checkpoint_id}")
                await activate_checkpoint(checkpoint_id)

        print(f"Team {team_id} is volledig klaar!")
        game_in_progress = True
    

async def handle_esp_message(device_id: str, data: dict):
    global game_in_progress, game_loaded, current_game
    if device_id not in esp_states:
        esp_states[device_id] = ESPState()

    esp_states[device_id].last_seen = time.time()

    match data.get("type"):
        case "hello":
            DataRepository.update_checkpoints(data.get("ip"), 1 , data.get("device"))
            print(f"{data.get('device')} is online", flush=True)
            return
        case "heartbeat":
            esp_states[device_id].last_seen = time.time()
        case "rfid_confirm_request":
            if game_in_progress == False or game_loaded == False:
                await manager.send(device_id, json.dumps({"type": "rfid_fail"}))
                return
            ok = await validate_checkpoint(device_id, data["uid"])
            
            if ok:
                await manager.send(device_id, json.dumps({"type": "rfid_ok"}))
                await handle_rfid({"uid": data["uid"],"device": device_id})
            else:
                await manager.send(device_id, json.dumps({"type": "rfid_fail"}))
        case "rfid":
            data["device"] = device_id
            await handle_rfid(data)
        case "button_press":
            print("BUTTON", flush=True)
            if current_game == 1:
                duration = tvt.finish_player_run()
                button_pressed_team.set()

                return
            if game_in_progress == False and game_loaded == True:
                DataRepository.add_log_start_stop(data.get('uid'))
                ws_message = json.dumps({"type": "game_start"})
                await manager.send(device_id, ws_message)
                button_pressed_event.set()
            elif game_in_progress == True and game_loaded == True:
                if not is_run_completed():
                    print("Run nog niet klaar, stop genegeerd", flush=True)
                    await manager.send(device_id, json.dumps({"type": "run_not_finished"}))
                    return
                now = datetime.now()
                time_str = now.strftime("%H:%M:%S.%f")[:-3]
                DataRepository.add_log_start_stop(data.get('uid'))
                DataRepository.finish_run(time_str)
                if current_game == 1:
                    return TVT
                
                ws_message = json.dumps({"type": "game_stop"})
                await manager.send(device_id, ws_message)
                game_in_progress = False
                game_loaded = False
                if current_game == 4:
                    checkpoint_hunt_state["active"] = False
                    checkpoint_hunt_state["available"].clear()
                await session_add()
                await end_game()
            else:
                print("Geen game gestart", flush=True)
                print(game_in_progress, " ",game_loaded, flush=True)
            return
        case _:
            logger.warning(
                f"Unknown message type from device {device_id}: {data.get('type')}"
            )
            
async def validate_checkpoint(device_id: str, uid: setattr) -> bool:
    global current_game
    scanned_checkpoint = int(device_id.replace("tagrun_checkpoint_", ""))
    
    if current_game == 1:
        active_player = tvt.get_active_player()
        return uid == active_player
                
    if current_game == 4:
        scanned_checkpoint = int(device_id.replace("tagrun_checkpoint_", ""))
        return scanned_checkpoint in checkpoint_hunt_state["available"]
    if not checkpoint_sequence:
        return False
    
    if current_checkpoint_index >= len(checkpoint_sequence):
        return False       
    expected_checkpoint = checkpoint_sequence[current_checkpoint_index]
    if scanned_checkpoint == expected_checkpoint:
        return True
    else: 
        print(f"Validating checkpoint. Scanned: {scanned_checkpoint}, Expected: {expected_checkpoint}")
        return False

async def heartbeat_watchdog():
    while True:
        now = time.time()
        for device_id, state in list(esp_states.items()):
            if now - state.last_seen > 10:
                DataRepository.update_checkpoints(None, 0 , device_id)
                print(f"Device {device_id} is offline")
                await manager.disconnect(device_id)
                esp_states.pop(device_id, None)
        await asyncio.sleep(5)

def seconds_to_time(seconds: float) -> str:
    seconds = seconds % 86400
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = seconds % 60
    return f"{hours:02d}:{minutes:02d}:{secs:06.3f}"

async def handle_rfid(data: dict):
    global current_checkpoint_index, checkpoint_sequence
    rfid_tag = data.get("uid")
    checkpoint_name = data.get("device")
    run_id = DataRepository.get_active_run()["runid"]
    logger.info(f"Handling RFID tag: {rfid_tag}")
    checkpoint_id = DataRepository.get_checkpoint_by_name(checkpoint_name)
    DataRepository.add_log(
        runid=run_id, checkpointid=checkpoint_id["checkpointid"], bracelet_id=rfid_tag
    )

    bracelet_id = rfid_tag
    run = DataRepository.get_empty_run()
    if run is not None:
        print("No User")
        DataRepository.update_userid(bracelet_id)

    # last_run = DataRepository.get_last_run()
    # last_bracelet = last_run["bracelet_id"]
    # print(last_run, last_bracelet, rfid_tag, flush=True)
    # if last_bracelet != rfid_tag:
    #     await manager.send(checkpoint_name, json.dumps({"type": "rfid_fail"}))
    #     return False

    match current_game:
        case 1:  # Team Vs Team
            if (checkpoint_sequence and checkpoint_id["checkpointid"] == checkpoint_sequence[current_checkpoint_index]):
                current_checkpoint_index += 1
                
                if current_checkpoint_index >= len(checkpoint_sequence):
                    duration = tvt.finish_player_run()
                    
                    result = tvt.next_player()
                    
                    if result == "GAME_FINISHED":
                        print("Team vs Team klaar", flush=True)
                        await end_game()
                        return

                    new_active = tvt.get_active_player()
                    current_checkpoint_index = 0
                    tvt.start_player_run()
                    print(f"Nieuwe speler start: {new_active}")
                    await activate_checkpoint(checkpoint_sequence[current_checkpoint_index])
        case 2:  # Reverse Run
            current_checkpoint_index, checkpoint_sequence
            if (
                checkpoint_sequence
                and checkpoint_id["checkpointid"]
                == checkpoint_sequence[current_checkpoint_index]
            ):
                current_checkpoint_index += 1
                if current_checkpoint_index < len(checkpoint_sequence):
                    await activate_checkpoint(
                        checkpoint_sequence[current_checkpoint_index]
                    )
        case 3:  # Randomizer
            current_checkpoint_index, checkpoint_sequence
            if (
                checkpoint_sequence
                and checkpoint_id["checkpointid"]
                == checkpoint_sequence[current_checkpoint_index]
            ):
                current_checkpoint_index += 1
                if current_checkpoint_index < len(checkpoint_sequence):
                    await activate_checkpoint(
                        checkpoint_sequence[current_checkpoint_index]
                    )
        case 4:  # Checkpoint Hunt
            cp_id = checkpoint_id["checkpointid"]
            
            if cp_id not in checkpoint_hunt_state["available"]:
                return
            
            checkpoint_hunt_state["available"].remove(cp_id)
            print(f"remaining checkpoints: {checkpoint_hunt_state['available']}")
        case 5:  # Time Trial
            current_checkpoint_index, checkpoint_sequence
            if (
                checkpoint_sequence
                and checkpoint_id["checkpointid"]
                == checkpoint_sequence[current_checkpoint_index]
            ):
                current_checkpoint_index += 1
                if current_checkpoint_index < len(checkpoint_sequence):
                    await activate_checkpoint(
                        checkpoint_sequence[current_checkpoint_index]
                    )

# Socket.IO Handlers

@sio.event
async def end_game():
    print("STOP GAME")
    logger.info({"game_ended":True})
    await sio.emit("game_ended", {"game_ended": True})

def format_time(seconds):
    if seconds is None:
        return "--:--.---"

    minutes = int(seconds // 60)
    remaining_seconds = seconds % 60
    whole_seconds = int(remaining_seconds)
    milliseconds = int((remaining_seconds - whole_seconds) * 1000)

    return f"{minutes:02d}:{whole_seconds:02d}.{milliseconds:03d}"

def format_timedelta_mmss(td):
    total_seconds = int(td.total_seconds())
    minutes, seconds = divmod(total_seconds, 60)
    return f"{int(minutes):02}:{seconds:06.3f}"

def format_timedelta_hhmmss(td):
    total_seconds = int(td.total_seconds())
    hours, remainder = divmod(total_seconds, 3600)
    minutes, seconds = divmod(remainder, 60)
    return f"{int(hours):02}:{int(minutes):02}:{seconds:06.3f}"

# Helper functie: Haal scoreboard data op en format het
async def get_formatted_scoreboard_data():
    live_runner = None
    is_live = False
    try:
        # Sessie rankings
        sessie_data = DataRepository.get_scoreboard_sessie()
        sessie_rankings = []
        for idx, run in enumerate(sessie_data):
            sessie_rankings.append(
                {
                    "name": run["name"],
                    "time": format_time(run["duration"]),
                    "rank": idx + 1,
                    "avatar": run["avatar_path"] or f"../images/avatars/default.jpg",
                    "trend": "neutral",
                }
            )

        # Allertijden rankings
        allertijden_data = DataRepository.get_scoreboard_allertijden()
        allertijden_rankings = []
        for idx, run in enumerate(allertijden_data):
            allertijden_rankings.append(
                {
                    "name": run["name"],
                    "time": format_time(run["duration"]),
                    "rank": idx + 1,
                    "avatar": run["avatar_path"] or f"../images/avatars/default.jpg",
                    "trend": "neutral",
                }
            )

        # Live runner (actieve run zonder stoptime)
        live_data = DataRepository.get_live_runner()

        if live_data is not None:
            is_live = True
            
            
            if live_data["checkpoints_totaal"] == 1:
                live_data["checkpoints_totaal"] = len(DataRepository.get_available_checkpoints())-1
                print("Aangepast totaal aantal checkpoints voor live runner: ", live_data["checkpoints_totaal"])

            live_runner = {
                "starttime": format_timedelta_hhmmss(live_data["starttime"]),
                "name": live_data["name"],
                "avatar": live_data["avatar_path"],
                "ch_done": live_data["checkpoints_gehaald"],
                "ch_total": live_data["checkpoints_totaal"],
            }
        else:
            print("Geen lifve_runner data beschikbaar")

    except Exception as e:
        logger.error(f"Error getting scoreboard data: {e}")
        return {
            "sessie": [],
            "allertijden": [],
            "teams": [],
            "live_runner": None,
            "is_live": False,
        }

    finally:
        return {
            "sessie": sessie_rankings,
            "allertijden": allertijden_rankings,
            "teams": [],  # Nog niet geïmplementeerd
            "live_runner": live_runner,
            "is_live": is_live,
        }

@sio.event
async def connect(sid, environ):
    logger.info(f"[Socket.IO] Client geconnecteerd: {sid}")
    await sio.emit("B2F_connect", {"message": "Connected to TagRun backend!"}, to=sid)

@sio.event
async def disconnect(sid):
    logger.info(f"[Socket.IO] Client gedisconnecteerd: {sid}")

@sio.event
async def request_scoreboard_data(sid):
    data = await get_formatted_scoreboard_data()
    # print(data)

    # Stuur de data terug naar de client die het vroeg
    await sio.emit("sessie_ranking_update", {"rankings": data["sessie"]}, to=sid)
    await sio.emit(
        "allertijden_ranking_update", {"rankings": data["allertijden"]}, to=sid
    )
    await sio.emit("teams_ranking_update", {"rankings": data["teams"]}, to=sid)
    await sio.emit(
        "live_runner_update",
        {"runner": data["live_runner"], "isLive": data["is_live"]},
        to=sid,
    )
    
@sio.event
async def request_live_game(sid):
    data = DataRepository.get_current_game()
    if not data or "starttime" not in data or data["starttime"] is None:
        data = data or {}
        data["starttime"] = 0
    else:
        data["starttime"] = format_timedelta_hhmmss(data["starttime"])
    await sio.emit("live_game", {"game": data}, to=sid)

    # logger.info(f"[Socket.IO] Scoreboard data verzonden naar {sid}")

@sio.event
async def request_checkpoint_connection(sid):
    checkpoints = DataRepository.get_checkpoints()
    await sio.emit("checkpoint_connection", {"checkpoints": checkpoints}, to=sid)

# Games
async def handle_team_vs_team(data: dict):
    global tvt
    print(data.get("team_1"))
    print(data.get("team_2"))
    team1 = data.get("team_1")
    team2 = data.get("team_2")
    parcour_seq = DataRepository.get_parcour_by_id(data.get("parcour_id"))
    
    tvt.setup(team1, team2, parcour_seq.get("checkpoint_order", []))
    
    await wait_button_tvt()

async def handle_reverse_run(data: dict):
    parcour = DataRepository.get_parcour_by_id(data.get("parcour_id"))
    global checkpoint_sequence, current_checkpoint_index
    checkpoint_sequence = parcour.get("checkpoint_order", [])
    checkpoint_sequence = json.loads(checkpoint_sequence)
    checkpoint_sequence.reverse()
    print(checkpoint_sequence, " ", type(checkpoint_sequence))
    current_checkpoint_index = 0
    if checkpoint_sequence:
        await activate_checkpoint(checkpoint_sequence[0])


async def handle_randomizer(data: dict):
    global checkpoint_sequence, current_checkpoint_index


    available_ch = DataRepository.get_available_checkpoints()
    checkpoints = [c["checkpointid"] for c in available_ch if c["checkpointid"] != 0]
    print(checkpoints)
    import random

    checkpoint_sequence = random.sample(checkpoints, len(checkpoints))
    print(checkpoint_sequence)
    current_checkpoint_index = 0
    if checkpoint_sequence:
        await activate_checkpoint(checkpoint_sequence[0])

checkpoint_hunt_state = {
    "active": False,
    "available": set()
}
async def checkpoint_hunt(data: dict):
    global checkpoint_hunt_state
    checkpoints = DataRepository.get_available_checkpoints()
    
    checkpoint_hunt_state["available"] = {c["checkpointid"] for c in checkpoints}
    checkpoint_hunt_state["active"] = True
    
    for i in checkpoints:
        print(i["checkpointid"])
        await activate_checkpoint(i["checkpointid"])


async def handle_time_trial(data: dict):
    parcour_id = data.get("parcour_id")
    parcour = DataRepository.get_parcour_by_id(parcour_id)
    global checkpoint_sequence, current_checkpoint_index
    checkpoint_sequence = parcour.get("checkpoint_order", [])
    checkpoint_sequence = json.loads(checkpoint_sequence)
    print(checkpoint_sequence, " ", type(checkpoint_sequence))
    current_checkpoint_index = 0
    if checkpoint_sequence:
        await activate_checkpoint(checkpoint_sequence[0])


# socket_enabled = False

# Run the app
if __name__ == "__main__":
    uvicorn.run(sio_app, host="0.0.0.0", port=8000)
