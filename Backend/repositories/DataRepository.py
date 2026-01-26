from .Database import Database


class DataRepository:
    @staticmethod
    def get_active_users():
        Query = "SELECT * FROM users WHERE bracelet_id IS NOT NULL"
        return Database.get_rows(Query)

    @staticmethod
    def get_checkpoints():
        Query = "SELECT * FROM checkpoints"
        return Database.get_rows(Query)
    
    @staticmethod
    def get_available_checkpoints():
        Query = "SELECT * FROM checkpoints WHERE available = 1"
        return Database.get_rows(Query)
    
    @staticmethod
    def get_runs():
        Query = "SELECT * FROM runs"
        return Database.get_rows(Query)
    
    @staticmethod
    def get_last_run():
        Query = "SELECT U.bracelet_id FROM runs R INNER JOIN users U ON R.userid = U.userid ORDER BY runid DESC LIMIT 1"
        return Database.get_one_row(Query)
    
    @staticmethod
    def get_last_run():
        Query = "SELECT U.bracelet_id FROM runs R INNER JOIN users U ON R.userid = U.userid ORDER BY runid DESC LIMIT 1"
        return Database.get_one_row(Query)
    
    @staticmethod
    def get_runs_session(ids):
        if not ids:
            return []
        placeholders = ','.join(['%s'] * len(ids))
        query = f"SELECT * FROM runs WHERE runid IN ({placeholders})"
        params = list(ids)
        return Database.get_rows(query, params)
    
    @staticmethod
    def get_lateset_run_id():
        Query = "SELECT runid FROM runs ORDER BY runid DESC LIMIT 1"
        result = Database.get_one_row(Query)
        if result:
            return result["runid"]
        return None

    @staticmethod
    def get_runs_by_user(user_id):
        Query = "SELECT runid, date, starttime, stoptime, userid, parcourid, runs.type_run_id, type_run_name FROM runs inner join type_runs on runs.type_run_id = type_runs.type_run_id WHERE userid = %s ORDER BY runid desc"
        params = [user_id]
        return Database.get_rows(Query, params)

    @staticmethod
    def get_top_by_parcourid(parcour_id):
        Query = "SELECT *, (stoptime - starttime) AS duration FROM tagrun.runs WHERE parcourid = %s ORDER BY duration ASC LIMIT 10;"
        params = [parcour_id]
        return Database.get_rows(Query, params)

    @staticmethod
    def get_best_run_by_user(user_id):
        Query = "SELECT *, (stoptime - starttime) AS duration FROM tagrun.runs WHERE userid = %s ORDER BY duration ASC LIMIT 1;"
        params = [user_id]
        return Database.get_one_row(Query, params)

    @staticmethod
    def get_parcour_by_id(parcour_id):
        Query = "SELECT * FROM parcours WHERE parcourid = %s"
        params = [parcour_id]
        return Database.get_one_row(Query, params)

    @staticmethod
    def get_parcour_names():
        Query = "SELECT parcourid,name FROM parcours WHERE parcourid != 0"
        return Database.get_rows(Query)
    
    @staticmethod
    def get_current_game():
        Query = "SELECT TR.type_run_name, R.starttime FROM runs R INNER JOIN type_runs TR ON R.type_run_id = TR.type_run_id WHERE R.stoptime IS NULL"
        return Database.get_one_row(Query)

    @staticmethod
    def get_custom_info(parcour_id):
        Query = """SELECT P.parcourid, P.name, P.max_time, P.max_persons, jt.place, C.*
            FROM parcours P
            JOIN JSON_TABLE(
                P.checkpoint_order,
                '$[*]' COLUMNS(
                    place FOR ORDINALITY,
                    checkpointid INT PATH '$'
                )
            ) jt
                ON TRUE
            JOIN checkpoints C
                ON C.checkpointid = jt.checkpointid
            WHERE parcourid = %s
            ORDER BY jt.place;"""
        params = [parcour_id]
        return Database.get_rows(Query, params)
    

    @staticmethod
    def get_user_by_email(email):
        Query = "SELECT * FROM users WHERE email = %s"
        params = [email]
        return Database.get_one_row(Query, params)

    @staticmethod
    def get_users():
        Query = "SELECT * FROM users"
        return Database.get_rows(Query)

    @staticmethod
    def get_runs_by_date(date):
        Query = "SELECT * FROM runs WHERE DATE(date) = %s"
        params = [date]
        return Database.get_rows(Query, params)

    @staticmethod
    def get_checkpoint_names():
        Query = "SELECT DISTINCT checkpoint_name FROM checkpoints"
        return Database.get_rows(Query)

    @staticmethod
    def get_checkpoint_by_name(name):
        Query = "SELECT * FROM checkpoints WHERE checkpoint_name = %s"
        params = [name]
        return Database.get_one_row(Query, params)

    @staticmethod
    def get_device_id_by_checkpoint_id(checkpoint_id):
        Query = "SELECT checkpoint_name FROM checkpoints WHERE checkpointid = %s"
        params = [checkpoint_id]
        result = Database.get_one_row(Query, params)
        if result:
            return result["checkpoint_name"]
        return None

    @staticmethod
    def get_user_by_id(user_id):
        Query = "SELECT * FROM users WHERE userid = %s"
        params = [user_id]
        return Database.get_one_row(Query, params)

    @staticmethod
    def get_logs_per_run_per_user(user_id, run_id):
        Query = "SELECT L.*, U.name, R.starttime, R.stoptime, T.type_run_name FROM timelogs as L INNER JOIN runs as R ON R.runid = L.runid INNER JOIN users AS U ON U.userid = R.userid INNER JOIN type_runs as T ON T.type_run_id = R.type_run_id WHERE U.userid = %s AND R.runid = %s;"
        params = [user_id, run_id]
        return Database.get_rows(Query, params)

    @staticmethod
    def get_all_bracelets():
        Query = "SELECT bracelet_id, name FROM users WHERE bracelet_id IS NOT NULL"
        return Database.get_rows(Query)

    @staticmethod
    def update_user_info(user_id, name, email, bracelet_id,avatar_path):
        Query = (
            "UPDATE users SET name = %s, email = %s, bracelet_id = %s, avatar_path = %s WHERE userid = %s"
        )
        params = [name, email, bracelet_id, avatar_path, user_id]
        return Database.execute_sql(Query, params)

    @staticmethod
    def update_parcour_info(name, max_time, max_persons, checkpoint_order, parcour_id):
        Query = "UPDATE parcours SET name = %s, max_time = %s, max_persons = %s, checkpoint_order = %s WHERE parcourid = %s"
        params = [name, max_time, max_persons, checkpoint_order, parcour_id]
        return Database.execute_sql(Query, params)

    @staticmethod
    def update_checkpoints(checkpoint_ip, available, checkpoint_name):
        Query = "UPDATE checkpoints SET checkpoint_ip = %s, available = %s WHERE checkpoint_name = %s"
        params = [checkpoint_ip, available, checkpoint_name]
        return Database.execute_sql(Query, params)

    @staticmethod
    def add_parcour(name, max_time, max_persons, checkpoint_order):
        Query = "INSERT INTO parcours (name, max_time, max_persons, checkpoint_order) VALUES (%s, %s, %s, %s)"
        params = [name, max_time, max_persons, checkpoint_order]
        return Database.execute_sql(Query, params)

    @staticmethod
    def add_user(email, name, bracelet_id, avatar_path):
        Query = "INSERT INTO users (email, name, bracelet_id, avatar_path) VALUES (%s, %s, %s, %s)"
        params = [email, name, bracelet_id, avatar_path]
        return Database.execute_sql(Query, params)
    
    @staticmethod
    def assign_bracelet_to_user(email, bracelet_id):
        Query = "UPDATE users SET bracelet_id = %s WHERE email = %s"
        params = [bracelet_id, email]
        return Database.execute_sql(Query, params)  
    
    @staticmethod
    def update_userid(bracelet_id):
        Query = "UPDATE runs R SET R.userid = (SELECT U.userid from users U WHERE U.bracelet_id = %s) WHERE R.userid = 0"
        params = [bracelet_id]
        return Database.execute_sql(Query, params)

    @staticmethod
    def add_log(runid, checkpointid, bracelet_id):
        Query = "INSERT INTO timelogs (runid, checkpointid, bracelet_id) VALUES (%s, %s, %s)"
        params = [runid, checkpointid, bracelet_id]
        return Database.execute_sql(Query, params)
    
    @staticmethod
    def add_log_start_stop(bracelet_id):
        Query = "INSERT INTO timelogs (runid, checkpointid, bracelet_id) VALUES ((SELECT runid FROM runs WHERE stoptime IS NULL), 0, %s)"
        params = [bracelet_id]
        return Database.execute_sql(Query, params)

    @staticmethod
    def add_run(starttime, stoptime, userid, parcourid = 0, type_run_id = 0):
        Query = "INSERT INTO runs (starttime, stoptime, userid, parcourid, type_run_id) VALUES (%s, %s, %s, %s, %s)"
        params = [starttime, stoptime, userid, parcourid, type_run_id]
        return Database.execute_sql(Query, params)


    @staticmethod
    def get_active_run():
        Query = "SELECT * FROM runs WHERE stoptime IS NULL ORDER BY runid DESC LIMIT 1"
        return Database.get_one_row(Query)

    @staticmethod
    def remove_user(user_id):
        Query = "DELETE FROM users WHERE userid = %s"
        params = [user_id]
        return Database.execute_sql(Query, params)

    @staticmethod
    def remove_bracelet_from_user(bracelet_id):
        Query = "UPDATE users SET bracelet_id = NULL WHERE bracelet_id = %s LIMIT 1"
        params = [bracelet_id]
        return Database.execute_sql(Query, params)

    @staticmethod
    def remove_parcour(parcour_id):
        Query = "UPDATE runs SET parcourid = NULL WHERE parcourid = %s;"
        params = [parcour_id]
        Database.execute_sql(Query, params)
        Query = "DELETE FROM parcours WHERE parcourid = %s"
        params = [parcour_id]
        return Database.execute_sql(Query, params)
    
    @staticmethod
    def set_all_bracelets_to_null():
        Query = "UPDATE users SET bracelet_id = NULL LIMIT 50"
        return Database.execute_sql(Query)
    
    @staticmethod
    def add_stoptime_run(runid, stoptime):
        Query = "UPDATE runs SET stoptime = %s WHERE runid = %s"
        params = [stoptime, runid]
        return Database.execute_sql(Query, params)

    # ===== SCOREBOARD QUERIES =====

    @staticmethod
    def get_scoreboard_sessie():
        Query = """
            SELECT 
                users.name, 
                users.avatar_path, 
                (runs.stoptime - runs.starttime) as duration,
                runs.runid,
                runs.date
            FROM runs 
            INNER JOIN users ON runs.userid = users.userid
            WHERE DATE(runs.date) = CURDATE() AND runs.stoptime IS NOT NULL
            ORDER BY duration ASC
        """
        return Database.get_rows(Query)

    @staticmethod
    def get_scoreboard_allertijden():
        """
        Haalt de beste run per user op (all-time)
        Groepeert per user en neemt de snelste tijd
        """
        Query = """
            SELECT 
                users.name, 
                users.avatar_path, 
                MIN(runs.stoptime - runs.starttime) as duration
            FROM runs 
            INNER JOIN users ON runs.userid = users.userid
            WHERE runs.stoptime IS NOT NULL
            GROUP BY users.userid, users.name, users.avatar_path
            ORDER BY duration ASC
        """
        return Database.get_rows(Query)

    @staticmethod
    def get_live_runner():
        Query = """SELECT
                R.starttime,
                U.name,
                U.avatar_path,
                COUNT(DISTINCT T.checkpointid) AS checkpoints_gehaald,
                CASE
                    WHEN P.checkpoint_order IS NULL OR P.checkpoint_order = ''
                    THEN 0
                    ELSE
                        LENGTH(P.checkpoint_order)
                        - LENGTH(REPLACE(P.checkpoint_order, ',', ''))
                        + 1
                END AS checkpoints_totaal
            FROM runs R
            INNER JOIN users U ON R.userid = U.userid
            INNER JOIN parcours P ON R.parcourid = P.parcourid
            LEFT JOIN timelogs T ON R.runid = T.runid
            WHERE R.stoptime IS NULL
            GROUP BY
                R.runid,
                R.starttime,
                U.name,
                U.avatar_path,
                P.checkpoint_order;
            """
        return Database.get_one_row(Query)

    @staticmethod
    def finish_run(stoptime):
        Query = "UPDATE runs SET stoptime = %s WHERE stoptime IS NULL ORDER BY runid DESC LIMIT 1"
        params = [stoptime]
        return Database.execute_sql(Query, params)

    @staticmethod
    def start_run(starttime):
        Query = "UPDATE runs SET starttime = %s WHERE starttime IS NULL ORDER BY runid DESC LIMIT 1"
        params = [starttime]
        return Database.execute_sql(Query, params)
    
    @staticmethod
    def get_empty_run():
        Query = "SELECT * FROM runs WHERE userid = 0 ORDER BY runid DESC LIMIT 1"
        return Database.get_one_row(Query)

    @staticmethod
    def run_set_user(run_id, user_id):
        Query = "UPDATE runs SET userid = %s WHERE runid = %s"
        params = [user_id, run_id]
        return Database.execute_sql(Query, params)
