# Stage 1 — Notification System API Design

## Objective

The notification platform should allow students to receive real-time updates related to placements, events and results. The system should support fetching notifications, filtering notifications, marking them as read and delivering important updates efficiently.

## Core Actions

1. Fetch notifications for a student
2. Filter notifications by type
3. Mark a notification as read
4. Mark all notifications as read
5. Create notification
6. Send notification to multiple students
7. Support real-time notification delivery

## REST API Design

### 1. Fetch Notifications

GET /api/v1/notifications

Query Parameters:

- page
- limit
- notification_type
- is_read

Request Headers:

Authorization: Bearer token

Success Response:

{
  "success": true,
  "page": 1,
  "limit": 10,
  "notifications": [
    {
      "id": "uuid",
      "studentId": 1042,
      "notificationType": "Placement",
      "message": "Company hiring update",
      "isRead": false,
      "createdAt": "2026-04-22T17:50:00Z"
    }
  ]
}

### 2. Mark Single Notification As Read

PATCH /api/v1/notifications/:id/read

Success Response:

{
  "success": true,
  "message": "Notification marked as read"
}

### 3. Mark All Notifications As Read

PATCH /api/v1/notifications/read-all

Request Body:

{
  "studentId": 1042
}

Success Response:

{
  "success": true,
  "message": "All notifications marked as read"
}

### 4. Create Notification

POST /api/v1/notifications

Request Body:

{
  "studentIds": [1042, 1043],
  "notificationType": "Placement",
  "message": "New placement drive available"
}

Success Response:

{
  "success": true,
  "message": "Notification created successfully"
}

## Real-Time Mechanism

For real-time notification delivery, WebSocket or Server-Sent Events can be used.

When a new notification is created, the backend pushes the notification to connected student clients.

Example flow:

1. Student opens dashboard.
2. Frontend establishes socket connection.
3. Backend maps studentId to socketId.
4. When a notification is created, backend emits it to the relevant student.
5. Frontend updates notification list without page refresh.

---

# Stage 2 — Database Design

## Suggested Database

I suggest PostgreSQL because notifications are structured data and require strong consistency, filtering, ordering and indexing. A relational database works well for this use case because each notification belongs to a student and can be queried using studentId, type, read status and timestamp.

## Schema

### notifications table

```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id INT NOT NULL,
    notification_type VARCHAR(30) NOT NULL CHECK (
        notification_type IN ('Event', 'Result', 'Placement')
    ),
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);