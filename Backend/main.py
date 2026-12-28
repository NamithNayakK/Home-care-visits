from fastapi import FastAPI
import csv

app = FastAPI()

def read_csv(filename):
    with open(filename, "r") as file:
        return list(csv.DictReader(file))

@app.get("/")
def home():
    return {"message": "Backend running"}

@app.get("/visits")
def get_visits():
    return read_csv("visits.csv")

@app.get("/bills")
def get_bills():
    return read_csv("bills.csv")

@app.get("/visits/filter")
def filter_visits(status: str):
    visits = read_csv("visits.csv")
    result = []

    for visit in visits:
        if visit["status"] == status:
            result.append(visit)

    return result