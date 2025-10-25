import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";

function CommentsAll() {
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const fetchCommentsAll = async () => {
        try {
        const response = await api.get('/comments');
        setComments(response.data || []);
        } catch (error) {
        alert("Failed to fetch comments");
        setComments([]);
        } finally {
        setLoading(false);
        }
    };

    useEffect(() => {
        fetchCommentsAll();
    }, []);

    if (loading) {
        return <p>Loading comments...</p>;
    }

    if (comments.length === 0) {
        return <h3>No comments found</h3>;
    }

    return (
        <div>
        <h1>All Comments</h1>
        <ul>
            {comments.map(comment => (
            <li key={comment.id} className="task-card" onClick={()=>navigate(`/tasks/${comment.issue_id}/comments/${comment.id}`)}>
                <h2>{comment.content}</h2>
                <h5>Task Id:</h5>
                <h5>{comment?.issue_id}</h5>
                {/* You can add other comment details here */}
            </li>
            ))}
        </ul>
        </div>
    );
    }

export default CommentsAll;
