#!/usr/bin/env python3

# file: models.py
# descr: SQLAlchemy models using Flask-SQLAlchemy

from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()
from sqlalchemy import Column, Integer, String, DateTime


class Product(db.Model):
    __tablename__ = "products"

    id = db.Column(Integer, primary_key=True, autoincrement=True)
    name = db.Column("Name", String)
    price = db.Column("Price", Integer)
    quantity = db.Column("Quantity", Integer)
    date_updated = db.Column("Last Update", DateTime)

    def __repr__(self):
        return f"Name: {self.name} Price: {self.price} Quantity: {self.quantity} Last_update: {self.date_updated}"


class Supplier(db.Model):
    __tablename__ = "suppliers"

    id = db.Column(Integer, primary_key=True, autoincrement=True)
    name = db.Column("Name", String)
    date_updated = db.Column("Last Update", DateTime)

    def __repr__(self):
        return f"Name: {self.name}"
