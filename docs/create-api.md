# 3. Hướng dẫn tạo API mới

Tài liệu này hướng dẫn các bước để thêm một API mới vào dự án Lumo_BE theo đúng kiến trúc Clean Architecture.

---

## 🛠 Trường hợp 1: Đã có sẵn File và Model (Thêm Endpoint mới)
Giả sử bạn muốn thêm API `GET /users/profile` vào module `User` đã có sẵn.

1. **DTOs**: Tạo `GetUserProfileDto` (nếu cần) trong `src/application/dtos/user/`. Nhớ thêm `@ApiProperty()` cho các properties để hiển thị tài liệu.
2. **Use Case**:
   - Tạo file `get-user-profile.use-case.ts` trong `src/application/use-cases/user/`.
   - Implement logic lấy dữ liệu từ `UserRepository`.
3. **Controller**:
   - Mở `src/presentation/controllers/user.controller.ts`.
   - Thêm phương thức `@Get('profile')` và gọi Use Case tương ứng.
   - Thêm các Decorator của Swagger: `@ApiOperation({ summary: '...' })`, `@ApiResponse()`, và `@ApiBearerAuth()` nếu cần.
4. **Module**: Đảm bảo Use Case mới được đăng ký trong phần `providers` của `UserModule`.

---

## 🚀 Trường hợp 2: Tạo mới hoàn toàn (Feature mới)
Giả sử bạn muốn tạo module `Product` từ con số 0.

### Bước 1: Core Domain (src/core)
1. **Entity**: Tạo `product.entity.ts` trong `src/core/entities/`. 
   - Kế thừa `BaseEntity`.
   - Định nghĩa các thuộc tính nghiệp vụ (name, price, stock...).
2. **Repository Interface**: Tạo `product.repository.interface.ts` trong `src/core/repositories/`.
   - Định nghĩa các phương thức cần thiết (save, findById, delete...).

### Bước 2: Infrastructure (src/infrastructure)
1. **ORM Entity**: Tạo `product.orm-entity.ts` trong `src/infrastructure/database/entities/`.
   - Sử dụng `@Entity()`, `@Column()` của TypeORM.
   - Map các thuộc tính từ Core Entity sang Database Columns.
2. **Repository Implementation**: Tạo `product-typeorm.repository.ts` trong `src/infrastructure/database/repositories/`.
   - Triển khai interface đã định nghĩa ở Bước 1 bằng TypeORM Repository.
3. **Database Migration**:
   - Chạy lệnh để generate file migration tự động:
     ```bash
     npm run migration:generate -- name=CreateProductTable
     ```
   - Kiểm tra file trong `src/infrastructure/database/migrations/`.
   - Chạy migration để cập nhật database:
     ```bash
     npm run migration:run
     ```

### Bước 3: Application (src/application)
1. **DTOs**: Tạo các file request/response DTO trong `src/application/dtos/product/`.
   - **Swagger Config:** Bắt buộc sử dụng `@ApiProperty({ description: '...', example: '...' })` cho tất cả các thuộc tính trong DTO để hiển thị lên tài liệu OpenAPI.
   - Kết hợp mô tả Swagger với các decorator validation của `class-validator` (như `@IsString()`, `@IsNotEmpty()`).
2. **Use Cases**: Tạo các luồng xử lý (Create, Get, List...) trong `src/application/use-cases/product/`.

### Bước 4: Presentation & Module (src/presentation & src/modules)
1. **Controller**: Tạo `product.controller.ts` trong `src/presentation/controllers/`.
   - Tiêm (Inject) các Use Cases vào constructor.
   - Định nghĩa các Route `@Post()`, `@Get()`, `@Put()`, `@Delete()`.
   - **Swagger Config:** 
     - Gắn `@ApiTags('Products')` lên đầu class Controller để nhóm các API lại trên UI.
     - Dùng `@ApiOperation({ summary: 'Tạo sản phẩm mới' })` để mô tả mục đích của route.
     - Dùng `@ApiBearerAuth()` nếu Route này yêu cầu xác thực người dùng.
     - Cấu hình format kết quả trả về bằng các decorator: `@ApiOkResponse({ type: ProductDto })`, `@ApiCreatedResponse()`, `@ApiBadRequestResponse()`, v.v...
2. **Module**: Tạo `product.module.ts` trong `src/modules/product/`.
   - Đăng ký Controller và các Providers (Use Cases, Repository).
3. **App Module**: Import `ProductModule` vào `src/app.module.ts`.

---

## 🗺 Sơ đồ luồng triển khai (Flow Diagram)

```mermaid
graph TD
    Start["Bắt đầu"] --> Core["1. Tạo Core Entity & Repository Interface"]
    Core --> Infra["2. Tạo ORM Entity & Implementation"]
    Infra --> Migration["3. Chạy Migration: Generate -> Run"]
    Migration --> App["4. Tạo DTOs & Use Cases"]
    App --> Pres["5. Tạo Controller & Module"]
    Pres --> Reg["6. Đăng ký vào AppModule"]
    Reg --> End["Hoàn tất API"]

    style Start fill:#f9f,stroke:#333,stroke-width:2px
    style End fill:#bbf,stroke:#333,stroke-width:2px
```

### Chi tiết luồng dữ liệu (Data Flow Sequence)
Dưới đây là sơ đồ chi tiết cách các lớp tương tác khi có một Request gửi đến API:

```mermaid
sequenceDiagram
    participant Client
    participant Controller
    participant UseCase
    participant RepoInterface as IRepository (Core)
    participant RepoImpl as TypeORM Repository (Infra)
    participant DB as MySQL

    Client->>Controller: Request (DTO)
    Controller->>UseCase: execute(dto)
    UseCase->>RepoInterface: find/save/delete
    Note over RepoInterface, RepoImpl: Dependency Injection handles mapping
    RepoInterface->>RepoImpl: calls implementation
    RepoImpl->>DB: SQL Query
    DB-->>RepoImpl: Result
    RepoImpl-->>RepoInterface: Domain Entity
    RepoInterface-->>UseCase: Domain Entity
    UseCase-->>Controller: Response DTO
    Controller-->>Client: 200/201 OK
```

## 💡 Lưu ý quan trọng
- Luôn sử dụng **Dependency Injection (DI)** thông qua `INJECTION_TOKENS`.
- Mọi exception nghiệp vụ nên ném ra từ **Core/Application** (ví dụ: `NotFoundException`).
- Luôn kiểm tra quyền truy cập bằng `@UseGuards(JwtAuthGuard, RolesGuard)` và `@Roles(...)`.
