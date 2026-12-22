export const REACTIONS = [
    { type: "like", emoji: "👍", label: "Thích" },
    { type: "love", emoji: "❤️", label: "Tim" },
    { type: "haha", emoji: "😆", label: "Cười" },
    { type: "sad", emoji: "😢", label: "Khóc" },
    { type: "angry", emoji: "😡", label: "Phẫn nộ" }
];

// Số cảm xúc = số có sẵn (bài mẫu) + cảm xúc của từng người dùng
export function countReactions(post) {
    const counts = {};
    for (const { type } of REACTIONS) counts[type] = post.reactions[type] || 0;
    for (const type of Object.values(post.userReactions)) counts[type] = (counts[type] || 0) + 1;
    return counts;
}
export const totalReactions = post => Object.values(countReactions(post)).reduce((a, b) => a + b, 0);