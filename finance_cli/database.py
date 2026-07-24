"""数据库操作层 —— 纯函数，不依赖 Streamlit"""

import sqlite3
import pandas as pd

DB_PATH = "data.db"


def get_conn():
    """获取数据库连接"""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """初始化数据库，创建表"""
    conn = get_conn()
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            amount REAL NOT NULL,
            category TEXT NOT NULL,
            date TEXT NOT NULL,
            note TEXT DEFAULT ''
        )
        """
    )
    conn.commit()
    conn.close()


def add_transaction(amount: float, category: str, date: str, note: str) -> int:
    """添加一条账目，返回新记录的 ID"""
    conn = get_conn()
    cursor = conn.execute(
        "INSERT INTO transactions (amount, category, date, note) VALUES (?, ?, ?, ?)",
        (amount, category, date, note),
    )
    conn.commit()
    tid = cursor.lastrowid
    conn.close()
    return tid


def get_transactions(month: str = None, categories: list = None) -> pd.DataFrame:
    """
    查询账目列表。
    month: 格式 'YYYY-MM'，如 '2026-07'；为 None 则不过滤
    categories: 分类列表；为 None 或空则不过滤
    """
    conn = get_conn()
    query = "SELECT * FROM transactions WHERE 1=1"
    params = []

    if month:
        query += " AND strftime('%Y-%m', date) = ?"
        params.append(month)

    if categories:
        placeholders = ",".join("?" * len(categories))
        query += f" AND category IN ({placeholders})"
        params.extend(categories)

    query += " ORDER BY date DESC, id DESC"
    df = pd.read_sql_query(query, conn, params=params)
    conn.close()
    return df


def get_transaction_by_id(tid: int) -> dict | None:
    """按 ID 查询单条记录"""
    conn = get_conn()
    row = conn.execute("SELECT * FROM transactions WHERE id = ?", (tid,)).fetchone()
    conn.close()
    return dict(row) if row else None


def delete_transaction(tid: int) -> bool:
    """按 ID 删除，返回是否成功"""
    conn = get_conn()
    cursor = conn.execute("DELETE FROM transactions WHERE id = ?", (tid,))
    conn.commit()
    deleted = cursor.rowcount > 0
    conn.close()
    return deleted


def get_available_months() -> list:
    """返回数据库中已有的月份列表，格式 'YYYY-MM'"""
    conn = get_conn()
    rows = conn.execute(
        "SELECT DISTINCT strftime('%Y-%m', date) AS month FROM transactions ORDER BY month DESC"
    ).fetchall()
    conn.close()
    return [r["month"] for r in rows]


def get_stats(month: str = None) -> pd.DataFrame:
    """
    按分类汇总金额。
    month: 格式 'YYYY-MM'；为 None 则统计全部
    """
    conn = get_conn()
    if month:
        query = """
            SELECT category, SUM(amount) AS total, COUNT(*) AS count
            FROM transactions
            WHERE strftime('%Y-%m', date) = ?
            GROUP BY category
            ORDER BY total DESC
        """
        df = pd.read_sql_query(query, conn, params=[month])
    else:
        query = """
            SELECT category, SUM(amount) AS total, COUNT(*) AS count
            FROM transactions
            GROUP BY category
            ORDER BY total DESC
        """
        df = pd.read_sql_query(query, conn)
    conn.close()
    return df
