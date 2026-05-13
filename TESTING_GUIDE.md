# Box Bite Authentication System - Testing Guide

Comprehensive testing procedures for the Box Bite authentication system.

---

## 📋 Pre-Testing Checklist

- [ ] Node.js and npm installed
- [ ] Backend dependencies installed (`npm install`)
- [ ] Server running (`npm start`)
- [ ] Database initialized (`backend/data/boxbite.db`)
- [ ] All frontend files accessible
- [ ] Browser console open (F12) for debugging

---

## 🧪 Test Scenarios

### Module 1: Frontend Validation

#### Test 1.1: Customer Registration Form Validation
**Location**: http://localhost:5000/customer-register

**Test Cases**:

1. **Empty Fields**
   - Submit form without filling anything
   - Expected: All required field errors shown
   - ✅ Check each field has red border and error message

2. **Invalid Email**
   - Email: `notanemail`
   - Expected: Email error message
   - ✅ Message: "Please enter a valid email address"

3. **Weak Password**
   - Password: `123456`
   - Expected: Password error
   - ✅ Message: "Password must be 8+ chars..."

4. **Password Mismatch**
   - Password: `SecurePass123!`
   - Confirm: `DifferentPass123!`
   - Expected: Mismatch error
   - ✅ Message: "Passwords do not match"

5. **Invalid Phone**
   - Phone: `123`
   - Expected: Phone error
   - ✅ Message: "Please enter a valid phone number"

6. **Short Address**
   - Address: `123 Main`
   - Expected: Address error
   - ✅ Message: "Please enter a complete address"

7. **Unchecked Terms**
   - Fill form, uncheck terms, submit
   - Expected: Terms error
   - ✅ Submit button disabled or error shown

#### Test 1.2: Provider Registration Form Validation
**Location**: http://localhost:5000/provider-register

**Test Cases**:

1. **Missing Specialties**
   - Fill all fields but no specialty selection
   - Expected: Error message
   - ✅ Message: "Please select at least one specialty"

2. **Invalid Registration Number**
   - Registration Number: `AB`
   - Expected: Error shown
   - ✅ Length validation works

3. **All Validations**
   - Test same as Test 1.1 for applicable fields
   - ✅ All validations working

#### Test 1.3: Login Form Validation
**Location**: http://localhost:5000/login

**Test Cases**:

1. **Missing Credentials**
   - Submit empty form
   - Expected: Field errors
   - ✅ Both fields show errors

2. **Invalid Email**
   - Email: `plaintext`
   - Password: `AnyPass123!`
   - Expected: Email error
   - ✅ Error message shown

3. **Empty Password**
   - Email: `test@example.com`
   - Password: (empty)
   - Expected: Password error
   - ✅ Error shown

---

### Module 2: Registration Flow

#### Test 2.1: Customer Registration Success
**Location**: http://localhost:5000/customer-register

**Test Data**:
```
Name: Alice Johnson
Email: alice@boxbite.com
Phone: +1 (555) 123-4567
Address: 123 Main Street, Apt 4B, New York, NY 10001
Preferences: Vegetarian, Gluten-Free
Password: TestPass123!
Confirm: TestPass123!
```

**Expected Results**:
1. ✅ Form submits without errors
2. ✅ "Creating account..." message appears briefly
3. ✅ Success message: "Account created successfully!"
4. ✅ Auto-redirect to login page after 2 seconds
5. ✅ Database record created (check `backend/data/boxbite.db`)

**Verification**:
- Open browser DevTools → Application → LocalStorage (should be empty)
- Check network tab for POST request to `/api/auth/register`
- Response status: 201

#### Test 2.2: Customer Registration - Duplicate Email
**Test Data**:
```
Email: alice@boxbite.com (from Test 2.1)
```

**Expected Results**:
1. ✅ Error message: "Email already registered. Please try logging in."
2. ✅ No database record created
3. ✅ User stays on registration page

#### Test 2.3: Provider Registration Success
**Location**: http://localhost:5000/provider-register

**Test Data**:
```
Business Name: Fresh Farm Kitchen
Business Email: kitchen@freshfarm.com
Business Phone: +1 (555) 987-6543
Registration Number: CR-2024-123456
Kitchen Location: 456 Food Avenue, Suite 200, Brooklyn, NY 11201
Specialties: Indian, Vegan
Hygiene Certified: ✅ Checked
Availability: Mon-Fri 9AM-9PM, Sat-Sun 10AM-10PM
Owner Name: Bob Mitchell
Owner Phone: +1 (555) 111-2222
Password: TestPass123!
Confirm: TestPass123!
```

**Expected Results**:
1. ✅ Form submits successfully
2. ✅ Success message: "Provider account created successfully!"
3. ✅ Additional info: "Your account is pending verification"
4. ✅ Auto-redirect to login
5. ✅ Provider record created in database

