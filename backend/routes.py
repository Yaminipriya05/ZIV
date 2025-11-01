# routes.py

from flask import Blueprint, request, jsonify
from models import db, Tasks, User, Project, Role, UserProjectRole, Comment, StatusEnum, TaskAssignment
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from sqlalchemy import and_, or_
from sqlalchemy.exc import SQLAlchemyError



bp = Blueprint("routes", __name__)

# Get user's role in the project
@bp.route('/api/projects/<int:project_id>/user-role', methods = ['GET'])
@jwt_required()
def getUser_role(project_id):
    current_user = get_jwt_identity()
    upr = UserProjectRole.query.filter(and_(
        UserProjectRole.user_id == current_user,
        UserProjectRole.project_id == project_id
    )).first()

    if not upr:
        return jsonify({"error":"No role assigned!"}), 400
    user_role = Role.query.get(upr.role_id)
    return jsonify({"role":user_role.role}), 200


# Check is user the project admin
def isProject_admin(user_id, project_id):
    admin = Role.query.filter_by(role = 'admin').first()

    if not admin:
        return False

    upr = UserProjectRole.query.filter(and_(
        UserProjectRole.user_id == user_id,
        UserProjectRole.project_id == project_id,
        UserProjectRole.role_id == admin.id
    )).first()

    return upr is not None 
# Check is user the project developer
def isProject_dev(user_id, project_id):
    dev = Role.query.filter_by(role = 'developer').first()

    if not dev:
        return False
    
    upr = UserProjectRole.query.filter(and_(
        UserProjectRole.user_id == user_id,
        UserProjectRole.project_id == project_id,
        UserProjectRole.role_id == dev.id
        )).first()
    
    return upr is not None

# Check is user the project member
def isProject_member(user_id, project_id):
    member = Role.query.filter_by(role = 'member').first()
    if not member:
        return False
    
    upr = UserProjectRole.query.filter(and_(
        UserProjectRole.user_id == user_id,
        UserProjectRole.project_id == project_id,
        UserProjectRole.role_id == member.id
    )).first()

    return upr is not None

def assignUser_toTask(task_id, user_id):
    if TaskAssignment.query.filter_by(task_id = task_id, user_id = user_id).first():
        return False
    
    new_assignment = TaskAssignment(task_id = task_id, user_id = user_id)
    db.session.add(new_assignment)
    return True



@bp.route("/api")
def test():
    return "Yeah! It's Working !!!"


@bp.route("/api/register", methods=['POST'])
def register_user():

    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    if username is None or (password is None or password.strip() == ""):
        return jsonify({"error": "Invalid username or password"}), 400

    username_valid = User.query.filter_by(username=username).first()
    if username_valid:
        return jsonify({"error": "Username already taken, please provide a different username ! "}), 409

    hashed_password = generate_password_hash(password)
    user = User(username, hashed_password)
    db.session.add(user)
    db.session.commit()

    return jsonify({"success": True, "message": f"user with username -  {username} created"}), 201


@bp.route("/api/login", methods=['POST'])
def login_user():

    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    if username is None or password is None:
        return jsonify({"error": "Invalid username or password"}), 400

    user = User.query.filter_by(username=username).first()
    if not user or not check_password_hash(user.password, password):
        return jsonify({"error": "Invalid username or password"}), 400

    access_token = create_access_token(identity=str(user.id))
    return jsonify({
        "access_token":access_token,
        "user": {
            "id": user.id,
            "username": user.username
        }
        }), 200

# Current User

@bp.route("/api/me", methods=['GET'])
@jwt_required()
def get_current_user():
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)

    if not user:
        return jsonify({"error":"User not found!"}), 404
    
    return jsonify({
        "id": user.id,
        "username": user.username
    }), 200


# All Users

@bp.route('/api/users', methods = ['GET'])
@jwt_required()
def get_users():
    users = User.query.all()
    return jsonify({"users": [{"id": u.id, "username": u.username} for u in users]}), 200



#Tasks

