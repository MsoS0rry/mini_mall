"""查看账目列表页面"""

import streamlit as st
from categories import CATEGORIES
from database import get_transactions, get_available_months


def show():
    st.header("📋 账目列表")

    # 加载月份列表
    months = get_available_months()

    if not months:
        st.info("暂无账目记录，请先添加。")
        return

    # 筛选条件
    col1, col2 = st.columns(2)
    with col1:
        selected_month = st.selectbox("月份筛选", ["全部"] + months)
    with col2:
        selected_categories = st.multiselect(
            "分类筛选",
            CATEGORIES,
            default=CATEGORIES,
        )

    # 查询数据
    month_param = None if selected_month == "全部" else selected_month
    cat_param = selected_categories if selected_categories else None

    df = get_transactions(month=month_param, categories=cat_param)

    if df.empty:
        st.info("没有符合条件的记录。")
    else:
        st.metric("共", f"{len(df)} 条记录")
        st.dataframe(
            df,
            column_config={
                "id": "ID",
                "amount": "金额",
                "category": "分类",
                "date": "日期",
                "note": "备注",
            },
            use_container_width=True,
            hide_index=True,
        )
