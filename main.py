from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# 允许跨域访问（便于本地测试）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# GET接口：返回JSON字符串
@app.get("/api/message")
async def get_message():
    return {"text": "Hello World! 这段文字由后端提供"}

# POST接口：触发后端打印helloworld
@app.post("/api/print")
async def print_hello():
    print("Hello World!")  # 后端控制台输出
    return {"status": "ok"}

# 挂载静态文件目录（HTML/CSS/JS），访问根路径即显示页面
app.mount("/", StaticFiles(directory="static", html=True), name="static")