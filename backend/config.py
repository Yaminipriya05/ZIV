# configuration

class Config:
    SQLALCHEMY_DATABASE_URI = 'sqlite:///site.db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_SECRET_KEY = 'c72e56475ed98af4d2391a874a813dcb4c6d22bb0d9edda9f0a0d350df019f43'
    JWT_ACCESS_TOKEN_EXPIRES = False
