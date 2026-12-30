#!/usr/bin/env python3
# file: flask_inventory_admin.py
# descr: Flask Admin dashboard with authentication

from flask import Flask, redirect, url_for, jsonify, request
from models import db, Product, Supplier
from datetime import datetime
import logging
from functools import wraps
from werkzeug.security import generate_password_hash, check_password_hash
from flask_login import (
    LoginManager,
    UserMixin,
    login_user,
    logout_user,
    login_required,
    current_user,
)
from flask_admin import Admin, AdminIndexView, expose
from flask_admin.contrib.sqla import ModelView
from sqlalchemy import Integer, String

# Setup
app = Flask(__name__)
app.config["SECRET_KEY"] = "your-secret-key-change-in-production"
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///inventory.db"
logging.basicConfig(level=logging.INFO)
db.init_app(app)


# Create User class in database
class User(UserMixin, db.Model):
    __tablename__ = "users"
    id = db.Column(Integer, primary_key=True)
    username = db.Column(String(50), unique=True, nullable=False)
    password_hash = db.Column(String(256), nullable=False)
    is_admin = db.Column(db.Boolean(), default=False)


# Create admin user (skip if exists)
with app.app_context():
    # build tables for all class models in same file
    db.create_all()
    # User class is defined locally in this file
    if db.session.query(User).filter_by(username="admin").first():
        logging.info("Admin user already exists, skipping creation")
    else:
        db.session.add(
            User(
                username="admin",
                password_hash=generate_password_hash("admin123"),
                is_admin=True,
            )
        )
        db.session.commit()


app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False


class ProductView(ModelView):
    column_list = [
        "id",
        "name",
        "price",
        "quantity",
        "date_updated",
    ]


class SupplierView(ModelView):
    column_list = [
        "id",
        "name",
        "date_updated",
    ]


# flask and flask-sqlalchemy initialization
admin = Admin(app, name="Inventory Resource Planner", url="/")
views = [
    ModelView(Product, db.session, name="Products"),
    ModelView(Supplier, db.session, name="Suppliers"),
]
admin.add_views(*views)


if __name__ == "__main__":
    app.run(debug=True)
