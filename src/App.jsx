import { useEffect, useState } from "react";
import Header from "./components/Header";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import PostForm from "./components/PostForm";
import Toolbar from "./components/ToolBar";
import AuthForm from "./components/AuthForm";
import { totalReactions } from "./data/reactions";
import { getSessionUser, logout } from "./utils/auth";
import { getPosts, sendPost } from "./services/postService";
import { initialPosts } from "./data/posts";

const USER_POSTS_KEY = "letters-social-user-posts";
const INTERACTIONS_KEY = "letters-social-interactions";
const LEGACY_KEY = "letters-social-posts"; // dữ liệu bản 3.0
const LEGACY_SAMPLE_IDS = [1, 2, 3, 4, 5];

// Bài mẫu từ posts.js: đổi id thành "sample-1"... để không trùng id 1-10 của API
const samplePosts = initialPosts.map(p => ({
  id: `sample-${p.id}`,
  author: p.author,
  topic: "Học tập",
  content: p.content,
  time: p.time,
  likes: p.likes,
  isSample: true
}));

function readJSON(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}

// Đưa dữ liệu cũ (likes/liked/myReaction) về dạng: reactions + userReactions theo người dùng
function normalize({ likes = 0, liked, myReaction, ...post }) {
  return {
    ...post,
    topic: post.topic ?? "Khác",
    comments: post.comments ?? [],
    reactions: post.reactions ?? { like: likes },
    userReactions: post.userReactions ?? {}
  };
}

// Bài do người dùng đăng: lưu ở máy vì API giả lập không lưu POST
function loadUserPosts() {
  const saved = readJSON(USER_POSTS_KEY);
  if (Array.isArray(saved)) return saved.map(normalize);
  const legacy = readJSON(LEGACY_KEY);
  return Array.isArray(legacy)
    ? legacy.filter(p => !LEGACY_SAMPLE_IDS.includes(p.id)).map(normalize)
    : [];
}