#### Test 2.4: Provider Registration - Duplicate Registration Number
**Test Data**:
```
Registration Number: CR-2024-123456 (from Test 2.3)
```

**Expected Results**:
1. ✅ Error message: "Registration number already in use."
2. ✅ No duplicate record created

---

### Module 3: Login Flow

#### Test 3.1: Customer Login Success
**Test Data** (from Test 2.1):
```
Role: Customer
Email: alice@boxbite.com
Password: TestPass123!
Remember Me: ☑️ Checked
```

**Expected Results**:
1. ✅ Form submits without page refresh
2. ✅ "Signing in..." loader appears
3. ✅ Success message: "Login successful! Redirecting..."
4. ✅ Browser localStorage updated:
   - `authToken`: JWT token
   - `userRole`: "customer"
   - `userId`: User ID
   - `userName`: "Alice Johnson"
   - `userEmail`: "alice@boxbite.com"
5. ✅ Auto-redirect (to dashboard if exists, or shows success)

**Verification**:
- DevTools → Application → LocalStorage → check tokens stored
- Network tab → response includes `token`, `userId`, `role`
- Token is JWT (starts with `eyJ...`)

#### Test 3.2: Customer Login - Wrong Password
**Test Data**:
```
Email: alice@boxbite.com
Password: WrongPass123!
```

**Expected Results**:
1. ✅ Error message: "Invalid email or password"
2. ✅ No token stored in localStorage
3. ✅ User stays on login page
4. ✅ Database login_attempts record created (success=0)

#### Test 3.3: Customer Login - Non-existent Email
**Test Data**:
```
Email: nonexistent@example.com
Password: AnyPass123!
```

**Expected Results**:
1. ✅ Error message: "Invalid email or password" (no indication of which failed)
2. ✅ No token stored

#### Test 3.4: Provider Login Success
**Test Data** (from Test 2.3):
```
Role: Food Provider
Email: kitchen@freshfarm.com
Password: TestPass123!
```

**Expected Results**:
1. ✅ Login successful
2. ✅ localStorage includes `userRole`: "provider"
3. ✅ Response includes provider details
4. ✅ Successful login_attempts record created (success=1)

#### Test 3.5: Role Mismatch
**Test Data**:
```
Role: Food Provider
Email: alice@boxbite.com (customer email)
Password: TestPass123!
```

**Expected Results**:
1. ✅ Error message: "Invalid email or password"
2. ✅ No token issued
3. ✅ User must select correct role

#### Test 3.6: Rate Limiting
**Test Data**:
```
Email: alice@boxbite.com
Password: WrongPass123! (intentionally wrong)
```

**Steps**:
1. Submit login 5 times with wrong password
2. Try 6th time

**Expected Results**:
1. ✅ First 5 attempts: "Invalid email or password"
2. ✅ 6th attempt: "Too many login attempts. Please try again later."
3. ✅ Response includes `retryAfter` seconds
4. ✅ Login locked for 15 minutes

---

### Module 4: Protected Routes

#### Test 4.1: Get Profile (Authenticated)
**Prerequisites**:
- Logged in as customer (Test 3.1)

**Steps**:
```bash
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected Results**:
1. ✅ Status: 200
2. ✅ Response includes user data:
   - `id`, `fullname`, `email`, `phone`
   - `address`, `preferences`
   - `created_at`, `last_login`
3. ✅ Password hash NOT included

#### Test 4.2: Get Profile - Missing Token
**Steps**:
```bash
curl -X GET http://localhost:5000/api/auth/profile
```

**Expected Results**:
1. ✅ Status: 401
2. ✅ Message: "Access token required"

#### Test 4.3: Get Profile - Invalid Token
**Steps**:
```bash
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer invalid_token_here"
```

**Expected Results**:
1. ✅ Status: 403
2. ✅ Message: "Invalid access token"

#### Test 4.4: Get Profile - Expired Token
**Steps**:
1. Manually modify token in localStorage (add/remove characters)
2. Try to access /api/auth/profile

**Expected Results**:
1. ✅ Status: 403
2. ✅ Message: "Invalid access token"

#### Test 4.5: Logout
**Steps**:
```bash
curl -X POST http://localhost:5000/api/auth/logout \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected Results**:
1. ✅ Status: 200
2. ✅ Message: "Logged out successfully"
3. ✅ Frontend clears localStorage
4. ✅ User redirected to login page

---

### Module 5: Password Reset

#### Test 5.1: Request Password Reset
**Test Data**:
```
Email: alice@boxbite.com
Role: customer
```

**Steps**:
```bash
curl -X POST http://localhost:5000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@boxbite.com",
    "role": "customer"
  }'
```

**Expected Results**:
1. ✅ Status: 200
2. ✅ Message: "If email exists, password reset instructions have been sent."
3. ✅ `password_resets` table record created (check database)
4. ✅ Same message for non-existent emails (security)

#### Test 5.2: Query Non-existent Email
**Test Data**:
```
Email: doesnotexist@example.com
```

