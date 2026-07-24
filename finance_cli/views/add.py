"""添加账目页面"""

import streamlit as st
from categories import CATEGORIES
from database import add_transaction


def show():
    st.header("➕ 添加账目")

    with st.form("add_form", clear_on_submit=True):
        col1, col2 = st.columns(2)
        with col1:
            amount = st.number_input("金额", min_value=0.01, step=0.01, format="%.2f")
        with col2:
            category = st.selectbox("分类", CATEGORIES)

        date = st.date_input("日期")
        note = st.text_input("备注", placeholder="选填")

        submitted = st.form_submit_button("添加", type="primary")

        if submitted:
            if amount <= 0:
                st.error("金额必须大于 0")
            else:
                tid = add_transaction(
                    amount=amount,
                    category=category,
                    date=date.strftime("%Y-%m-%d"),
                    note=note.strip(),
                )
                st.success(f"已添加记录（ID: {tid}）")
