// POSTMAN / INSOMNIA TEST REQUESTS
// Base URL: http://localhost:5000 (or your configured port)

// ============================================
// 1. REGISTER DOCTOR
// ============================================
POST /api/auth/register/doctor
Content-Type: multipart/form-data

Form Data (Raw):
{
"email": "doctor@example.com",
"password": "SecurePass123",
"firstName": "John",
"lastName": "Doe",
"phoneNumber": "1234567890",
"gender": "male",
"yearsOfExperience": 10,
"specialization": "Cardiology",
"clinicAddress": "123 Medical Street, Hospital City",
"bio": "Expert cardiologist with 10+ years experience",
"ratePerSession": 100
}

Files to Attach:

- phdCertificate: (any .pdf or .doc file)
- idProof: (any .jpg or .png file)
- medicalLicense: (any .pdf or .doc file)
- profilePicture: (any .jpg or .png file)

Expected Response (201 Created):
{
"success": true,
"message": "Doctor registration successful. Waiting for admin approval.",
"data": {
"userId": "...",
"doctorId": "...",
"email": "doctor@example.com",
"status": "pending"
}
}

// ============================================
// 2. REGISTER PATIENT
// ============================================
POST /api/auth/register/patient
Content-Type: multipart/form-data

Form Data:
{
"email": "patient@example.com",
"password": "SecurePass123",
"firstName": "Jane",
"lastName": "Smith",
"age": 35,
"gender": "female",
"emergencyPhoneNumber": "9876543210",
"reasonForVisit": "Experiencing persistent chest pain and shortness of breath",
"drugAllergies": "Penicillin",
"currentMedications": "Aspirin, Metformin",
"smokingStatus": "no"
}

Optional Medical History:
{
"medicalHistory": {
"diabetes": true,
"hypertension": false,
"asthma": false,
"heartDisease": true,
"cancer": false,
"kidneyDisease": false,
"other": ""
},
"operations": "Appendectomy in 2015"
}

Files to Attach:

- profilePicture: (any .jpg or .png file)

Expected Response (201 Created):
{
"success": true,
"message": "Patient registration successful. Waiting for admin approval.",
"data": {
"userId": "...",
"patientId": "...",
"email": "patient@example.com",
"status": "approved"
}
}

// ============================================
// 3. LOGIN
// ============================================
POST /api/auth/login
Content-Type: application/json

{
"email": "patient@example.com",
"password": "SecurePass123"
}

Expected Response (200 OK):
{
"success": true,
"message": "Login successful",
"data": {
"token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
"user": {
"id": "...",
"email": "patient@example.com",
"role": "patient",
"status": "approved",
"profilePicture": "uploads/profilePicture/..."
},
"profile": {
"\_id": "...",
"userId": "...",
"firstName": "Jane",
"lastName": "Smith",
"age": 35,
...
}
}
}

// ============================================
// 4. TRY LOGIN AS PENDING DOCTOR (Should Fail)
// ============================================
POST /api/auth/login
Content-Type: application/json

{
"email": "doctor@example.com",
"password": "SecurePass123"
}

Expected Response (403 Forbidden):
{
"success": false,
"message": "Your account is pending approval.",
"status": "pending"
}
// Doctor needs admin approval before login is allowed

// ============================================
// VALIDATION ERROR EXAMPLES
// ============================================

// Missing Required Field
POST /api/auth/register/patient
{
"email": "test@example.com",
"password": "pass123"
// Missing firstName, lastName, age, etc.
}

Response (400 Bad Request):
{
"success": false,
"message": "Validation error",
"errors": [
{
"field": "firstName",
"message": "\"firstName\" is required"
},
{
"field": "lastName",
"message": "\"lastName\" is required"
}
...
]
}

// Invalid Email
{
"email": "not-an-email",
...
}

Response:
{
"success": false,
"message": "Validation error",
"errors": [
{
"field": "email",
"message": "\"email\" must be a valid email"
}
]
}

// Duplicate Email
POST /api/auth/register/patient
{
"email": "patient@example.com", // Already registered
...
}

Response (400 Bad Request):
{
"success": false,
"message": "Email is already registered"
}

// Missing Files
POST /api/auth/register/doctor
(Without attaching required files)

Response (400 Bad Request):
{
"success": false,
"message": "Required files are missing",
"missingFiles": ["phdCertificate", "idProof", "medicalLicense", "profilePicture"],
"uploadedFiles": []
}

// Invalid Phone Number
{
"phoneNumber": "123" // Less than 10 digits
}

Response:
{
"success": false,
"message": "Validation error",
"errors": [
{
"field": "phoneNumber",
"message": "\"phoneNumber\" must be a valid phone number"
}
]
}

// ============================================
// CURL EXAMPLES
// ============================================

// Patient Login
curl -X POST http://localhost:5000/api/auth/login \
 -H "Content-Type: application/json" \
 -d '{
"email": "patient@example.com",
"password": "SecurePass123"
}'

// Doctor Registration (simplified)
curl -X POST http://localhost:5000/api/auth/register/doctor \
 -F "email=doctor@test.com" \
 -F "password=Pass123456" \
 -F "firstName=John" \
 -F "lastName=Smith" \
 -F "phoneNumber=1234567890" \
 -F "gender=male" \
 -F "yearsOfExperience=5" \
 -F "specialization=Cardiology" \
 -F "clinicAddress=123 Main St" \
 -F "profilePicture=@/path/to/image.jpg" \
 -F "phdCertificate=@/path/to/cert.pdf" \
 -F "medicalLicense=@/path/to/license.pdf" \
 -F "idProof=@/path/to/id.jpg"

// ============================================
// CHECKLIST BEFORE TESTING
// ============================================
✓ MongoDB is running and MONGO_URI is in .env
✓ All dependencies installed (npm i)
✓ Server is running (npm start)
✓ Ports are not blocked
✓ File upload directories exist
✓ Sample files ready for upload (pdf, doc, jpg, png)
✓ Use Postman/Insomnia or curl commands above
