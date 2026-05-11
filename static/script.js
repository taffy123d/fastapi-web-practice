//GET 按钮点击事件
async function onGetButtonClick() {
    const boldTextDiv = document.getElementById("boldText");
//============================================================================================================ 
    try {
        const response = await fetch("/api/message");
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        boldTextDiv.innerHTML = `<strong>${data.text}</strong>`;
        //boldTextDiv.innerHTML 是 JavaScript 中用于获取或设置某个 HTML 元素内部内容的属性。

//============================================================================================================ 
    } catch (error) {
        console.error("GET请求失败:", error);
        boldTextDiv.innerHTML = `<strong style="color:red;">请求失败，请确保后端服务已启动</strong>`;
    }
}

// POST 按钮点击事件
async function onPostButtonClick() {
//============================================================================================================ 

    try {
        const response = await fetch("/api/print", { method: "POST" });
        //正常情况下，这里后端就接收到了POST请求

//============================================================================================================ 
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        // 请求成功，后端控制台会输出 "helloworld"
    } catch (error) {
        console.error("POST请求失败:", error);
        // 静默失败，只记录错误到控制台
    }
}

// 将事件监听器绑定至函数（在页面加载完成后调用）
function bindEventListeners() {
    const getBtn = document.getElementById("getBtn");
    const postBtn = document.getElementById("postBtn");
    
    if (getBtn) getBtn.addEventListener("click", onGetButtonClick);
    if (postBtn) postBtn.addEventListener("click", onPostButtonClick);
}

// 页面加载完成后执行
document.addEventListener("DOMContentLoaded", bindEventListeners);