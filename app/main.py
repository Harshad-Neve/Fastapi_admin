from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

# 👇 ADD THIS
from app.api.routes import router

app = FastAPI()

# ✅ Serve static files
app.mount("/static", StaticFiles(directory="app/admin-frontend"), name="static")

# ✅ Serve frontend
@app.get("/")
def serve_index():
    return FileResponse("app/admin-frontend/index.html")

# 🔥 ADD THIS (MOST IMPORTANT)
app.include_router(router, prefix="/api")