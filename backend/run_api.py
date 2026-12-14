"""Run the local research API; no public network binding."""
from api.fastapi_app import start_api

if __name__ == "__main__":
    start_api(host="127.0.0.1", port=8000)
