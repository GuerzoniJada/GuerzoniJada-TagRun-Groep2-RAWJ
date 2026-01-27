import time

class TeamVsTeamEngine:
    def __init__(self):
        self.teams = {1: [], 2: []}
        self.current_team = 1
        self.current_player_index = 0
        self.current_run_start_time = None
        self.team_times = {1: 0.0, 2: 0.0}
        self.team_finished = {1: False, 2: False}
        self.parcour_sequence = []

    def setup(self, team1: list, team2: list, parcour_sequence: list):
        # Normaliseer UID's (uppercase) en verwijder None
        self.teams[1] = [uid.upper() for uid in team1 if uid]
        self.teams[2] = [uid.upper() for uid in team2 if uid]
        self.parcour_sequence = parcour_sequence

        self.current_team = 1
        self.current_player_index = 0
        self.team_times = {1: 0.0, 2: 0.0}
        self.team_finished = {1: False, 2: False}

    def get_active_player(self):
        team = self.teams[self.current_team]

        # Team heeft geen spelers
        if len(team) == 0:
            return None

        # Team is klaar
        if self.team_finished[self.current_team]:
            return None

        # Index buiten bereik → reset naar 0
        if self.current_player_index >= len(team):
            self.current_player_index = 0

        return team[self.current_player_index]

    def start_player_run(self):
        self.current_run_start_time = time.time()

    def finish_player_run(self):
        if self.current_run_start_time is None:
            return None

        duration = time.time() - self.current_run_start_time
        self.current_run_start_time = None
        self.team_times[self.current_team] += duration
        return duration

    def next_player(self):
        team = self.teams[self.current_team]

        # Geen spelers → direct klaar
        if len(team) == 0:
            self.team_finished[self.current_team] = True
            if self.current_team == 1:
                self.current_team = 2
                return self.next_player()
            return "GAME_FINISHED"

        self.current_player_index += 1

        # Team klaar?
        if self.current_player_index >= len(team):
            self.team_finished[self.current_team] = True

            # Wissel team
            if self.current_team == 1:
                self.current_team = 2
                self.current_player_index = 0

                # Team 2 heeft geen spelers → klaar
                if len(self.teams[2]) == 0:
                    return "GAME_FINISHED"

                return "NEXT_PLAYER"

            # Team 2 was bezig → game is klaar
            return "GAME_FINISHED"

        return "NEXT_PLAYER"
