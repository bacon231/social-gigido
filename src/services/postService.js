const API_URL = "https://jsonplaceholder.typicode.com/posts";

// Gọi fetch, đổi lỗi mạng thành thông báo tiếng Việt dễ hiểu (giữ nguyên AbortError)
async function request(url, options) {
    let response;
    try {
        response = await fetch(url, options);
    } catch (err) {
        if (err.name === "AbortError") throw err;
        throw new Error("Không thể kết nối đến máy chủ. Hãy kiểm tra mạng rồi thử lại.");
    }
    if (!response.ok) throw new Error(`Máy chủ trả về lỗi ${response.status}.`);
    return response.json();
}

// Ánh xạ JSONPlaceholder -> cấu trúc bài viết của Letters Social Mini
// userId -> author, title -> topic, body -> content, id -> id
function mapPost(item) {
    return {
        id: item.id,
        author: `Người dùng ${item.userId}`,
        topic: item.title.charAt(0).toUpperCase() + item.title.slice(1),
        content: item.body,
        time: "Từ API",
        fromApi: true
    };
}

export async function getPosts(signal) {
    const data = await request(`${API_URL}?_limit=10`, { signal });
    return data.map(mapPost);
}

export async function sendPost(newPost, signal) {
    return request(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPost),
        signal
    });
}