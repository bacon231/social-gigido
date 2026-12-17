import { useEffect, useState } from "react";
import Header from "./components/Header";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import PostForm from "./components/PostForm";
import Toolbar from "./components/ToolBar";
import { initialPosts } from "./data/posts";

const STORAGE_KEY = "letters-social-posts";

const isSample = id => initialPosts.some(p => p.id === id);

// Chuyển dữ liệu cũ (likes, liked) sang dạng nhiều cảm xúc
function normalize({ likes = 0, liked = false, ...post }) {
  return {
    ...post,
    comments: post.comments ?? [],
    reactions: post.reactions ?? { like: likes },
    myReaction: post.reactions ? post.myReaction ?? null : (liked ? "like" : null)
  };
}

const total = post => Object.values(post.reactions).reduce((sum, n) => sum + n, 0);

function loadPosts() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(saved)) return initialPosts.map(normalize);
    // Bài mẫu luôn giữ nội dung gốc, chỉ lấy lại lượt thích đã lưu
    const samples = initialPosts.map(sample => {
      const old = saved.find(p => p.id === sample.id);
      if (!old) return normalize(sample);
      const { reactions, myReaction, comments } = normalize(old);
      return { ...normalize(sample), reactions, myReaction, comments };
    });
    return [...samples, ...saved.filter(p => !isSample(p.id)).map(normalize)];
  } catch {
    return initialPosts.map(normalize);
  }
}

function App() {
  const [posts, setPosts] = useState(loadPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  console.log("Render App");

  function handleAdd(author, content) {
    const now = new Date();
    const time = now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    const id = now.getTime();
    setPosts(prev => [...prev, { id, author, content, time, reactions: {}, myReaction: null, comments: [] }]);
    setQuery("");
    setShowForm(false);
    setShowFeed(true);
  }

  function handleReact(id, type) {
    setPosts(prev => prev.map(post => {
      if (post.id !== id) return post;
      const reactions = { ...post.reactions };
      const old = post.myReaction;
      if (old) reactions[old] = Math.max(0, (reactions[old] || 0) - 1);
      if (old !== type) reactions[type] = (reactions[type] || 0) + 1;
      return { ...post, reactions, myReaction: old === type ? null : type };
    }));
  }

  function handleAddComment(id, author, text) {
    const comment = { id: Date.now(), author, text };
    setPosts(prev => prev.map(post =>
      post.id === id ? { ...post, comments: [...post.comments, comment] } : post
    ));
  }

  function handleDeleteComment(id, commentId) {
    setPosts(prev => prev.map(post =>
      post.id === id ? { ...post, comments: post.comments.filter(c => c.id !== commentId) } : post
    ));
  }

  function handleEdit(id, content) {
    if (isSample(id)) return;
    setPosts(prev => prev.map(post => post.id === id ? { ...post, content } : post));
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

  // Dữ liệu dẫn xuất: tính từ State, không cần thêm State hay Effect
  const q = query.trim().toLocaleLowerCase("vi");
  const visiblePosts = posts.filter(p =>
    `${p.author} ${p.content}`.toLocaleLowerCase("vi").includes(q)
  );
  if (sort === "newest") visiblePosts.reverse();
  if (sort === "likes") visiblePosts.sort((a, b) => total(b) - total(a));

  return (
    <>
      <Header />
      <main className="page">
        {showForm ? (
          <PostForm onAdd={handleAdd} onCancel={() => setShowForm(false)} />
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
            <Toolbar query={query} onQueryChange={setQuery} sort={sort} onSortChange={setSort} />
            <NewsFeed posts={visiblePosts.map(p => ({ ...p, isMine: !isSample(p.id) }))} onReact={handleReact} onAddComment={handleAddComment} onDeleteComment={handleDeleteComment} onEdit={handleEdit} onDelete={handleDelete} />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
export default App;