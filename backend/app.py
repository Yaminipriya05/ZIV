# main app
# app.py

from flask import Flask
from models import db
from routes import bp
from flask_jwt_extended import JWTManager
from config import Config
from flask_migrate import Migrate
from flask_cors import CORS


app = Flask(__name__)
app.config.from_object(Config)

# More explicit CORS configuration
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:5173", "http://127.0.0.1:5173"],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"],
        "supports_credentials": True
    }
})

db.init_app(app)
jwt = JWTManager(app)

migrate = Migrate(app, db)

app.register_blueprint(bp)


if __name__ == "__main__":
    app.run(debug = True)