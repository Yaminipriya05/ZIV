from app import app, db
from models import Role


with app.app_context():
    if Role.query.count() == 0:
        db.session.add_all([
            Role(role='admin'),
            Role(role='developer'),
            Role(role='member')
        ])
        db.session.commit()