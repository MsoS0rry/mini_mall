# finance_cli — 个人记账工具

使用 Python + Streamlit + SQLite3 构建的 Web 记账应用。

## 技术栈

- Python 3.10+
- Streamlit（Web UI）
- SQLite3（数据库）
- Pandas（数据处理）
- Plotly（图表）

## 项目结构

```
finance_cli/
├── app.py              # 入口：数据库初始化 + 侧边栏导航 + 页面路由
├── database.py         # 数据层：建表、增删查、统计（纯函数，不依赖 Streamlit）
├── categories.py       # 常量：6 个预设分类
├── views/
│   ├── __init__.py
│   ├── add.py          # 添加账目表单
│   ├── list.py         # 查看列表（月份 + 分类筛选）
│   ├── delete.py       # 按 ID 删除账目
│   └── stats.py        # 分类统计（柱状图 + 明细表）
├── requirements.txt
└── data.db             # SQLite 数据库（自动生成，已加入 .gitignore）
```

## 快速开始

```bash
pip install -r requirements.txt
streamlit run app.py
```

浏览器打开 http://localhost:8501

## 数据库

单表 `transactions`：

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | 自增主键 |
| amount | REAL | 金额 |
| category | TEXT | 分类 |
| date | TEXT | 日期，格式 YYYY-MM-DD |
| note | TEXT | 备注 |

预设分类：餐饮、交通、购物、娱乐、居住、其他

## 数据流

```
views/*.py (UI)  →  database.py (SQL)  →  data.db
     ↑                    ↓
     └──── DataFrame ─────┘
```

- `database.py` 全部是纯函数，只接收参数返回数据，不触碰 Streamlit
- `views/*.py` 调用 database 函数获取数据，用 Streamlit 渲染 UI
- `app.py` 负责初始化 + 路由调度

## 开发约定

- 页面模块只暴露 `show()` 函数，由 `app.py` 调用
- 数据库操作统一通过 `database.py`，不直接在页面中写 SQL
- 分类常量从 `categories.py` 导入，不硬编码