@bp.route("/api/tasks", methods=['GET'])
@jwt_required()
def get_tasks():
    current_user_id = get_jwt_identity()
    project_id = request.args.get('project_id', type=int)
    status = request.args.get('status')

    # Get tasks created by the user OR assigned to the user
    created_tasks = Tasks.query.filter(Tasks.user_id == current_user_id)
    
    # Get task IDs where user is assigned
    assigned_task_ids = db.session.query(TaskAssignment.task_id).filter(
        TaskAssignment.user_id == current_user_id
    ).all()
    assigned_task_ids = [t[0] for t in assigned_task_ids]
    
    # Combine both queries
    tasks_query = Tasks.query.filter(
        or_(
            Tasks.user_id == current_user_id,
            Tasks.id.in_(assigned_task_ids)
        )
    )

    if project_id:
        tasks_query = tasks_query.filter(Tasks.project_id == project_id)

    if status is not None:
        try:
            valid_status = {s.value.lower(): s for s in StatusEnum}
            status_enum = valid_status.get(status.lower())
            if not status_enum:
                raise ValueError()
        except ValueError:
            return jsonify({
                "error": "Provided value for status is not accepted!",
                "allowed": [s.value.lower() for s in StatusEnum]
            }), 400

        filtered_tasks = tasks_query.filter(Tasks.status == status_enum).all()
        return jsonify([task.to_dict() for task in filtered_tasks]), 200

    all_tasks = tasks_query.all()
    return jsonify([task.to_dict() for task in all_tasks]), 200


# Only admins can create task
@bp.route("/api/tasks", methods=['POST'])
@jwt_required()
def create_task():
    data = request.get_json()
    title = data.get('title')
    description = data.get('description')
    project_id = data.get('project_id')
    current_user_id = get_jwt_identity()

    # Check whether the user is admin or not
    if not isProject_admin(current_user_id, project_id):
        return jsonify({"error":"Only admin can create task!"}), 403

    if not title or not isinstance(title, str) or title.strip() == "" or not project_id or not isinstance(project_id, int):
        return jsonify({"error": "The title value is not provided"}), 400
    
    if (Tasks.query.filter(Tasks.title == title.strip(), Tasks.project_id == project_id).first()):
        return jsonify({"error":"Task present with same title, please give a different title to the task."}), 400

    new_task = Tasks(title = title.strip(), description = description.strip() if description else '',
                     user_id=current_user_id, project_id = project_id)
    db.session.add(new_task)

    try:
        db.session.flush() # get new_task.id

        member_role = Role.query.filter_by(role='member').first()
        if member_role:
            members = UserProjectRole.query.filter_by(project_id = project_id, role_id = member_role.id).all()
            for m in members:
                assignUser_toTask(new_task.id, m.user_id)

        db.session.commit()
        return jsonify({"success": True, "task": new_task.to_dict()}), 201
    except SQLAlchemyError as e:
        db.session.rollback()
        return jsonify({"error":"Failed to create task", "detail":str(e)}), 500

@bp.route("/api/tasks/<int:given_id>", methods=['GET', 'PUT', 'DELETE'])
@jwt_required()
def task_handler_id(given_id):
    current_user_id = get_jwt_identity()

    task = Tasks.query.get(given_id)
    if not task:
        return jsonify({"error": "Task with given id not found!"}), 404

    is_assigned = TaskAssignment.query.filter_by(task_id=given_id, user_id=current_user_id).first() is not None
   
    if not isProject_admin(current_user_id, task.project_id) and not is_assigned:
        return jsonify({"error": "Access denied"}), 403

    if request.method == 'GET':
        return jsonify(task.to_dict()), 200

    elif request.method == 'PUT':
        # Only admin can update the title and description of the task.
        if not isProject_admin(current_user_id, task.project_id):
            return jsonify({"error":"Only admin can update the task."}), 403

        data = request.get_json()
        title = data.get('title')
        description = data.get('description')
        

        if title is None and description is None:
            return jsonify({"error": "Title and description  value not provided"}), 400

        if title is not None:
            if not isinstance(title, str) or title.strip() == "":
                return jsonify({"error": "Title should be a valid string !"}), 400
            task.title = title.strip()

        if description is not None:
            if not isinstance(description, str) or description.strip() =="":
                return jsonify({"error":"Description should be a valid string!"}), 400
            task.description = description.strip()


        db.session.commit()
        return jsonify({"success": True, "task": task.to_dict()}), 200

    elif request.method == 'DELETE':
        # Only admin can delete a task
        if not isProject_admin(current_user_id, task.project_id):
            return jsonify({"error":"Only admin can update the task."}), 403
        
        db.session.delete(task)
        db.session.commit()
        return jsonify({"success": True, "message": f"Task {task.id} deleted"}), 200

