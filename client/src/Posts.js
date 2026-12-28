import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPost, updatePost, deletePost } from './api';
import Comments from './Comments';
import { toast } from 'react-toastify';

function Posts({ posts, loadPosts, isAuthenticated, currentUser }) {
  const [newPost, setNewPost] = useState({ title: '', content: '' });
  const navigate = useNavigate();

  const handleCreatePost = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const postRes = await createPost(newPost);
    if (!postRes.success) {
      toast.error(postRes.message);
      return;
    }
    toast.success(postRes.message);
    setNewPost({ title: '', content: '' });
    await loadPosts();
  };

  return (
    <>
      <div className="card">
        <h2>Create Post</h2>
        <input
          placeholder="Title"
          value={newPost.title}
          onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
        />
        <textarea
          placeholder="Content"
          rows="3"
          value={newPost.content}
          onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
        />
        <button className="primary" onClick={handleCreatePost}>Publish</button>
      </div>

      {posts.map((post) => (
        <PostCard
          key={post._id}
          post={post}
          refresh={loadPosts}
          isAuthenticated={isAuthenticated}
          currentUser={currentUser}
        />
      ))}
    </>
  );
}

function PostCard({ post, refresh, isAuthenticated, currentUser }) {
  const [edit, setEdit] = useState(false);
  const [title, setTitle] = useState(post.title);
  const [content, setContent] = useState(post.content);
  const isPostOwner =
    currentUser && post.author && post.author._id === currentUser.userId;
  const canModerate = ['admin', 'moderator'].includes(currentUser?.user?.role);

  const save = async () => {
    const res = await updatePost(post._id, { title, content });
    if (!res.success) {
      toast.error(res.message);
      return;
    }
    toast.success(res.message);
    setEdit(false);
    await refresh();
  };

  const removePost = async () => {
    const res = await deletePost(post._id);
    if (!res.success) {
      toast.error(res.message);
      return;
    }
    toast.success(res.message);
    await refresh();
  };

  return (
    <div className="card">
      {edit ? (
        <>
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
          <textarea rows="3" value={content} onChange={(e) => setContent(e.target.value)} />
        </>
      ) : (
        <>
          <h3>{post.title}</h3>
          <p>{post.content}</p>
        </>
      )}

      {isAuthenticated && (isPostOwner || canModerate) && (
        <div className="actions">
          <button className="secondary" onClick={() => setEdit(!edit)}>
            {edit ? 'Cancel' : 'Edit'}
          </button>
          {edit && <button className="primary" onClick={save}>Save</button>}
          <button className="danger" onClick={removePost}>Delete</button>
        </div>
      )}

      <Comments
        comments={post.comments}
        postId={post._id}
        refresh={refresh}
        isAuthenticated={isAuthenticated}
        currentUser={currentUser}
      />
    </div>
  );
}

export default Posts;
