import { useEffect, useState } from "react";
import Header from "./components/Header";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import PostForm from "./components/PostForm";
import Toolbar from "./components/ToolBar";
import AuthForm from "./components/AuthForm";
import { initialPosts } from "./data/posts";
import { totalReactions } from "./data/reactions";
import { getSessionUser, logout } from "./utils/auth";

const STORAGE_KEY = "letters-social-posts";
const isSample = id => initialPosts.some(p => p.id === id);

// Đưa dữ liệu cũ (likes/liked/myReaction) về dạng: reactions (có sẵn) + userReactions (theo người dùng)
function normalize({ likes = 0, liked, myReaction, ...post }) {
  return {
    ...post,
    comments: post.comments ?? [],
    reactions: post.reactions ?? { like: likes },
    userReactions: post.userReactions ?? {}
  };
}

function loadPosts() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(saved)) return initialPosts.map(normalize);
    // Bài mẫu luôn giữ nội dung gốc, chỉ lấy lại cảm xúc và bình luận đã lưu
    const samples = initialPosts.map(sample => {
      const old = saved.find(p => p.id === sample.id);
      if (!old) return normalize(sample);
      const { reactions, userReactions, comments } = normalize(old);
      return { ...normalize(sample), reactions, userReactions, comments };
    });
    return [...samples, ...saved.filter(p => !isSample(p.id)).map(normalize)];
  } catch {
    return initialPosts.map(normalize);
  }
}

function App() {
  const [user, setUser] = useState(getSessionUser);
  const [posts, setPosts] = useState(loadPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [mineOnly, setMineOnly] = useState(false);
  console.log("Render App");

  const update = (id, fn) => setPosts(prev => prev.map(p => p.id === id ? fn(p) : p));

  function handleLogout() {
    logout();
    setUser(null);
    setShowForm(false);
    setMineOnly(false);
  }

  function handleAdd(content) {
    const now = new Date();
    const time = now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    setPosts(prev => [...prev, {
      id: now.getTime(), author: user.displayName, authorId: user.username,
      content, time, reactions: {}, userReactions: {}, comments: []
    }]);
    setQuery("");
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
    if (isSample(id)) return;
    update(id, post => ({ ...post, content, edited: true }));
  }

  function handleDelete(id) {
    if (isSample(id)) return;
    setPosts(prev => prev.filter(post => post.id !== id));
  }

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    } catch (e) {
      console.warn("Không lưu được:", e);
    }
  }, [posts]);

  if (!user) {
    return (
      <>
        <Header />
        <main className="page"><AuthForm onAuth={setUser} /></main>
        <Footer />
      </>
    );
  }

  // Bài của tôi: đúng authorId; bài cũ chưa có authorId thì coi là của người dùng nếu không phải bài mẫu
  const isMine = p => p.authorId ? p.authorId === user.username : !isSample(p.id);
  const q = query.trim().toLocaleLowerCase("vi");
  const visiblePosts = posts
    .filter(p => `${p.author} ${p.content}`.toLocaleLowerCase("vi").includes(q))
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
            <Toolbar query={query} onQueryChange={setQuery} sort={sort} onSortChange={setSort} mineOnly={mineOnly} onMineChange={setMineOnly} />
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