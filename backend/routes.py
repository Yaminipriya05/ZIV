# routes

from flask import Blueprint, request, jsonify
from models import db, Tasks, User, Project, Role, UserProjectRole, Comment, StatusEnum
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from sqlalchemy import and_


bp = Blueprint("routes", __name__)


def isProject_admin(user_id, project_id):
    admin = Role.query.filter_by(role = 'admin').first()

    if not admin:
        return False

    upr = UserProjectRole.query.filter(and_(
        UserProjectRole.user_id == user_id,
        UserProjectRole.project_id == project_id,
        UserProjectRole.role_id == admin.id
    )).first()

    return upr is not None # return True if admin else False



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
    user_id = get_jwt_identity()
    user = User.query.get(user_id)

    if not user:
        return jsonify({"error":"User not found!"}), 404
    
    return jsonify({
        "id": user.id,
        "username": user.username
    }), 200



#Tasks

@bp.route("/api/tasks", methods=['GET'])
@jwt_required()
def get_tasks():
    current_user_id = get_jwt_identity()
    project_id = request.args.get('project_id', type=int)
    status = request.args.get('status')

    tasks_query = Tasks.query.filter(Tasks.user_id == current_user_id)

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


@bp.route("/api/tasks", methods=['POST'])
@jwt_required()
def create_task():
    data = request.get_json()
    title = data.get('title')
    description = data.get('description')
    project_id = data.get('project_id')
    current_user_id = get_jwt_identity()
    if not title or not isinstance(title, str) or title.strip() == "" or not project_id or not isinstance(project_id, int):
        return jsonify({"error": "The title value is not provided"}), 400
    
    if (Tasks.query.filter(Tasks.title == title).first()):
        return jsonify({"error":"Task present with same title, please give a different title to the task."}), 400

    new_task = Tasks(title = title.strip(), description = description.strip() if description else '',
                     user_id=current_user_id, project_id = project_id)
    db.session.add(new_task)
    db.session.commit()

    return jsonify({"success": True, "task": new_task.to_dict()}), 201


@bp.route("/api/tasks/<int:given_id>", methods=['GET', 'PUT', 'DELETE'])
@jwt_required()
def task_handler_id(given_id):
    current_user_id = get_jwt_identity()

    task = Tasks.query.filter(Tasks.id == given_id, Tasks.user_id == current_user_id).first()
    if not task:
        return jsonify({"error": "Task with given id not found!"}), 404

    if request.method == 'GET':
        return jsonify(task.to_dict()), 200

    elif request.method == 'PUT':
        data = request.get_json()
        title = data.get('title')
        description = data.get('description')
        status = data.get('status')

        if title is None and status is None and description is None:
            return jsonify({"error": "Title, description and status value not provided"}), 400

        if title is not None:
            if not isinstance(title, str) or title.strip() == "":
                return jsonify({"error": "Title should be a valid string !"}), 400
            task.title = title.strip()

        if description is not None:
            if not isinstance(description, str) or description.strip() =="":
                return jsonify({"error":"Description should be a valid string!"}), 400
            task.description = description.strip()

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

    elif request.method == 'DELETE':
        db.session.delete(task)
        db.session.commit()
        return jsonify({"success": True, "message": f"Task {task.id} deleted"}), 200


# Projects

@bp.route('/api/projects', methods=['GET'])
@jwt_required()
def get_projects():
    current_user_id = get_jwt_identity()
    projects = Project.query.filter(Project.user_id == current_user_id).all()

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
    db.session.commit()

    return jsonify({"success":True, "project":new_project.to_dict()}), 201


@bp.route('/api/projects/<int:given_id>', methods = ['GET', 'PUT', 'DELETE'])
@jwt_required()
def project_handler(given_id):
    current_user_id = get_jwt_identity()

    project = Project.query.filter(Project.id == given_id, Project.user_id == current_user_id).first()

    if not project:
        return jsonify({"error":"The project with given id not found!"}), 404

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

    if request.method == 'GET':
        comments = Comment.query.filter(and_(
            Comment.issue_id == given_task_id,
            Comment.user_id == current_user_id
        )).all()

       # if len(comments) == 0:
        #    return jsonify({"error":"Task with given id not found!"}), 404

        return jsonify([comment.to_dict() for comment in comments])


    if request.method == 'POST':
        data = request.get_json()
        content = data.get('content')

        if not content or not isinstance(content, str) or content.strip()=="":
            return jsonify({"error":"Please provide a valid content."}), 400

        existing_task = Tasks.query.filter(and_(
            Tasks.id == given_task_id,
            Tasks.user_id == current_user_id
        )).first()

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

    comment = Comment.query.filter(Comment.id == given_comment_id,Comment.issue_id == given_task_id,  Comment.user_id == current_user_id).first()

    if not comment:
        return jsonify({"error": "The comment with given id not found!"}), 404

    if request.method == 'GET':
        return jsonify(comment.to_dict()), 200

    if request.method == 'PUT':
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
    db.session.commit()
    return jsonify({"message":f"User with user_id : {user_id} and role : {role.role} assigned to the project with project id : {p_id}."}), 201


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

