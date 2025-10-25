function StatusDrop({ status, onChange }) {

    const getStatusClass = (status) => {
        if (status === "Not Started") return "status-not-started";
        if (status === "In Progress") return "status-in-progress";
        if (status === "Completed") return "status-completed";
    };

    return (
    <div onClick={(e) => e.stopPropagation()}>
        <select 
        className={`status-select ${getStatusClass(status)}` }
        value={status} 
        onChange={onChange}
        >  
            <option value="Not Started">Not Started</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
        
        </select>
    </div>
  );
}

export default StatusDrop;
