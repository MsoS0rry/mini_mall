"""删除账目页面"""

import streamlit as st
from database import get_transaction_by_id, delete_transaction


def show():
    st.header("🗑️ 删除账目")

    tid = st.number_input("输入要删除的记录 ID", min_value=1, step=1)

    if tid:
        record = get_transaction_by_id(tid)
        if record is None:
            st.warning(f"未找到 ID 为 {tid} 的记录")
        else:
            st.write("要删除的记录：")
            st.json(record)

            if st.button("确认删除", type="primary"):
                success = delete_transaction(tid)
                if success:
                    st.success(f"已删除 ID 为 {tid} 的记录")
                else:
                    st.error("删除失败，请重试")
