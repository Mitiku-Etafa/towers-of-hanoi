from fastapi import FastAPI

app = FastAPI(
    title="Towers of Hanoi API",
    version="1.0.0",
    description="Backend API for the Towers of Hanoi game."
)

@app.get("/")
def root():
    return {
        "message": "Welcome to Towers of Hanoi API 🚀"
    }