**Expected Results**:
1. ✅ Same success message (no info leak)
2. ✅ No database record created

---

### Module 6: Email Validation

#### Test 6.1: Verify Email Endpoint
**Steps**:
```bash
curl -X POST http://localhost:5000/api/auth/verify-email \
  -H "Content-Type: application/json" \
  -d '{
    "token": "verification_token_here"
  }'
```

**Expected Results**:
1. ✅ Status: 200
2. ✅ Message: "Email verified successfully"

---

### Module 7: Data Validation & Security

#### Test 7.1: XSS Prevention
**Test Data**:
```
Name: <script>alert('XSS')</script>
Email: test@example.com
```

**Expected Results**:
1. ✅ No alert appears
2. ✅ Script tags are escaped/sanitized
3. ✅ Database stores sanitized version

#### Test 7.2: SQL Injection Prevention
**Test Data**:
```
Email: admin' OR '1'='1
Password: ' OR '1'='1
```

**Expected Results**:
1. ✅ No unauthorized access
2. ✅ Error: "Invalid email or password"
3. ✅ Parameterized queries prevent injection

#### Test 7.3: Password Hash Verification
**Steps**:
1. Register with password: `SecurePass123!`
2. Check database for password_hash
3. Try to use the hash as password

**Expected Results**:
1. ✅ Hash is NOT the original password
2. ✅ Hash is bcrypt format (starts with `$2a$`)
3. ✅ Using hash as password fails login

---

### Module 8: Response Codes & Error Handling

#### Test 8.1: HTTP Status Codes
| Endpoint | Method | Status | Condition |
|----------|--------|--------|-----------|
| /api/auth/register | POST | 201 | Success |
| /api/auth/register | POST | 400 | Validation error |
| /api/auth/register | POST | 409 | Duplicate email |
| /api/auth/login | POST | 200 | Success |
| /api/auth/login | POST | 401 | Invalid credentials |
| /api/auth/login | POST | 429 | Rate limit exceeded |
| /api/auth/profile | GET | 200 | Valid token |
| /api/auth/profile | GET | 401 | Missing token |
| /api/auth/profile | GET | 403 | Invalid token |
| /api/nonexistent | ANY | 404 | Unknown route |

#### Test 8.2: Error Message Consistency
**Expected**: All errors return JSON with:
```json
{
  "success": false,
  "message": "Human-readable error message",
  "errors": {} // optional, for validation errors
}
```

---

### Module 9: Responsive Design

#### Test 9.1: Desktop View (1920px)
**Expected**:
- [ ] Layout displays properly
- [ ] Form is centered
- [ ] All text readable
- [ ] Images load correctly

#### Test 9.2: Tablet View (768px)
**Expected**:
- [ ] Responsive grid adjusts
- [ ] Touch-friendly buttons
- [ ] Form readable on smaller screen
- [ ] No horizontal scrolling

#### Test 9.3: Mobile View (375px)
**Expected**:
- [ ] Single column layout
- [ ] Large tap targets (44px minimum)
- [ ] Form inputs accessible
- [ ] No layout breaks

---

### Module 10: Browser Compatibility

Test on:
- [ ] Chrome/Edge (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Mobile browsers

**Expected**:
- ✅ Same functionality across browsers
- ✅ No console errors
- ✅ Styling consistent

---

## 📊 Test Results Summary

Create a spreadsheet or use this template:

| Test ID | Description | Status | Notes | Date |
|---------|-------------|--------|-------|------|
| 1.1 | Customer registration validation | ✅ | All fields validated | 2024-03-03 |
| 1.2 | Provider registration validation | ✅ | No issues | 2024-03-03 |
| 2.1 | Customer registration success | ✅ | Token stored | 2024-03-03 |
| 3.1 | Customer login success | ✅ | Redirect works | 2024-03-03 |
| ... | ... | ... | ... | ... |

---

## 🐛 Bug Report Template

When you find an issue:

```
**Title**: [Component] Brief Description
**Location**: Page/Route/API endpoint
**Steps to Reproduce**:
1. ...
2. ...
3. ...
**Expected**: What should happen
**Actual**: What actually happened
**Browser**: Chrome/Firefox/Safari
**Screenshots**: Attach if helpful
```

---

## ✅ Final Checklist

After all tests pass:

- [ ] All validations working
- [ ] Registration successful for both roles
- [ ] Login successful for both roles
- [ ] Protected routes require authentication
- [ ] Error messages clear and helpful
- [ ] No console errors
- [ ] Responsive on all screen sizes
- [ ] Security checks pass
- [ ] Rate limiting works
- [ ] Database properly storing data

---

## 📝 Notes

- Tests assume PORT=5000 (update if changed)
- Use fresh browser incognito window to avoid caching
- Clear localStorage between role tests if needed
- Check server logs for any errors
- JWT tokens expire after 30 days (configurable)

Enjoy thorough testing! 🧪✨
