# Box Bite API Documentation

Complete API reference for Box Bite food subscription service.

---

## 📋 Table of Contents

1. [Authentication](#authentication)
2. [Base URL](#base-url)
3. [Request/Response Format](#requestresponse-format)
4. [Error Handling](#error-handling)
5. [Endpoints](#endpoints)
   - [Health Check](#health-check)
   - [Subscriptions](#subscriptions)
   - [Payments](#payments)
   - [Contact](#contact)
   - [Admin](#admin)
6. [Error Codes](#error-codes)
7. [Examples](#examples)

---

## Authentication

Currently, no authentication is required. Implement JWT or OAuth for production.

---

## Base URL

```
http://localhost:3000
```

For production, replace with your deployed domain:
```
https://api.boxbite.com
```

---

## Request/Response Format

All requests and responses use **JSON** format with the following conventions:

### Request Headers
```
Content-Type: application/json
Accept: application/json
```

### Response Format
```json
{
    "success": true/false,
    "message": "Human-readable message",
    "data": {...}
}
```

---

## Error Handling

All errors follow a consistent format:

```json
{
    "success": false,
    "message": "Error description",
    "error": "ERROR_CODE",
    "details": {...}
}
```

---

## Endpoints

### Health Check

#### GET /api/health

Check if the API is running.

**Response:**
```json
{
    "success": true,
    "message": "API is running",
    "timestamp": "2025-03-14T10:30:00.000Z"
}
```

---

### Subscriptions

#### POST /api/subscribe - Create Subscription

Create a new subscription for a customer.

**Request:**
```bash
curl -X POST http://localhost:3000/api/subscribe \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "phone": "+919876543210",
    "address": "123 Main St, City, Country",
    "selectedPlan": "Family",
    "startDate": "2025-03-15",
    "meals": [
        {"id": 1, "name": "Butter Chicken", "type": "non-veg", "price": 250},
        {"id": 3, "name": "Paneer Tikka", "type": "vegetarian", "price": 280}
    ],
    "terms": true
  }'
```

**Parameters:**
| Parameter | Type | Description | Required |
|-----------|------|-------------|----------|
| fullName | string | Customer name (min 2 chars) | ✓ |
| email | string | Valid email address | ✓ |
| phone | string | Valid phone number | ✓ |
| address | string | Delivery address (min 10 chars) | ✓ |
| selectedPlan | string | Plan: "Starter", "Family", or "Premium" | ✓ |
| startDate | string | Format: YYYY-MM-DD (not in past) | ✓ |
| meals | array | Array of meal objects | ✗ |
| terms | boolean | Must be true | ✓ |

**Response (201 Created):**
```json
{
    "success": true,
    "message": "Subscription created successfully!",
    "subscriptionId": "SUB-1710403800000-5a2b",
    "data": {
        "id": "SUB-1710403800000-5a2b",
        "fullName": "John Doe",
        "email": "john@example.com",
        "phone": "+919876543210",
        "address": "123 Main St, City, Country",
        "selectedPlan": "Family",
        "startDate": "2025-03-15",
        "createdAt": "2025-03-14T10:30:00.000Z",
        "status": "active",
        "meals": [...]
    }
}
```

**Error Response (400 Bad Request):**
```json
{
    "success": false,
    "message": "Validation failed",
    "error": "VALIDATION_ERROR",
    "details": {
        "email": "Invalid email format",
        "phone": "Invalid phone number"
    }
}
```

**Error Response (409 Conflict):**
```json
{
    "success": false,
    "message": "Email already exists",
    "error": "EMAIL_EXISTS"
}
```

---

#### GET /api/subscription/:id - Get Subscription

Retrieve a specific subscription by ID.

**Request:**
```bash
curl http://localhost:3000/api/subscription/SUB-1710403800000-5a2b
```

**Response:**
```json
{
    "success": true,
    "data": {
        "id": "SUB-1710403800000-5a2b",
        "fullName": "John Doe",
        "email": "john@example.com",
        "selectedPlan": "Family",
        "status": "active",
        "totalPrice": 5999,
        "nextBillingDate": "2025-04-15",
        "createdAt": "2025-03-14T10:30:00.000Z"
    }
}
```

**Error Response (404 Not Found):**
```json
{
    "success": false,
    "message": "Subscription not found",
    "error": "NOT_FOUND"
}
```

---

#### PUT /api/subscription/:id - Update Subscription

Update an existing subscription.

**Request:**
```bash
curl -X PUT http://localhost:3000/api/subscription/SUB-1710403800000-5a2b \
  -H "Content-Type: application/json" \
  -d '{
    "selectedPlan": "Premium",
    "address": "456 New St, New City",
    "meals": [...]
  }'
```

**Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| selectedPlan | string | New plan choice |
| address | string | Updated address |
| meals | array | Updated meal selection |

**Response:**
```json
{
    "success": true,
    "message": "Subscription updated successfully",
    "data": {
        "id": "SUB-1710403800000-5a2b",
        "selectedPlan": "Premium",
        "address": "456 New St, New City",
        "updatedAt": "2025-03-14T11:00:00.000Z"
    }
}
```

---

#### POST /api/subscription/:id/cancel - Cancel Subscription

Cancel an active subscription.

**Request:**
```bash
curl -X POST http://localhost:3000/api/subscription/SUB-1710403800000-5a2b/cancel
```

**Response:**
```json
{
    "success": true,
    "message": "Subscription cancelled successfully",
    "data": {
        "id": "SUB-1710403800000-5a2b",
        "status": "cancelled",
        "cancelledAt": "2025-03-14T11:15:00.000Z"
    }
}
```

---

### Payments

#### POST /api/payment/process - Process Payment

Process a payment for a subscription (mock implementation).

**Request:**
```bash
curl -X POST http://localhost:3000/api/payment/process \
  -H "Content-Type: application/json" \
  -d '{
    "subscriptionId": "SUB-1710403800000-5a2b",
    "amount": 5999,
    "cardNumber": "4111111111111111",
    "cardExpiry": "12/25",
    "cardCVV": "123"
  }'
```

**Parameters:**
| Parameter | Type | Description | Required |
|-----------|------|-------------|----------|
| subscriptionId | string | Valid subscription ID | ✓ |
| amount | number | Amount in rupees | ✓ |
| cardNumber | string | Card number | ✓ |
| cardExpiry | string | Format: MM/YY | ✓ |
| cardCVV | string | 3-digit CVV | ✓ |

**Response (95% success rate in mock):**
```json
{
    "success": true,
    "message": "Payment processed successfully",
    "transactionId": "TXN-1710403800000-9x3k",
    "data": {
        "transactionId": "TXN-1710403800000-9x3k",
        "subscriptionId": "SUB-1710403800000-5a2b",
        "amount": 5999,
        "status": "completed",
        "timestamp": "2025-03-14T11:30:00.000Z",
        "nextBillingDate": "2025-04-15"
    }
}
```

**Error Response (5% failure rate in mock):**
```json
{
    "success": false,
    "message": "Payment failed",
    "error": "PAYMENT_FAILED",
    "transactionId": "TXN-1710403800000-9x3k"
}
```

---

### Contact

#### POST /api/contact - Send Contact Message

Send a message through the contact form.

**Request:**
```bash
curl -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "email": "jane@example.com",
    "subject": "Query about meal options",
    "message": "Are gluten-free meals available?"
  }'
```

**Parameters:**
| Parameter | Type | Description | Required |
|-----------|------|-------------|----------|
| name | string | Sender name | ✓ |
| email | string | Valid email | ✓ |
| subject | string | Message subject | ✓ |
| message | string | Message content | ✓ |

**Response:**
```json
{
    "success": true,
    "message": "Message received successfully!",
    "data": {
        "id": "MSG-1710403800000-2j5k",
        "name": "Jane Smith",
        "email": "jane@example.com",
        "subject": "Query about meal options",
        "timestamp": "2025-03-14T11:45:00.000Z"
    }
}
```

---

### Admin

#### GET /api/admin/subscriptions - Get All Subscriptions

Retrieve all customer subscriptions (admin endpoint).

**Request:**
```bash
curl http://localhost:3000/api/admin/subscriptions
```

**Response:**
```json
{
    "success": true,
    "count": 15,
    "data": [
        {
            "id": "SUB-1710403800000-5a2b",
            "fullName": "John Doe",
            "email": "john@example.com",
            "selectedPlan": "Family",
            "status": "active",
            "createdAt": "2025-03-14T10:30:00.000Z",
            "totalPrice": 5999
        },
        {...},
        {...}
    ]
}
```

---

#### GET /api/admin/statistics - Get Statistics

Retrieve aggregated subscription statistics (admin endpoint).

**Request:**
```bash
curl http://localhost:3000/api/admin/statistics
```

**Response:**
```json
{
    "success": true,
    "data": {
        "totalSubscriptions": 15,
        "activeSubscriptions": 12,
        "cancelledSubscriptions": 3,
        "planDistribution": {
            "Starter": 5,
            "Family": 7,
            "Premium": 3
        },
        "totalRevenue": 89985,
        "averageMonthlyValue": 5999,
        "latestSubscription": "2025-03-14T11:50:00.000Z"
    }
}
```

---

## Error Codes

| Code | HTTP | Description |
|------|------|-------------|
| VALIDATION_ERROR | 400 | Input validation failed |
| EMAIL_EXISTS | 409 | Email already registered |
| NOT_FOUND | 404 | Resource not found |
| INVALID_PLAN | 400 | Invalid subscription plan |
| PAST_DATE | 400 | Start date is in the past |
| PAYMENT_FAILED | 400 | Payment processing failed |
| INTERNAL_ERROR | 500 | Server error |

---

## Rate Limiting

Recommended rate limits for production:
- 100 requests per minute per IP
- 10 subscription creations per hour per IP
- 5 payment attempts per subscription per hour

---

## Examples

### Complete Subscription Flow

```bash
# 1. Create subscription
curl -X POST http://localhost:3000/api/subscribe \
  -H "Content-Type: application/json" \
  -d '...' > response.json

# Extract subscription ID
SUBSCRIPTION_ID=$(jq -r '.subscriptionId' response.json)

# 2. Process payment
curl -X POST http://localhost:3000/api/payment/process \
  -H "Content-Type: application/json" \
  -d "{
    \"subscriptionId\": \"$SUBSCRIPTION_ID\",
    \"amount\": 5999,
    \"cardNumber\": \"4111111111111111\",
    \"cardExpiry\": \"12/25\",
    \"cardCVV\": \"123\"
  }"

# 3. Verify subscription
curl http://localhost:3000/api/subscription/$SUBSCRIPTION_ID
```

### Admin Dashboard

```bash
# Get all subscriptions
curl http://localhost:3000/api/admin/subscriptions | jq '.data | length'

# Get statistics
curl http://localhost:3000/api/admin/statistics | jq '.data'

# Get specific subscription
curl http://localhost:3000/api/subscription/SUB-xxxxx | jq '.data'
```

---

## Testing with Postman

1. Import the `postman-collection.json` file
2. Create a new environment with:
   - `base_url`: `http://localhost:3000`
   - `subscription_id`: Generated from create subscription response
3. Run collection with the environment
4. All endpoints will be automatically tested

---

## API Response Times

Expected response times:
- Health check: < 10ms
- Create subscription: 50-100ms
- Get subscriptions: 100-200ms
- Process payment: 200-500ms (mock delay)
- Admin statistics: 100-300ms

---

## Pagination

Currently, all list endpoints return all results. For production, implement pagination:

```json
{
    "success": true,
    "data": [...],
    "pagination": {
        "page": 1,
        "limit": 20,
        "total": 150,
        "pages": 8
    }
}
```

---

## Future Enhancements

- [ ] JWT authentication
- [ ] Real payment gateway integration
- [ ] Webhook support
- [ ] GraphQL API
- [ ] Rate limiting
- [ ] Request logging
- [ ] Advanced filtering
- [ ] Pagination support

---

## Support

For API issues or questions:
1. Check this documentation
2. Review error codes section
3. Check server logs
4. Create a GitHub issue

---

**Last Updated:** March 14, 2025
**API Version:** 1.0.0
