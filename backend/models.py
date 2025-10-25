# database models
import enum
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import UniqueConstraint, Enum


db = SQLAlchemy()


class StatusEnum(enum.Enum):
    not_started = "Not Started"
    in_progress = "In Progress"
    completed = "Completed"


class Tasks(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(50), nullable=False)
    description = db.Column(db.String(100))
    status = db.Column(Enum(StatusEnum), nullable = False, default = StatusEnum.not_started)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable = False)
    project_id = db.Column(db.Integer, db.ForeignKey('project.id'), nullable = False)
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())
    updated_at = db.Column(db.DateTime, default=db.func.current_timestamp(), onupdate=db.func.current_timestamp())

    owner = db.relationship('User', backref='tasks', lazy=True)
    project = db.relationship('Project', back_populates='tasks', lazy=True)

    def __init__(self, title, description, user_id, project_id):
        self.title = title
        self.description = description
        self.user_id = user_id
        self.project_id = project_id

    def to_dict(self):
        return {
            "id":self.id,
            "title":self.title,
            "status": self.status.value if self.status else None,
            "description":self.description,
            "user_id": self.user_id,
            "project_id": self.project_id
        }



class User(db.Model):
    id = db.Column(db.Integer, primary_key= True)
    username = db.Column(db.String(20), nullable=False, unique=True)
    password = db.Column(db.String(120)  , nullable = False)

    projects = db.relationship('Project', backref='owner', lazy=True )
    user_roles = db.relationship('UserProjectRole', backref='user', lazy='dynamic')

    def __init__(self, username, password):
        self.username = username
        self.password = password

class Project(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), unique=True, nullable=False)
    description = db.Column(db.String(250), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())
    updated_at = db.Column(db.DateTime, default=db.func.current_timestamp(), onupdate=db.func.current_timestamp())

    project_roles = db.relationship('UserProjectRole', backref='project', lazy='dynamic')
    tasks = db.relationship('Tasks', back_populates='project', lazy=True, cascade='all, delete, delete-orphan')

    def __init__(self, name, description, user_id):
        self.name = name
        self.description = description
        self.user_id = user_id

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "description": self.description,
            "user_id": self.user_id,
            "created_at": self.created_at,
            "updated_at": self.updated_at
        }

class Comment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    content = db.Column(db.String(250), nullable=False)
    issue_id = db.Column(db.Integer, db.ForeignKey('tasks.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)

    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())
    updated_at = db.Column(db.DateTime, default=db.func.current_timestamp(), onupdate=db.func.current_timestamp())

    issue = db.relationship('Tasks', backref='comments', lazy=True)
    owner = db.relationship('User', backref='comments', lazy=True)

    def __init__(self, content, issue_id, user_id):
        self.content = content
        self.issue_id = issue_id
        self.user_id = user_id

    def to_dict(self):
        return {
            "id": self.id,
            "content": self.content,
            "issue_id": self.issue_id,
            "user_id": self.user_id,
            "created_at": self.created_at,
            "updated_at": self.updated_at
        }


class Role(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    role = db.Column(db.String(25), nullable=False)

    user_project_role = db.relationship('UserProjectRole', backref='role', lazy='dynamic')



class UserProjectRole(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    project_id = db.Column(db.Integer, db.ForeignKey('project.id'), nullable=False)
    role_id = db.Column(db.Integer, db.ForeignKey('role.id'), nullable=False)

    __table_args__ = (
        UniqueConstraint("user_id", "project_id", name="uix_user_project"),
    )





# flask db init       # Run once to set up migration folder (if not already done)
# flask db migrate    # Everytime we make changes to the database model run this
# flask db upgrade    # Apply migration
