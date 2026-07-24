"""个人记账工具 —— Streamlit 入口"""

import streamlit as st
from database import init_db
from views import add, list, delete, stats

# 页面配置
st.set_page_config(page_title="记账工具", page_icon="💰", layout="wide")

# 初始化数据库
init_db()

# 标题
st.title("💰 个人记账工具")

# 侧边栏导航
st.sidebar.title("导航")
page = st.sidebar.radio("选择页面", ["添加账目", "查看列表", "分类统计", "删除账目"])

# 路由
if page == "添加账目":
    add.show()
elif page == "查看列表":
    list.show()
elif page == "分类统计":
    stats.show()
elif page == "删除账目":
    delete.show()
