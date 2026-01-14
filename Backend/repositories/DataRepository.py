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
    def get_runs():
        Query = "SELECT * FROM runs"
        return Database.get_rows(Query)
    
    @staticmethod
    def get_runs_by_user(user_id):
        Query = "SELECT * FROM runs WHERE user_id = %s"
        params = [user_id]
        return Database.get_rows(Query, params)
    
    @staticmethod
    def get_parcour_by_id(parcour_id):
        Query = "SELECT * FROM parcours WHERE parcourid = %s"
        params = [parcour_id]
        return Database.get_one_row(Query, params)
    
    @staticmethod
    def get_parcour_names():
        Query = "SELECT name FROM parcours"
        return Database.get_rows(Query)
    
    @staticmethod
    def get_user_by_email(email):
        Query = "SELECT * FROM users WHERE email = %s"
        params = [email]
        return Database.get_one_row(Query, params)
    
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
    def get_user_by_id(user_id):
        Query = "SELECT * FROM users WHERE userid = %s"
        params = [user_id]
        return Database.get_one_row(Query, params)
    
    @staticmethod
    def update_user_info(user_id, name, email, avatar_path):
        Query = "UPDATE users SET name = %s, email = %s, avatar_path = %s WHERE userid = %s"
        params = [name, email, avatar_path, user_id]
        return Database.execute_sql(Query, params)
    
    
    @staticmethod
    def update_parcour_info(name, max_time, max_persons, checkpoint_order, parcour_id):
        Query = "UPDATE parcours SET name = %s, max_time = %s, max_persons = %s, checkpoint_order = %s WHERE parcourid = %s"
        params = [name, max_time, max_persons, checkpoint_order, parcour_id]
        return Database.execute_sql(Query, params)
    
    @staticmethod
    def add_parcour(name, max_time, max_persons, checkpoint_order):
        Query = "INSERT INTO parcours (name, max_time, max_persons, checkpoint_order) VALUES (%s, %s, %s, %s)"
        params = [name, max_time, max_persons, checkpoint_order]
        return Database.execute_sql(Query, params)
    
    @staticmethod
    def add_user(email, name, avatar_path):
        Query = "INSERT INTO users (email, name, avatar_path) VALUES (%s, %s, %s)"
        params = [email, name, avatar_path]
        return Database.execute_sql(Query, params)
    
    @staticmethod
    def add_log(runid, checkpointid, bracelet_id):
        Query = "INSERT INTO logs (runid, checkpointid, bracelet_id) VALUES (%s, %s, %s)"
        params = [runid, checkpointid, bracelet_id]
        return Database.execute_sql(Query, params)