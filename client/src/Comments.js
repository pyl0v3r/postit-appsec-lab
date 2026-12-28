import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { createComment, deleteComment } from './api';
import { toast } from 'react-toastify';

function Comments({ comments, postId, refresh, isAuthenticated, currentUser }) {
  const [comment, setComment] = useState('');
  const navigate = useNavigate();

  const addComment = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const res = await createComment(postId, comment);
    if (!res.success) {
      toast.error(res.message);
      return;
    }
    toast.success(res.message);
    setComment('');
    await refresh();
  };

  const removeComment = async (commentId) => {
    const res = await deleteComment(commentId);
    if (!res.success) {
      toast.error(res.message);
      return;
    }
    toast.success(res.message);
    await refresh();
  };

  return (
    <div className="comments">
      <h4>Comments</h4>
      {comments?.map((item) => {
        const isCommentOwner =
          currentUser && item.author && item.author._id === currentUser.userId;
        const canModerate = ['admin', 'moderator'].includes(currentUser?.user?.role);
        return (
          <div key={item._id} className="comment">
            <div
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(item.content)
              }}
            />
            {isAuthenticated && (isCommentOwner || canModerate) && (
              <button
                className="danger small"
                onClick={() => removeComment(item._id)}
              >
                Delete
              </button>
            )}
          </div>
        );
      })}

      <>
        <input
          placeholder="Write a comment..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        <button className="primary" onClick={addComment}>Comment</button>
      </>
    </div>
  );
}

export default Comments;
