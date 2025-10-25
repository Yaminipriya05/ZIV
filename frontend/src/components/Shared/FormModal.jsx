import { useState } from "react";

function FormModal({ 
    title,              
    fields,             
    initialValues = {}, 
    onSubmit,           
    onClose             
}) {
    const [formData, setFormData] = useState(initialValues);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <div className="modal-overlay">
            <form className="project-form" onSubmit={handleSubmit}>
                <h2>{title}</h2>

                {fields.map((field) => (
                    <div key={field.name} style={{ marginBottom: "1rem" }}>
                        <label htmlFor={field.name}>{field.label}</label>

                        {field.type === "textarea" ? (
                            <textarea
                                id={field.name}
                                name={field.name}
                                value={formData[field.name] || ""}
                                onChange={handleChange}
                                placeholder={field.placeholder || ""}
                                className="form-textarea"
                            />
                        ) : field.type === "select" ? (
                            <select
                                id={field.name}
                                name={field.name}
                                value={formData[field.name] || ""}
                                onChange={handleChange}
                                className="form-input"
                            >
                                {field.options.map(opt => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <input
                                type={field.type || "text"}
                                id={field.name}
                                name={field.name}
                                value={formData[field.name] || ""}
                                onChange={handleChange}
                                placeholder={field.placeholder || ""}
                                className="form-input"
                            />
                        )}
                    </div>
                ))}

                <button className="project-form-btn" type="submit">Save</button>
                <button className="project-form-btn" type="button" onClick={onClose}>Cancel</button>
            </form>
        </div>
    );
}

export default FormModal;
