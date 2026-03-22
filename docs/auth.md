# 2. Luồng Authentication (Xác thực)

Dự án sử dụng cơ chế **JWT (JSON Web Token)** kết hợp với **Passport.js** để quản lý xác thực và phân quyền.

## 🔑 Quy trình đăng nhập (Login Flow)

Khi người dùng đăng nhập, hệ thống thực hiện các bước sau:

1. **Client**: Gửi `email` và `password` tới `POST /auth/login`.
2. **Auth Controller**: Nhận request và gọi `LoginUseCase`.
3. **Login Use Case**:
   - Truy vấn người dùng từ `UserRepository`.
   - So sánh mật khẩu băm (bcrypt) qua `PasswordHasher`.
   - Nếu hợp lệ, sinh cặp **AccessToken** và **RefreshToken** từ `TokenService`.
4. **Client**: Nhận được chuỗi Token và lưu trữ (thường là trong LocalStorage hoặc Cookie).

```mermaid
sequenceDiagram
    participant Client
    participant Controller as AuthController
    participant UseCase as LoginUseCase
    participant Repo as UserRepository
    participant Hasher as PasswordHasher
    participant JWT as JwtTokenService

    Client->>Controller: POST /auth/login (email, password)
    Controller->>UseCase: execute(loginDto)
    UseCase->>Repo: findByEmail(email)
    Repo-->>UseCase: User Entity
    UseCase->>Hasher: compare(raw, hashed)
    Hasher-->>UseCase: true
    par Generate Tokens
        UseCase->>JWT: generateAccessToken(payload)
        JWT-->>UseCase: token_string
    and
        UseCase->>JWT: generateRefreshToken(payload)
        JWT-->>UseCase: refresh_token_string
    end
    UseCase-->>Controller: TokenResponseDto
    Controller-->>Client: 200 OK (AccessToken, RefreshToken)
```

---

## 🛡️ Bảo vệ API (JWT Guards)

Hệ thống sử dụng `JwtAuthGuard` để bảo vệ các tuyến đường (routes).

- **Public Routes**: Được đánh dấu bằng decorator `@Public()`.
- **Private Routes**: Mặc định yêu cầu Header `Authorization: Bearer <AccessToken>`.

**Quy trình xác thực Token:**

1. `JwtAuthGuard` trích xuất token từ Header.
2. `JwtStrategy` kiểm tra tính hợp lệ của chữ ký (Signature) bằng `JWT_SECRET`.
3. Nếu hợp lệ, thông tin `payload` của JWT sẽ được gán vào `req.user`.

```mermaid
sequenceDiagram
    participant Client
    participant Guard as JwtAuthGuard
    participant Strategy as JwtStrategy
    participant Passport as Passport-JWT
    participant Req as Request Object

    Client->>Guard: Request with Bearer Token
    Guard->>Guard: Check if @Public()
    Note right of Guard: If NOT Public
    Guard->>Strategy: Passport.authenticate('jwt')
    Strategy->>Passport: Extract token & Verify signature
    Passport-->>Strategy: Decoded Payload
    Strategy->>Strategy: validate(payload)
    Strategy-->>Guard: Success
    Guard->>Req: Assign payload to req.user
    Guard-->>Client: Continue to Controller
```

---

## 💎 Chi tiết về JWT (Deep Dive)

### 1. Cấu hình Token (trong `.env`)

- `JWT_SECRET`: Khóa bí mật dùng để ký Access Token.
- `JWT_EXPIRATION`: Thời gian sống của Access Token (15m).
- `JWT_REFRESH_SECRET`: Khóa bí mật cho Refresh Token.
- `JWT_REFRESH_EXPIRATION`: Thời gian sống của Refresh Token (7d).

### 2. Payload của Token

```json
{
  "sub": "uuid-của-user",
  "email": "user@example.com",
  "role": "USER",
  "iat": 1710000000,
  "exp": 1710000900
}
```

### 3. Cơ chế Refresh Token

Khi Access Token hết hạn (401), Client gọi `POST /auth/refresh` bằng `refreshToken`.

- Hệ thống kiểm tra `refreshToken` có hợp lệ không.
- Nếu hợp lệ, cấp phát một cặp Access/Refresh Token mới (Rotation) để tăng tính bảo mật.
