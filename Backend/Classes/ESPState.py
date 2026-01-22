import time

class ESPState:
    def __init__(self):
        self.last_seen: float = time.time()
        self.online = True
        
