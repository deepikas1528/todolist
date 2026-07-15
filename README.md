# Opsboard Lite API

Simple RESTful API project for practicing API design, mocking, and documentation. The application combines task planning and inventory control in one lightweight API.

## Overview

- Purpose: manage team tasks and practical stock tracking in one small API.
- Style: RESTful JSON API.
- Storage: in-memory sample data.
- Authentication: none for this practice project.
- Documentation: README plus Postman collection only.

## Task Data Model

Each task contains:

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | string | yes | Server-generated task identifier |
| `title` | string | yes | Minimum 3 characters |
| `description` | string | no | Free-form details |
| `status` | string | yes | `todo`, `in_progress`, `done` |
| `priority` | string | yes | `low`, `medium`, `high`, `urgent` |
| `owner` | string | yes | Person responsible for the task |
| `labels` | array[string] | no | Tags like `api`, `ops`, `release` |
| `dueDate` | string | no | ISO date, example: `2026-07-25` |
| `createdAt` | string | yes | ISO date-time |
| `updatedAt` | string | yes | ISO date-time |

## Inventory Data Model

Each inventory item contains:

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | string | yes | Server-generated item identifier |
| `name` | string | yes | Minimum 2 characters |
| `description` | string | no | Short item details |
| `sku` | string | yes | Simple stock keeping unit |
| `quantity` | integer | yes | Non-negative stock count |
| `reorderLevel` | integer | yes | Restock warning threshold |
| `category` | string | yes | `office`, `electronics`, `kitchen`, `misc` |
| `location` | string | yes | Storage reference like `Shelf-A1` |
| `price` | number | yes | Non-negative item price |
| `createdAt` | string | yes | ISO date-time |
| `updatedAt` | string | yes | ISO date-time |

## Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `GET` | `/overview` | Combined task and stock summary |
| `GET` | `/tasks` | List all tasks |
| `GET` | `/tasks/:id` | Retrieve one task |
| `POST` | `/tasks` | Create a task |
| `PUT` | `/tasks/:id` | Replace a task |
| `PATCH` | `/tasks/:id` | Partially update a task |
| `DELETE` | `/tasks/:id` | Delete a task |
| `GET` | `/items` | List all inventory items |
| `GET` | `/items/:id` | Retrieve one inventory item |
| `POST` | `/items` | Create an inventory item |
| `PUT` | `/items/:id` | Replace an inventory item |
| `PATCH` | `/items/:id` | Partially update an inventory item |
| `POST` | `/items/:id/restock` | Increase item quantity by amount |
| `DELETE` | `/items/:id` | Delete an inventory item |

### Example: Create Task

Request:

```http
POST /tasks
Content-Type: application/json

{
  "title": "Review API draft",
  "description": "Check endpoints and payloads",
  "status": "todo",
  "priority": "high",
  "owner": "Deepika",
  "labels": ["api", "review"],
  "dueDate": "2026-07-25"
}
```

Response:

```json
{
  "data": {
    "id": "task-003",
    "title": "Review API draft",
    "description": "Check endpoints and payloads",
    "status": "todo",
    "priority": "high",
    "owner": "Deepika",
    "labels": ["api", "review"],
    "dueDate": "2026-07-25",
    "createdAt": "2026-07-14T12:00:00.000Z",
    "updatedAt": "2026-07-14T12:00:00.000Z"
  }
}
```

### Example: Create Inventory Item

Request:

```http
POST /items
Content-Type: application/json

{
  "name": "Desk Lamp",
  "description": "LED lamp for work desk",
  "sku": "LMP-310",
  "quantity": 12,
  "reorderLevel": 5,
  "category": "office",
  "location": "Shelf-A1",
  "price": 29.99
}
```

Response:

```json
{
  "data": {
    "id": "item-003",
    "name": "Desk Lamp",
    "description": "LED lamp for work desk",
    "sku": "LMP-310",
    "quantity": 12,
    "reorderLevel": 5,
    "category": "office",
    "location": "Shelf-A1",
    "price": 29.99,
    "createdAt": "2026-07-14T12:10:00.000Z",
    "updatedAt": "2026-07-14T12:10:00.000Z"
  }
}
```

## Status Codes and Errors

- `200 OK`: successful read or update.
- `201 Created`: task created successfully.
- `204 No Content`: task deleted successfully.
- `400 Bad Request`: validation failed.
- `404 Not Found`: task, item, or route not found.

## Quick Custom Endpoints

`GET /overview` returns one compact summary for dashboard-like usage:

```json
{
  "data": {
    "tasks": {
      "total": 2,
      "done": 1,
      "blocked": 0
    },
    "inventory": {
      "totalItems": 2,
      "lowStockCount": 0,
      "lowStockItemIds": []
    }
  }
}
```

`POST /items/:id/restock` increments stock with a positive integer amount:

```http
POST /items/item-002/restock
Content-Type: application/json

{
  "amount": 6
}
```

Error format:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request body is invalid",
    "details": [
      "title must be a string with at least 3 characters"
    ]
  }
}
```

## Running Locally

```bash
npm install
npm start
```

Then open:

- API base URL: `http://localhost:3000`

## Mocking with Postman

The Postman collection is included at `postman/task-api.postman_collection.json` and named Opsboard Lite API.

Import it into Postman to test the task and inventory endpoints locally or adapt it to a Postman mock server.