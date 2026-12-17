import { useEffect, useState } from "react";
import Header from "./components/Header";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import PostForm from "./components/PostForm";
import Toolbar from "./components/ToolBar";
import { initialPosts } from "./data/posts";

const STORAGE_KEY = "letters-social-posts";

function loadPosts() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : initialPosts;
  } catch {
    return initialPosts;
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
    setPosts(prev => [...prev, { id, author, content, time, likes: 0, liked: false }]);
    setQuery("");
    setShowForm(false);
    setShowFeed(true);
  }

  function handleLike(id) {
    setPosts(prev => prev.map(post =>
      post.id === id
        ? { ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) }
        : post
    ));
  }

  function handleEdit(id, content) {
    setPosts(prev => prev.map(post => post.id === id ? { ...post, content } : post));
  }

  function handleDelete(id) {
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
  if (sort === "likes") visiblePosts.sort((a, b) => b.likes - a.likes);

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
            <NewsFeed posts={visiblePosts} onLike={handleLike} onEdit={handleEdit} onDelete={handleDelete} />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
export default App;