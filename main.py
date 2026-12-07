import os
import secrets
import bcrypt
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Header, Depends
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from database import get_db, init_db

# Загружаем переменные из файла .env
load_dotenv()

KP_API_KEY = os.getenv("KP_API_KEY", "")
SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key")

app = FastAPI(title="MetFlix API")

# При запуске сервера автоматически создаём таблицы и наполняем базу 15 фильмами
init_db()

# Хранилище активных сессий в памяти: {token: user_id}
ACTIVE_SESSIONS = {}


# --- Модели входящих данных ---
class RegisterRequest(BaseModel):
    username: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class WatchlistAddRequest(BaseModel):
    movie_id: int


class RatingRequest(BaseModel):
    rating: int


# --- Проверка авторизации на сервере ---
def get_current_user_id(authorization: str = Header(None)) -> int:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Требуется авторизация")
    token = authorization.replace("Bearer ", "").strip()
    user_id = ACTIVE_SESSIONS.get(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Сессия недействительна или устарела")
    return user_id


# --- Публичная конфигурация для фронтенда (ключ API из .env) ---
@app.get("/api/config")
def get_public_config():
    return {"kp_api_key": KP_API_KEY}


# ==========================================================================
# 1. ОБРАБОТЧИКИ КАТАЛОГА (список элементов и один элемент по ID)
# ==========================================================================

@app.get("/api/movies")
def get_movies():
    conn = get_db()
    rows = conn.execute("SELECT * FROM movies ORDER BY id ASC").fetchall()
    conn.close()
    return [dict(row) for row in rows]


@app.get("/api/movies/{movie_id}")
def get_movie_by_id(movie_id: int):
    conn = get_db()
    row = conn.execute("SELECT * FROM movies WHERE id = ?", (movie_id,)).fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Фильм или сериал не найден")
    return dict(row)


# ==========================================================================
# 2. УЧЕТНЫЕ ЗАПИСИ (регистрация с хешированием пароля и вход)
# ==========================================================================

@app.post("/api/register")
def register(data: RegisterRequest):
    username = data.username.strip()
    email = data.email.strip().lower()
    password = data.password

    if len(username) < 2:
        raise HTTPException(status_code=400, detail="Имя должно содержать минимум 2 символа")
    if "@" not in email or "." not in email:
        raise HTTPException(status_code=400, detail="Введите корректный email")
    if len(password) < 4:
        raise HTTPException(status_code=400, detail="Пароль должен быть не короче 4 символов")

    password_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    conn = get_db()
    try:
        cursor = conn.execute(
            "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
            (username, email, password_hash)
        )
        conn.commit()
        user_id = cursor.lastrowid
    except Exception:
        conn.close()
        raise HTTPException(status_code=400, detail="Пользователь с таким email уже зарегистрирован")

    conn.close()

    token = secrets.token_hex(24)
    ACTIVE_SESSIONS[token] = user_id
    return {"token": token, "username": username, "email": email}


@app.post("/api/login")
def login(data: LoginRequest):
    email = data.email.strip().lower()
    conn = get_db()
    user = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    conn.close()

    if not user:
        raise HTTPException(status_code=401, detail="Неверный email или пароль")

    is_valid = bcrypt.checkpw(
        data.password.encode("utf-8"),
        user["password_hash"].encode("utf-8")
    )
    if not is_valid:
        raise HTTPException(status_code=401, detail="Неверный email или пароль")

    token = secrets.token_hex(24)
    ACTIVE_SESSIONS[token] = user["id"]
    return {"token": token, "username": user["username"], "email": user["email"]}


# ==========================================================================
# 3. СПИСОК «СМОТРЕТЬ ПОЗЖЕ» И ОЦЕНКИ (доступно только после входа)
# ==========================================================================

@app.get("/api/watchlist")
def get_watchlist(user_id: int = Depends(get_current_user_id)):
    conn = get_db()
    rows = conn.execute("""
        SELECT m.*, w.user_rating
        FROM watchlist w
        JOIN movies m ON m.id = w.movie_id
        WHERE w.user_id = ?
        ORDER BY w.id DESC
    """, (user_id,)).fetchall()
    conn.close()
    return [dict(row) for row in rows]


@app.post("/api/watchlist")
def add_to_watchlist(data: WatchlistAddRequest, user_id: int = Depends(get_current_user_id)):
    conn = get_db()
    movie = conn.execute("SELECT id FROM movies WHERE id = ?", (data.movie_id,)).fetchone()
    if not movie:
        conn.close()
        raise HTTPException(status_code=404, detail="Фильм не найден")

    conn.execute(
        "INSERT OR IGNORE INTO watchlist (user_id, movie_id) VALUES (?, ?)",
        (user_id, data.movie_id)
    )
    conn.commit()
    conn.close()
    return {"status": "ok", "message": "Добавлено в список «Смотреть позже»"}


@app.patch("/api/watchlist/{movie_id}/rating")
def rate_watchlist_movie(movie_id: int, data: RatingRequest, user_id: int = Depends(get_current_user_id)):
    if not (1 <= data.rating <= 10):
        raise HTTPException(status_code=400, detail="Оценка должна быть от 1 до 10")

    conn = get_db()
    conn.execute(
        "UPDATE watchlist SET user_rating = ? WHERE user_id = ? AND movie_id = ?",
        (data.rating, user_id, movie_id)
    )
    conn.commit()
    conn.close()
    return {"status": "ok"}


@app.delete("/api/watchlist/{movie_id}")
def remove_from_watchlist(movie_id: int, user_id: int = Depends(get_current_user_id)):
    conn = get_db()
    conn.execute(
        "DELETE FROM watchlist WHERE user_id = ? AND movie_id = ?",
        (user_id, movie_id)
    )
    conn.commit()
    conn.close()
    return {"status": "ok"}


# Раздаём HTML, CSS, JS и картинки прямо с нашего сервера
app.mount("/", StaticFiles(directory=".", html=True), name="static")