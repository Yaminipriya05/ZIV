import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api";




function Comments(){

    const [comment, setComment] = useState(null);
    const [content, setContent] = useState('');
    const [showForm, setShowForm] = useState(false);
    const {taskId, commentId} = useParams();
    const navigate = useNavigate();



    const fetchComment = async()=>{
        try{
            const response = await api.get(`/tasks/${taskId}/comments/${commentId}`);
            setComment(response.data);
            setContent(response.data.content);
        } catch (error) {
            alert(error.message);
        }
    };

    const updateComment = async (payload) => {
        try{
            const response = await api.put(`/tasks/${taskId}/comments/${commentId}`, payload);
            setComment(response.data);
            setContent(response.data.content);
        }catch (error){
            alert(error.message);
        }
    };

    const deleteComment = async () => {
        const confirm = window.confirm("Hold tight! This deletion is irreversible. Wanna continue?");
        if (!confirm) return; // user clicked cancel

        try {
            await api.delete(`/tasks/${taskId}/comments/${commentId}`);
            navigate(`/tasks/${taskId}`);
        } catch (error) {
            alert(error.message);
        }
    };



    useEffect(()=>{
        fetchComment();
    }, [taskId, commentId]);


    const handleSubmit = async (e) =>{
        e.preventDefault();

        if (!content){
            alert("Please enter the comment or issues faced in the project.");
            return;
        }

        const payload = {
            content, 
            issue_id: parseInt(comment.issue_id),
            user_id: parseInt(comment.user_id),
        };

        await updateComment(payload);
        await fetchComment();
        setShowForm(false);
        
    }



    return (
        <div>
            <h1 className="comment-header">Comment / Issue</h1>
            
             <div className="comment-main-content">
                {comment?.content}
            </div>


            <div className="comment-btn-group">
                <button
                    className="project-form-btn"
                    onClick={() => setShowForm((prev) => !prev)}>
                    Edit
                </button>

                <button
                    className="project-form-btn"
                    onClick={deleteComment}>
                    Delete
                </button>
            </div>
            
            {showForm && (
                <div className="modal-overlay">
                    <form className="project-form" onSubmit={handleSubmit}>
                        <h2>Update the comment/issue</h2>

                        <label htmlFor="content">Comment</label>
                        <textarea id="content" className="form-textarea"
                            value = {content}
                            onChange={(e)=> setContent(e.target.value)}
                        />

                        <button className="project-form-btn" type="submit">
                            Update
                        </button>

                        <button
                            className="project-form-btn"
                            type="button"
                            onClick = {()=> setShowForm(false)}
                        >Cancel</button>

                    </form>

                </div>
            )}

        </div>
    );

}
   

export default Comments;