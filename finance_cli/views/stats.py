"""分类统计页面"""

import streamlit as st
import plotly.express as px
from categories import CATEGORIES
from database import get_stats, get_available_months


def show():
    st.header("📊 分类统计")

    months = get_available_months()

    if not months:
        st.info("暂无账目记录，请先添加。")
        return

    selected_month = st.selectbox("统计月份", ["全部"] + months, key="stats_month")

    month_param = None if selected_month == "全部" else selected_month
    df = get_stats(month=month_param)

    if df.empty:
        st.info("没有数据可供统计。")
        return

    # 柱状图
    fig = px.bar(
        df,
        x="category",
        y="total",
        color="category",
        title=f"分类支出统计（{selected_month}）",
        labels={"category": "分类", "total": "总金额"},
        text_auto=".2f",
        category_orders={"category": CATEGORIES},
    )
    fig.update_layout(showlegend=False)
    st.plotly_chart(fig, use_container_width=True)

    # 统计表
    st.subheader("明细")
    st.dataframe(
        df,
        column_config={
            "category": "分类",
            "total": st.column_config.NumberColumn("总金额", format="%.2f"),
            "count": "笔数",
        },
        use_container_width=True,
        hide_index=True,
    )
