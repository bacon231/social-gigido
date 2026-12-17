import { useEffect } from "react";
import PostCard from "./PostCard";

function NewsFeed({ posts, ...actions }) {
    console.log("Render NewsFeed");
    useEffect(() => {
        console.log("NewsFeed: effect setup");
        return () => console.log("NewsFeed: effect cleanup");
    }, []);
    return (
        <section className="feed">
            <h2>Bảng tin ({posts.length} bài viết)</h2>
            {posts.length === 0 && <p className="empty">Không có bài viết nào.</p>}
            {posts.map(post => <PostCard key={post.id} post={post} {...actions} />)}
        </section>
    );
}
export default NewsFeed;