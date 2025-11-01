import { useState, useEffect } from "react";
import api from "../../api";

const ProjectMembers = ({ projectId, userRole }) => {
  const [users, setUsers] = useState([]);
  const [members, setMembers] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [selectedRole, setSelectedRole] = useState("developer");
  const [showModal, setShowModal] = useState(false);

  // Fetch all users for dropdown
  const fetchUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data.users || []);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch existing project members
  const fetchMembers = async () => {
    try {
      const res = await api.get(`/projects/${projectId}/users`);
      setMembers(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  // Assign user to project with a role
  const handleAssign = async () => {
    if (!selectedUser || !selectedRole) {
      alert("Please select both user and role.");
      return;
    }
    try {
      await api.post(`/projects/${projectId}/assign-role`, {
        user_id: parseInt(selectedUser),
        role_name: selectedRole,
      });
      alert("User assigned successfully!");
      setSelectedUser("");
      setSelectedRole("developer");
      fetchMembers();
    } catch (err) {
      console.error(err);
      alert("Error assigning user to project.");
    }
  };

  useEffect(() => {
    if (showModal) {
      fetchUsers();
      fetchMembers();
    }
  }, [projectId, showModal]);

  // Only admins should see this button
  if (userRole !== "admin") return null;

  return (
    <>
      {/* Button to open modal */}
      <button className="manage-members-btn" onClick={() => setShowModal(true)}>
        Manage Project Members
      </button>

      {/* Modal */}
      {showModal && (
        <div className="members-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="members-modal-content" onClick={(e) => e.stopPropagation()}>
            {/* Close button */}
            <div className="members-modal-header">
              <h2>Manage Project Members</h2>
              <button
                className="members-modal-close"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>

            {/* Assign User Section */}
            <div className="members-assign-section">
              <select
                className="members-select"
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
              >
                <option value="">Select User</option>
                {Array.isArray(users) &&
                  users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.username}
                    </option>
                  ))}
              </select>

              <select
                className="members-select"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
              >
                <option value="admin">Admin</option>
                <option value="developer">Developer</option>
                <option value="member">Member</option>
              </select>

              <button className="members-assign-btn" onClick={handleAssign}>
                Assign
              </button>
            </div>

            {/* Current Members List */}
            <div className="members-list-section">
              <h3>Current Members:</h3>
              {Array.isArray(members) && members.length > 0 ? (
                <ul className="members-list">
                  {members.map((member) => (
                    <li key={member.id} className="members-list-item">
                      <span>{member.username}</span>
                      <span className="members-role">{member.role}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="members-empty">No members assigned yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProjectMembers;
