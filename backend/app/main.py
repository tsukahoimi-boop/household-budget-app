from app.database import get_connection

from fastapi import FastAPI

from pydantic import BaseModel

class Transaction(BaseModel):
    date : str
    category : str
    amount : int
    memo : str

app = FastAPI(title="Household Budget API")

# 仮の支出データ
transactions = [
    {
        "id": 1,
        "date": "2026-11-16",
        "category": "食費",
        "amount": 1500,
        "memo": "昼食"
    },
    {
        "id": 2,
        "date": "2026-11-16",
        "category": "日用品",
        "amount": 500,
        "memo": "洗剤"
    }
]


@app.get("/")
def read_root():
    return {"message": "家計簿アプリのAPIが起動しました！"}


@app.get("/transactions")
def get_transactions():
    return transactions

@app.post("/transactions")
def create_transaction(transaction : Transaction):
    new_transaction = transaction.model_dump()
    new_transaction["id"] = len(transactions) + 1

    transactions.append(new_transaction)

    return new_transaction

@app.get("/db-check")
def check_database():
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1;")
            result = cursor.fetchone()

    return {
        "database": "connected",
        "result": result[0]
    }

@app.get("/db-transactions")
def get_db_transactions():
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute("""
              SELECT
                t.id,
                t.transaction_date,
                c.name,
                t.amount_yen,
                t.memo
            FROM transactions t
            JOIN categories c
                ON t.category_id = c.id
            ORDER BY t.created_at ASC;
            """)

            rows = cursor.fetchall()
    return[
        {
            "id" : row[0],
            "date" : row[1],
            "category" : row[2],
            "amount" : row[3],
            "memo" : row[4]
        }
        for row in rows
    ]
                