# Inventory Management

A Python inventory management application using SQLAlchemy ORM, SQLite, and a Flask REST API, with a standalone browser-based inventory demo.

## Overview

The application stores inventory records using SQLAlchemy and SQLite and exposes product data through a Flask REST API.

The repository also includes an independent browser demo for inventory and supplier management.

## Features

- Store product records using SQLAlchemy ORM.
- Retrieve product details by ID.
- List all products through JSON endpoints.
- Add new products through the REST API.
- Convert product prices into cents for database storage.
- Export database records to a CSV backup.
- Standalone browser-based inventory and supplier management demo.

## Technologies

- Python
- Flask
- SQLAlchemy
- SQLite
- JavaScript
- HTML5
- CSS
- CSV and File I/O

## Installation

Install the dependencies:

```bash
pip install -r requirements.txt
```

## Run the Flask REST API

```bash
python3 flask_rest_api.py
```

The API runs locally at:

```text
http://127.0.0.1:5000
```

## API Endpoints

| Method | Endpoint         | Description              |
| ------ | ---------------- | ------------------------ |
| GET    | `/products`      | Retrieve all products    |
| GET    | `/products/<id>` | Retrieve a product by ID |
| POST   | `/products`      | Add a new product        |
| POST   | `/backup`        | Create a CSV backup      |

## Data Model

The `Product` model contains:

- `id` — Automatically generated primary key.
- `product_name` — Product name.
- `product_quantity` — Available quantity.
- `product_price` — Price stored in cents.
- `date_updated` — Last update date.

## Project Structure

```text
SQLAlchemy-Inventory/
├── flask_rest_api.py
├── models.py
├── requirements.txt
├── README.md
└── web/
    ├── index.html
    └── static/
        ├── css/
        │   └── styles.css
        └── js/
            └── inventory-demo.js
```

## Standalone Browser Demo

The `web/` directory contains an independent frontend demo. It uses sample data and browser storage and is not connected to the Flask REST API.

## Contributing

Please see [CONTRIBUTING.md](https://github.com/gutiluis/.github/blob/main/CONTRIBUTING.md) for contribution guidelines.

## Code of Conduct

Please review our [Code of Conduct](https://github.com/gutiluis/.github/blob/main/CODE_OF_CONDUCT.md).

## Security Policy

Please review our [Security Policy](https://github.com/gutiluis/.github/blob/main/SECURITY.md).

## License

[MIT License](LICENSE)
