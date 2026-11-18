
from app.database import get_connection

from fastapi import FastAPI
from pydantic import BaseModel


# リクエストデータの形式
class Transaction(BaseModel):
    date: str
    category_id: int
    amount: int
    memo: str | None = None


class TransactionUpdate(BaseModel):
    date: str
    category_id: int
    amount: int
    memo: str | None = None


# FastAPIアプリの作成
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


# トップページ
@app.get("/")
def read_root():
    return {"message": "家計簿アプリのAPIが起動しました！"}


# 仮データの取得
@app.get("/transactions")
def get_transactions():
    return transactions


# 支出データの登録（CREATE）
@app.post("/transactions")
def create_transaction(transaction: Transaction):
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                INSERT INTO transactions (
                    transaction_date,
                    category_id,
                    amount_yen,
                    memo
                )
                VALUES (%s, %s, %s, %s)
                RETURNING id;
                """,
                (
                    transaction.date,
                    transaction.category_id,
                    transaction.amount,
                    transaction.memo
                )
            )

            new_id = cursor.fetchone()[0]

            cursor.execute(
                """
                SELECT name
                FROM categories
                WHERE id = %s;
                """,
                (transaction.category_id,)
            )

            category_name = cursor.fetchone()[0]

    return {
        "id": new_id,
        "date": transaction.date,
        "category": category_name,
        "amount": transaction.amount,
        "memo": transaction.memo
    }


# DB接続確認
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


# DBから支出データを取得（READ）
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

    return [
        {
            "id": row[0],
            "date": row[1],
            "category": row[2],
            "amount": row[3],
            "memo": row[4]
        }
        for row in rows
    ]


# 支出データの更新（UPDATE）
@app.put("/transactions/{transaction_id}")
def update_transaction(
    transaction_id: int,
    transaction: TransactionUpdate
):
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                UPDATE transactions
                SET
                    transaction_date = %s,
                    category_id = %s,
                    amount_yen = %s,
                    memo = %s,
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = %s;
                """,
                (
                    transaction.date,
                    transaction.category_id,
                    transaction.amount,
                    transaction.memo,
                    transaction_id
                )
            )

    return {"message": "更新しました"}


# 支出データの削除（DELETE）
@app.delete("/transactions/{transaction_id}")
def delete_transaction(transaction_id: int):
    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                DELETE FROM transactions
                WHERE id = %s;
                """,
                (transaction_id,)
            )

    return {"message": "削除しました"}
