"""
Запуск сервера виртуальной примерочной ARTRU.

  python run.py

Откройте http://127.0.0.1:8000/designer
"""
from pathlib import Path

import uvicorn

ROOT = Path(__file__).resolve().parent

if __name__ == "__main__":
    uvicorn.run(
        "backend.main:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
        reload_dirs=[str(ROOT / "backend")],
    )