function App() {
  const [user, setUser] = useState(getSessionUser);
  const [apiPosts, setApiPosts] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [userPosts, setUserPosts] = useState(loadUserPosts);
  const [interactions, setInteractions] = useState(() => readJSON(INTERACTIONS_KEY) ?? {});
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [topic, setTopic] = useState("all");
  const [mineOnly, setMineOnly] = useState(false);
  console.log("Render App");

  // GET: tải bài viết từ API khi Component xuất hiện (và khi bấm "Thử lại")
  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    getPosts(controller.signal)
      .then(data => { setApiPosts(data); setStatus("success"); })
      .catch(err => {
        if (err.name === "AbortError") return;
        setError(err.message);
        setStatus("error");
      });
    return () => controller.abort();
  }, [reloadKey]);

  // Gộp bài mẫu + bài từ API (kèm cảm xúc/bình luận đã lưu) + bài do người dùng đăng
  const withInteractions = p => ({
    ...p,
    reactions: p.likes ? { like: p.likes } : {},
    userReactions: interactions[p.id]?.userReactions ?? {},
    comments: interactions[p.id]?.comments ?? []
  });

  const posts = [
    ...samplePosts.map(withInteractions),
    ...apiPosts.map(withInteractions),
    ...userPosts
  ];

  // Cập nhật cảm xúc/bình luận: bài API lưu ở "interactions", bài của người dùng lưu trong chính bài
  function update(id, fn) {
    if (userPosts.some(p => p.id === id)) {
      setUserPosts(prev => prev.map(p => p.id === id ? fn(p) : p));
    } else {
      setInteractions(prev => {
        const next = fn({ reactions: {}, userReactions: prev[id]?.userReactions ?? {}, comments: prev[id]?.comments ?? [] });
        return { ...prev, [id]: { userReactions: next.userReactions, comments: next.comments } };
      });
    }
  }

  function handleLogout() {
    logout();
    setUser(null);
    setShowForm(false);
    setMineOnly(false);
  }

  // POST: chờ API phản hồi thành công mới cập nhật danh sách
  async function handleAdd({ content, topic }) {
    await sendPost({ author: user.displayName, content, topic });
    const now = new Date();
    const time = now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    // Không dùng id API trả về: JSONPlaceholder luôn trả id = 101
    setUserPosts(prev => [...prev, {
      id: now.getTime(), author: user.displayName, authorId: user.username,
      topic, content, time, reactions: {}, userReactions: {}, comments: []
    }]);
    setQuery("");
    setTopic("all");
    setMineOnly(false);
    setShowForm(false);
    setShowFeed(true);
  }

  function handleReact(id, type) {
    update(id, post => {
      const userReactions = { ...post.userReactions };
      if (userReactions[user.username] === type) delete userReactions[user.username];
      else userReactions[user.username] = type;
      return { ...post, userReactions };
    });
  }

  function handleAddComment(id, text) {
    const comment = { id: Date.now(), author: user.displayName, authorId: user.username, text };
    update(id, post => ({ ...post, comments: [...post.comments, comment] }));
  }

  function handleDeleteComment(id, commentId) {
    update(id, post => ({ ...post, comments: post.comments.filter(c => c.id !== commentId) }));
  }

  function handleEdit(id, content) {
    setUserPosts(prev => prev.map(p => p.id === id ? { ...p, content, edited: true } : p));
  }

  function handleDelete(id) {
    setUserPosts(prev => prev.filter(p => p.id !== id));
  }

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  useEffect(() => {
    try {
      localStorage.setItem(USER_POSTS_KEY, JSON.stringify(userPosts));
      localStorage.setItem(INTERACTIONS_KEY, JSON.stringify(interactions));
    } catch (e) {
      console.warn("Không lưu được:", e);
    }
  }, [userPosts, interactions]);

  if (!user) {
    return (
      <>
        <Header />
        <main className="page"><AuthForm onAuth={setUser} /></main>
        <Footer />
      </>
    );
  }

  // Bài của tôi: đúng authorId; bài cũ chưa có authorId (bản 3.0) coi là của người dùng
  const isMine = p => !p.fromApi && !p.isSample && (p.authorId ? p.authorId === user.username : true);
  const q = query.trim().toLocaleLowerCase("vi");
  const visiblePosts = posts
    .filter(p => `${p.author} ${p.topic} ${p.content}`.toLocaleLowerCase("vi").includes(q))
    .filter(p => topic === "all" || (topic === "api" ? p.fromApi : p.topic === topic))
    .filter(p => !mineOnly || isMine(p))
    .map(p => ({ ...p, isMine: isMine(p) }));
  if (sort === "newest") visiblePosts.reverse();
  if (sort === "likes") visiblePosts.sort((a, b) => totalReactions(b) - totalReactions(a));

  return (
    <>
      <Header user={user} onLogout={handleLogout} />
      <main className="page">
        {showForm ? (
          <PostForm user={user} onAdd={handleAdd} onCancel={() => setShowForm(false)} />
        ) : (
          <div className="btn-group top-actions">
            <button onClick={() => setShowForm(true)}>+ Đăng bài</button>
          </div>
        )}
        <button onClick={() => setShowFeed(prev => !prev)}>
          {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
        </button>
        {showFeed && (
          <>
            <Toolbar query={query} onQueryChange={setQuery} sort={sort} onSortChange={setSort}
              topic={topic} onTopicChange={setTopic} mineOnly={mineOnly} onMineChange={setMineOnly} />
            {status === "loading" && (
              <div className="status" role="status"><span className="spinner" aria-hidden="true" /> Đang tải bài viết...</div>
            )}
            {status === "error" && (
              <div className="status error-box" role="alert">
                <span>⚠️ {error}</span>
                <button onClick={() => setReloadKey(k => k + 1)}>Thử lại</button>
              </div>
            )}
            <NewsFeed posts={visiblePosts} user={user} onReact={handleReact} onEdit={handleEdit} onDelete={handleDelete}
              onAddComment={handleAddComment} onDeleteComment={handleDeleteComment} />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
export default App;