# Admin / Developer can update the status of the task
@bp.route("/api/tasks/status/<int:given_task_id>", methods = ['PUT'])
@jwt_required()
def taskStatus_handler(given_task_id):
    current_user_id = get_jwt_identity()
    task = Tasks.query.get(given_task_id)
    if not task:
        return jsonify({"error":"Task with given id not found!"}), 404
    
    # Only admin or developer can change status (NOT members)
    is_admin = isProject_admin(current_user_id, task.project_id)
    is_dev = isProject_dev(current_user_id, task.project_id)
    
    if isProject_member(current_user_id, task.project_id) or (not is_admin and not is_dev):
        return jsonify({"error":"Sorry, you do not have access to update the status"}), 403
    
    data = request.get_json()
    status = data.get('status')

    if status is not None:
        try:
            valid_status = {s.value.lower():s for s in StatusEnum}
            status_enum = valid_status.get(status.lower())
            if not status_enum:
                raise ValueError()
        except ValueError:
            return jsonify({"error":f"The provided {status} is in-valid!. Allowed: {[s.value.lower() for s in StatusEnum]}"})

        task.status = status_enum  

        db.session.commit()
        return jsonify({"success": True, "task": task.to_dict()}), 200
  
@bp.route('/api/tasks/<int:task_id>/assign', methods=['POST'])
@jwt_required()
def assignUser_Task(task_id):
    current_user_id = get_jwt_identity()
    data = request.get_json()
    user_id = data.get('user_id')

    if not isinstance(user_id, int):
        return jsonify({"error":"Provide user_id as integer"}) , 400

    task = Tasks.query.get(task_id)
    if not task:
        return jsonify({"error":"Task not found!"}), 404
    
    if not isProject_admin(current_user_id, task.project_id):
        return jsonify({"error":"Only project admin can assign users to tasks"}), 403
    
    if not UserProjectRole.query.filter_by(user_id=user_id, project_id=task.project_id).first():
        return jsonify({"error":"User is not a member of the project"}), 400

    try:
        if TaskAssignment.query.filter_by(task_id=task_id, user_id=user_id).first():
            return jsonify({"message":"User already assigned"}), 200
        ta = TaskAssignment(task_id=task_id, user_id=user_id)
        db.session.add(ta)
        db.session.commit()
        return jsonify({"message":"Assigned"}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error":"Failed to assign", "detail": str(e)}), 500


# Projects

@bp.route('/api/projects/<int:project_id>/users', methods = ['GET'])
@jwt_required()
def get_project_members(project_id):
    current_user_id = get_jwt_identity()

    if not UserProjectRole.query.filter_by(user_id = current_user_id, project_id=project_id).first():
        return jsonify({"error":"Access denied"}), 403
    
    members = UserProjectRole.query.filter_by(project_id=project_id).all()
    result = []
    for member in members:
        user = User.query.get(member.user_id)
        if user:
            result.append({
                'id': user.id,
                'username': user.username,
                'role': member.role.role if member.role else None
            })

    return jsonify(result), 200


@bp.route('/api/projects', methods=['GET'])
@jwt_required()
def get_projects():
    current_user_id = get_jwt_identity()
    
    # Get projects created by user OR where user is a member
    projects = Project.query.filter(
        or_(
            Project.user_id == current_user_id,
            Project.id.in_(
                db.session.query(UserProjectRole.project_id).filter(
                    UserProjectRole.user_id == current_user_id
                )
            )
        )
    ).all()

    return jsonify([project.to_dict() for project in projects])

@bp.route('/api/projects', methods = ['POST'])
@jwt_required()
def create_project():
    current_user_id = get_jwt_identity()
    data = request.get_json()
    name = data.get('name')
    description = data.get('description')

    if not name or not isinstance(name, str) or name.strip() == "" or not description or not isinstance(description, str) or description.strip()=="":
        return jsonify({"error":"Please provide a valid project name and description"}), 400

    existing_project = Project.query.filter_by(user_id = current_user_id, name = name.strip().title()).first()
    if existing_project:
        return jsonify({"error":f"The project with name : {name} already exists! Please give another name"}), 409


    new_project = Project(name=name.strip().title(), description=description.strip(),user_id=current_user_id)
    db.session.add(new_project)
    db.session.flush()  # Assigns new_project.id now

    role = Role.query.filter_by(role='admin').first()
    if not role:
        return jsonify({"error":"Role id not found!"}), 404
    
    admin = UserProjectRole(user_id = current_user_id, project_id = new_project.id, role_id = role.id)
    
    db.session.add(admin)

    db.session.commit()

    return jsonify({"success":True, "project":new_project.to_dict()}), 201


@bp.route('/api/projects/<int:given_id>', methods = ['GET', 'PUT', 'DELETE'])
@jwt_required()
def project_handler(given_id):
    current_user_id = get_jwt_identity()

    project = Project.query.get(given_id)

    if not project:
        return jsonify({"error":"The project with given id not found!"}), 404

    # Check if user is owner or project member
    is_member = UserProjectRole.query.filter_by(user_id=current_user_id, project_id=given_id).first()
    is_owner = project.user_id == current_user_id
    
    if not is_owner and not is_member:
        return jsonify({"error":"Access denied"}), 403

    if request.method == 'GET':
        return jsonify(project.to_dict()), 200

    if request.method == 'PUT':
        data = request.get_json()
        name = data.get('name')
        description = data.get('description')

        if (not name or not isinstance(name, str) or name.strip() == "") or (not description or not isinstance(description, str) or description.strip()==""):
            return jsonify({"error":"Provide a valid project name and description"}), 400

        existing_project = Project.query.filter(and_(Project.user_id == current_user_id, Project.name == name.strip(), Project.id != given_id)).first()
        if existing_project:
            return jsonify({"error":"Project name already taken!"}), 409

        if name:
            project.name = name.strip()

        if description:
            project.description = description.strip()

        db.session.commit()
        return jsonify({"success":True, "project":f"Project with id {given_id} updated!"}), 200

    if request.method == 'DELETE':
        db.session.delete(project)
        db.session.commit()
        return jsonify({"success":True, "message": f"Project with given id: {given_id} deleted !"}), 200





# Comments / Issues with the tasks
@bp.route('/api/comments', methods=['GET'])
@jwt_required()
def get_all_comments():
    current_user_id = get_jwt_identity()

    comments = Comment.query.filter(Comment.user_id == current_user_id).all()
    return jsonify([comment.to_dict() for comment in comments])
    

@bp.route('/api/tasks/<int:given_task_id>/comments', methods = ['GET', 'POST'])
@jwt_required()
def comments_handler(given_task_id):
    current_user_id = get_jwt_identity()

    # Verify user has access to task
    task = Tasks.query.get(given_task_id)
    if not task:
        return jsonify({"error":f"Task with id {given_task_id} not found!"}), 404
    
    
    is_assigned = TaskAssignment.query.filter_by(task_id=given_task_id, user_id=current_user_id).first() is not None
    
    if not isProject_admin(current_user_id, task.project_id) and not is_assigned:
        return jsonify({"error":"Access denied"}), 403

    if request.method == 'GET':
        comments = Comment.query.filter_by(issue_id=given_task_id).all()
        return jsonify([comment.to_dict() for comment in comments])

    if request.method == 'POST':
        data = request.get_json()
        content = data.get('content')

        if not content or not isinstance(content, str) or content.strip()=="":
            return jsonify({"error":"Please provide a valid content."}), 400

        existing_task = Tasks.query.filter(
            Tasks.id == given_task_id
        ).first()

        if not existing_task:
            return jsonify({"error":f"The task with id: {given_task_id} does not exist."}), 404

        new_comment = Comment(content=content, issue_id = given_task_id, user_id = current_user_id)

        db.session.add(new_comment)
        db.session.commit()

        return jsonify({"success":True, "message":new_comment.to_dict()}), 201


@bp.route('/api/tasks/<int:given_task_id>/comments/<int:given_comment_id>', methods = ['GET' ,'PUT', 'DELETE'])
@jwt_required()
def comments_id_handler(given_task_id, given_comment_id):
    current_user_id = get_jwt_identity()

    comment = Comment.query.get(given_comment_id)
    if not comment or comment.issue_id != given_task_id:
        return jsonify({"error": "The comment with given id not found!"}), 404


    if request.method == 'GET':
        return jsonify(comment.to_dict()), 200

    if request.method == 'PUT':
        # Only comment creator should be able to edit and delete
        if comment.user_id != current_user_id:
            return jsonify({"error": "Access denied"}), 403
        
        data = request.get_json()
        content = data.get('content')

        if not content or not isinstance(content, str) or content.strip() == "":
            return jsonify({"error": "Provide a valid comment content."}), 400

        if content:
            comment.content = content.strip()

        db.session.commit()
        return jsonify({"success": True, "comment": f"Comment with id {given_comment_id} updated!"}), 200

    if request.method == 'DELETE':
        db.session.delete(comment)
        db.session.commit()
        return jsonify({"success": True, "message": f"Comment with given id: {given_comment_id} deleted !"}), 200


#  Assign User Project Roles
@bp.route('/api/projects/<int:p_id>/assign-role', methods = ['POST'])
@jwt_required()
def assign_roles(p_id):
    current_user_id = get_jwt_identity()
    if not isProject_admin(current_user_id, p_id):
        return jsonify({"error":"Only admin has permission to perform this action!"}), 403

    data = request.get_json()
    user_id = data.get('user_id')
    role_name = data.get('role_name')

    role = Role.query.filter_by(role = role_name).first()
    if not role:
        return jsonify({"error":"Invalid role name."}), 400

    if not isinstance(user_id, int) or not user_id:
        return jsonify({"error":"Please provide correct user_id in integer format!"}), 400

    if not User.query.filter_by(id = user_id).first():
        return jsonify({"error":"User not found!"}), 400

    if UserProjectRole.query.filter(and_(
            UserProjectRole.user_id == user_id,
            UserProjectRole.project_id == p_id
    )).first():
        return jsonify({"error":"User already assigned to this project!"}), 400

    upr = UserProjectRole(user_id = user_id, project_id = p_id, role_id = role.id)

    db.session.add(upr)

    try:
        db.session.flush()    # surface FK/UNI errors before creating many task assignments
        tasks = Tasks.query.filter_by(project_id = p_id).all()
        if role.role == 'member':
            for t in tasks:
                assignUser_toTask(t.id, user_id)
               
        db.session.commit()
        return jsonify({"message":f"User with user_id : {user_id} and role : {role.role} assigned to the project with project id : {p_id}."}), 201
    except SQLAlchemyError as e:
        db.session.rollback()
        return jsonify({"error":"Failed to task and role to the user!"}), 500


@bp.route('/api/projects/<int:p_id>/update/<int:user_id>', methods = ['PUT', 'DELETE'])
@jwt_required()
def update_remove_role(p_id, user_id):
    current_user_id = get_jwt_identity()
    if not isProject_admin(current_user_id, p_id):
        return jsonify({"error": "Only admin has permission to perform this action!"}), 403

    upr = UserProjectRole.query.filter(and_(
        UserProjectRole.user_id == user_id,
        UserProjectRole.project_id == p_id
    )).first()
    if not upr:
        return jsonify({"error": "User not found!"}), 404

    if request.method == 'PUT':
        data = request.get_json()
        role_name = data.get('role')

        role = Role.query.filter_by(role = role_name).first()
        if not role:
            return jsonify({"error":"Invalid role name."}), 400

        upr.role_id = role.id

        db.session.commit()
        return jsonify ({"success": True, "message":f"Role updated for the User : {user_id} with project : {p_id}"}), 200

    if request.method == 'DELETE':
        db.session.delete(upr)
        db.session.commit()
        return jsonify ({"message":"User removed from the project!"}), 200

