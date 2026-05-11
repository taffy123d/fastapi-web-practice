# 前后端交互教学文档：FastAPI + JavaScript

> 本教程通过一个极简示例，讲解后端（`main.py`）和前端的 `script.js` 之间如何通过 HTTP 请求进行通信。适合完全没有前后端分离经验的初学者。

#### 请先安装 fastapi与uvicorn
```bash
pip install fastapi uvicorn
```
#### 启动后端
```bash
uvicorn main:app --reload
```
后打开浏览器 (http://127.0.0.1:8080/) 访问

## 一、整体流程图

下面的图展示了用户点击按钮 → 前端发送请求 → 后端处理 → 前端更新的完整过程：

```mermaid
sequenceDiagram
    participant User as 用户
    participant Browser as 浏览器(HTML/CSS/JS)
    participant Backend as FastAPI后端(main.py)
    participant Console as 后端控制台

    User->>Browser: 点击“GET请求”按钮
    Browser->>Backend: fetch("/api/message")
    Backend-->>Browser: 返回 JSON {"text":"Hello..."}
    Browser->>Browser: 解析JSON，加粗显示文字
    Browser-->>User: 页面显示加粗文字

    User->>Browser: 点击“POST请求”按钮
    Browser->>Backend: fetch("/api/print", {method:"POST"})
    Backend->>Console: print("helloworld")
    Backend-->>Browser: 返回 {"status":"ok"}
    Browser-->>User: 无页面变化(静默)
```

## 二、后端（main.py）详解

### 2.1 完整代码

```python
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# 允许跨域（方便本地测试）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# GET 接口
@app.get("/api/message")
async def get_message():
    return {"text": "Hello from backend! 这段文字由后端提供"}

# POST 接口
@app.post("/api/print")
async def print_hello():
    print("helloworld")   # 后端控制台输出
    return {"status": "ok"}

# 挂载静态文件（HTML/CSS/JS）
app.mount("/", StaticFiles(directory="static", html=True), name="static")
```

### 2.2 关键概念讲解

#### ① 什么是“接口”？
接口是一个 **URL 地址**（如 `/api/message`），前端访问这个地址就能获得数据或触发某个动作。  
- `@app.get("/api/message")` 表示：当浏览器访问 `http://127.0.0.1:8000/api/message` 时，执行下面的 `get_message` 函数。
- `@app.post("/api/print")` 表示：当浏览器向同一地址发送 **POST 请求** 时，执行 `print_hello` 函数。

#### ② 请求方法（GET / POST）
- **GET**：用于“获取”数据，就像去图书馆查资料，不改变后端状态。  
- **POST**：用于“发送”数据，用于执行某个动作（如打印、保存数据）。这里虽然没有接收数据，但依然用 POST 表示“执行动作”。

#### ③ 返回值
后端函数返回一个字典（dict），FastAPI 会自动把它转换成 **JSON 字符串**。例如：
```python
return {"text": "Hello..."}   # 前端收到的是 '{"text":"Hello..."}'
```

#### ④ CORS（跨域资源共享）
添加 `CORSMiddleware` 并设置 `allow_origins=["*"]` 表示 **允许任何域名访问这个后端**。  
**为什么需要？** 如果你直接用浏览器打开 `index.html` 文件（地址栏为 `file://...`），或者前端和后端端口不同，浏览器会阻止请求。这里为了简单，允许所有来源。在生产环境中应该限制具体域名。

#### ⑤ 静态文件挂载
```python
app.mount("/", StaticFiles(directory="static", html=True), name="static")
```
这行代码将所有静态资源（HTML、CSS、JS）放在 `static` 文件夹下，并通过根路径 `/` 提供访问。  
当你访问 `http://127.0.0.1:8000` 时，FastAPI 会自动查找 `static/index.html` 并返回。

### 2.3 启动后端
```bash
uvicorn main:app --reload
```
- `main:app`：`main.py` 文件中的 `app` 对象。
- `--reload`：代码修改后自动重启，方便开发。

启动后，打开浏览器输入 `http://127.0.0.1:8000` 就能看到前端页面。

## 三、前端（script.js）详解

### 3.1 完整代码

```javascript
// 独立函数：处理 GET 按钮点击事件
async function onGetButtonClick() {
    const boldTextDiv = document.getElementById("boldText");
    try {
        const response = await fetch("/api/message");
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        boldTextDiv.innerHTML = `<strong>${data.text}</strong>`;
    } catch (error) {
        console.error("GET请求失败:", error);
        boldTextDiv.innerHTML = `<strong style="color:red;">请求失败，请确保后端服务已启动</strong>`;
    }
}

// 独立函数：处理 POST 按钮点击事件
async function onPostButtonClick() {
    try {
        const response = await fetch("/api/print", { method: "POST" });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
    } catch (error) {
        console.error("POST请求失败:", error);
    }
}

// 绑定事件监听
function bindEventListeners() {
    const getBtn = document.getElementById("getBtn");
    const postBtn = document.getElementById("postBtn");
    if (getBtn) getBtn.addEventListener("click", onGetButtonClick);
    if (postBtn) postBtn.addEventListener("click", onPostButtonClick);
}

// 页面加载完成后执行绑定
document.addEventListener("DOMContentLoaded", bindEventListeners);
```

### 3.2 关键概念讲解

#### ① `fetch` 函数
`fetch` 是浏览器内置的发送 HTTP 请求的函数。  
- `fetch("/api/message")` → 因为没有写 `method`，默认为 **GET**。  
- `fetch("/api/print", { method: "POST" })` → 明确使用 POST 方法。

**路径为什么是 `/api/message` 而不是完整 URL？**  
因为当前页面就是通过 `http://127.0.0.1:8000` 加载的，浏览器会自动将相对路径补全为 `http://127.0.0.1:8000/api/message`，所以不需要手动写端口。

#### ② 异步处理（`async/await`）
- `async function` 表示函数内部有异步操作（如网络请求）。
- `await fetch(...)` 会暂停代码执行，直到请求返回结果。
- 这样写可以让代码看起来像同步执行，层次清晰。

#### ③ 处理响应
- `response.ok` 判断 HTTP 状态码是否为 200-299。
- `response.json()` 将返回的 JSON 字符串解析成 JavaScript 对象（如 `{text: "..."}`）。
- 使用 `data.text` 获取后端的文字。

#### ④ 修改 DOM（显示加粗文字）
```javascript
boldTextDiv.innerHTML = `<strong>${data.text}</strong>`;
```
- `innerHTML` 可以插入 HTML 标签。`<strong>` 使文字加粗，这正是题目要求的“加粗的字”。

#### ⑤ 错误处理（`try...catch`）
如果网络断开、后端未启动或返回错误，`fetch` 或 `response.json()` 会抛出异常，进入 `catch` 块。我们显示红色的错误提示，并输出错误到浏览器控制台（F12 可查看）。

#### ⑥ 事件绑定
- `document.addEventListener("DOMContentLoaded", ...)` 确保页面上的 HTML 元素加载完毕后再绑定点击事件，否则 `getElementById` 可能找不到按钮。
- `bindEventListeners` 函数获取按钮并绑定 `click` 事件，触发对应的 `onGetButtonClick` 或 `onPostButtonClick`。

## 四、交互过程逐步分解

### 场景 1：用户点击“GET请求”按钮

1. **浏览器**：执行 `onGetButtonClick` 函数。
2. **JS 调用**：`fetch("/api/message")` → 浏览器构造 HTTP 请求：
```
GET http://127.0.0.1:8000/api/message HTTP/1.1
```
3. **后端接收到请求**：FastAPI 匹配到 `@app.get("/api/message")`，执行 `get_message` 函数，返回：
```
HTTP/1.1 200 OK
Content-Type: application/json

{"text":"Hello from backend! 这段文字由后端提供"}
```
4. **前端接收响应**：`response.json()` 解析后得到 `data = { text: "Hello..." }`。
5. **更新页面**：`boldTextDiv.innerHTML = "<strong>..."</strong>`，页面上出现加粗文字。

### 场景 2：用户点击“POST请求”按钮

1. **JS 调用**：`fetch("/api/print", {method:"POST"})` → 发送：
```
POST http://127.0.0.1:8000/api/print HTTP/1.1
```
2. **后端执行**：匹配 `@app.post("/api/print")`，执行 `print_hello` 函数：
   - 在 **后端控制台** 打印 `helloworld`（你运行 `uvicorn` 的那个终端窗口能看到）
   - 返回 `{"status":"ok"}`
3. **前端**：`response.ok` 为 true，不进入错误处理，但代码没有对返回数据做任何操作 → 页面没有任何变化（但请求已经成功）。

## 五、常见问题与调试技巧

| 问题现象 | 可能原因 | 解决办法 |
|---------|----------|----------|
| 点击 GET 按钮，页面显示红色错误 | 后端未启动或端口被占用 | 确认终端执行了 `uvicorn main:app --reload`；检查地址是否为 `http://127.0.0.1:8000` |
| 控制台报 CORS 错误 | 后端没有配置 CORS 或配置不正确 | 检查 `main.py` 中是否添加了 `CORSMiddleware` 且 `allow_origins=["*"]` |
| 点击 POST 按钮，后端没有打印 | 请求没有到达后端或函数未匹配 | 查看后端终端是否有访问日志；确认 JS 中的路径 `/api/print` 是否正确 |
| 文字没有加粗 | `boldTextDiv` 元素找不到 | 检查 `index.html` 中是否有 `id="boldText"` 的容器；确保 DOMContentLoaded 已执行 |

## 六、扩展思考（为什么这样设计？）

- **前后端分离**：后端只负责数据和业务逻辑（提供接口），前端负责界面和用户交互。可以独立开发、部署。
- **HTTP 协议**：前后端通信的标准语言。GET 获取资源，POST 提交/执行动作。
- **API 设计**：接口路径以 `/api/` 开头是一种常见风格，便于区分静态页面和接口。

## 七、练习建议

1. **修改后端返回内容**：把 `get_message` 中的文字改成你喜欢的句子，刷新页面点击 GET 按钮看变化。
2. **添加一个“POST 并显示返回”的按钮**：在 POST 请求成功后，把后端返回的 `{"status":"ok"}` 显示在页面上（例如显示“后端已收到请求”）。
3. **故意制造错误**：关闭后端，再点击 GET 按钮，观察红色错误提示和浏览器控制台的日志。

## 八、总结

- 后端使用 `@app.get` 和 `@app.post` 创建接口，返回字典（自动转 JSON）。
- 前端使用 `fetch` 发送请求，`await response.json()` 解析数据。
- 通过 DOM 操作（`innerHTML`）将数据显示到页面。
- 整个交互基于 **HTTP 请求-响应模型**，后端不关心前端如何展示，前端不关心后端如何存储数据，二者通过接口约定（路径、方法、数据格式）进行协作。