import os
import sqlite3

DB_PATH = os.getenv("DATABASE_URL", "metflix.db")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db():
    conn = get_db()
    cursor = conn.cursor()

    # 1. Таблица пользователей
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL
        )
    """)

    # 2. Таблица фильмов и сериалов
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS movies (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            type TEXT NOT NULL,
            genre TEXT NOT NULL,
            year INTEGER NOT NULL,
            rating_kp REAL NOT NULL,
            rating_imdb REAL NOT NULL,
            voice TEXT NOT NULL,
            poster TEXT NOT NULL,
            description TEXT NOT NULL
        )
    """)

    # 3. Связующая таблица «Смотреть позже» + оценки пользователей
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS watchlist (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            movie_id INTEGER NOT NULL,
            user_rating INTEGER,
            UNIQUE(user_id, movie_id),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
        )
    """)

    # 4. Статусы фильмов пользователя (want, watching, watched, not_interested)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS user_movie_statuses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            movie_id INTEGER NOT NULL,
            status TEXT NOT NULL,
            UNIQUE(user_id, movie_id),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
        )
    """)

    # 5. История просмотров пользователя
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS watch_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            movie_id INTEGER NOT NULL,
            viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
        )
    """)

    # Проверяем, заполнена ли таблица movies; если пустая — добавляем 15 записей
    count = cursor.execute("SELECT COUNT(*) FROM movies").fetchone()[0]
    if count == 0:
        initial_movies = [
            ("Человек-паук: Новый день", "Фильмы", "Фантастика, Боевик", 2026, 8.2, 8.0, "Дубляж", "images/spiderman.jpg", "Питер Паркер начинает новую главу своей жизни, сталкиваясь с угрозами, которые ставят под удар весь Нью-Йорк."),
            ("Обитель зла", "Фильмы", "Ужасы, Фантастика", 2026, 7.1, 6.9, "Дубляж", "images/resident-evil.jpg", "Выжившие в закрытом городе пытаются выбраться из лаборатории корпорации, где вышел из-под контроля смертельный вирус."),
            ("Сердце зверя", "Фильмы", "Боевик, Триллер", 2026, 7.6, 7.5, "Дубляж", "images/heart-of-the-beast.jpg", "Бывший спецназовец и его боевой пёс вынуждены выживать в суровой дикой природе Аляски после авиакатастрофы."),
            ("Уличный боец", "Фильмы", "Боевик, Приключения", 2026, 7.3, 7.1, "Дубляж", "images/street-fighter.jpg", "Лучшие бойцы со всего мира сходятся на подпольном турнире, за которым скрывается заговор преступного синдиката."),
            ("Вышка 2", "Фильмы", "Триллер, Драма", 2026, 7.0, 6.8, "Дубляж", "images/fall-2.jpg", "Новая смертельная ловушка на головокружительной высоте проверяет героинь на прочность и волю к жизни."),
            ("Диггер", "Фильмы", "Триллер, Детектив", 2026, 7.4, 7.2, "Дубляж", "images/digger.jpg", "Исследователь подземных коммуникаций находит в заброшенных тоннелях следы засекреченного эксперимента."),
            ("Дюна: Часть вторая", "Фильмы", "Фантастика, Приключения", 2024, 8.4, 8.5, "Дубляж", "images/dune2.jpg", "Пол Атрейдес объединяется с фременами, чтобы отомстить заговорщикам, уничтожившим его семью."),
            ("Оппенгеймер", "Фильмы", "Драма, Биография", 2023, 8.1, 8.3, "Дубляж", "images/oppenheimer.jpg", "История создания первой атомной бомбы и морального выбора её главного разработчика."),
            ("Интерстеллар", "Фильмы", "Фантастика, Драма", 2014, 8.6, 8.7, "Дубляж", "images/interstellar.jpg", "Экспедиция исследователей отправляется сквозь червоточину в поисках нового дома для человечества."),
            ("Во все тяжкие", "Сериалы", "Криминал, Драма", 2008, 8.9, 9.5, "LostFilm", "images/breaking-bad.jpg", "Школьный учитель химии начинает производить метамфетамин, чтобы обеспечить будущее своей семьи."),
            ("Аркейн", "Мультфильмы", "Фэнтези, Боевик", 2021, 8.8, 9.0, "Дубляж", "images/arcane.jpg", "История двух сестёр, оказавшихся по разные стороны баррикад в конфликте Пилтовера и Зауна."),
            ("Человек-паук: Паутина вселенных", "Мультфильмы", "Фантастика, Приключения", 2023, 8.5, 8.6, "Дубляж", "images/spiderverse.jpg", "Майлз Моралес путешествует по мультивселенной и встречает команду Людей-пауков."),
            ("Атака титанов", "Аниме", "Фэнтези, Боевик", 2013, 8.7, 9.1, "AniLibria", "images/aot.jpg", "Остатки человечества ведут отчаянную борьбу за выживание против гигантских титанов."),
            ("Магическая битва", "Аниме", "Фэнтези, Экшен", 2020, 8.4, 8.6, "AniDUB", "images/jjk.jpg", "Старшеклассник Юдзи Итадори вступает в тайную организацию магов, сражающихся с проклятиями."),
            ("Игра в кальмара", "Дорамы", "Триллер, Драма", 2021, 7.6, 8.0, "Дубляж", "images/squid-game.jpg", "Сотни людей с огромными долгами соглашаются сыграть в детские игры ради колоссального денежного приза.")
        ]

        cursor.executemany("""
            INSERT INTO movies (title, type, genre, year, rating_kp, rating_imdb, voice, poster, description)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, initial_movies)

    conn.commit()
    conn.close()

def get_user_profile_stats(user_id: int):
    conn = get_db()
    cursor = conn.cursor()

    rows = cursor.execute("""
        SELECT status, COUNT(*) as cnt
        FROM user_movie_statuses
        WHERE user_id = ?
        GROUP BY status
    """, (user_id,)).fetchall()

    history_count = cursor.execute(
        "SELECT COUNT(*) FROM watch_history WHERE user_id = ?",
        (user_id,)
    ).fetchone()[0]

    conn.close()

    stats = {
        "want": 0,
        "watching": 0,
        "watched": 0,
        "not_interested": 0,
        "history": history_count
    }
    for row in rows:
        stats[row["status"]] = row["cnt"]
    return stats

    
if __name__ == "__main__":
    init_db()
    print("База данных metflix.db успешно инициализирована!")