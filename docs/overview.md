# 1. Tổng quan dự án Lumo_BE

Tài liệu này cung cấp cái nhìn tổng quan về cấu trúc, kiến trúc và công nghệ được sử dụng trong dự án Lumo_BE.

## 🏗 Kiến trúc: Clean Architecture
Dự án được xây dựng theo mô hình **Clean Architecture** kết hợp với **DDD (Domain-Driven Design)**, chia làm 4 lớp chính:

```mermaid
graph TD
    subgraph Core ["Domain Layer - src/core"]
        Entities["Entities"]
        Interfaces["Interfaces/Ports"]
        ValueObjects["Value Objects"]
    end

    subgraph Application ["Application Layer - src/application"]
        UseCases["Use Cases"]
        DTOs["DTOs"]
    end

    subgraph Infrastructure ["Infrastructure Layer - src/infrastructure"]
        DB["TypeORM/Migrations"]
        ExternalServices["External Services"]
    end

    subgraph Presentation ["Presentation Layer - src/presentation"]
        Controllers["Controllers"]
        Guards["Guards/Filters"]
        Strategies["Passport Strategies"]
    end

    Presentation --> Application
    Application --> Core
    Infrastructure --> Core
    Presentation --> Infrastructure
```

### Chi tiết các lớp (Layers Detail):

**1. Core / Domain Layer (`src/core`)**
Đây là lớp trung tâm và quan trọng nhất, chứa các quy tắc nghiệp vụ cốt lõi của ứng dụng (Business Rules). Lớp này hoàn toàn **độc lập** và không phụ thuộc vào bất kỳ framework, database, hay thư viện bên ngoài nào (kể cả NestJS). Nó xoay quanh việc định hình các đối tượng cốt lõi:
- **Entities**: Lớp đại diện cho các đối tượng nghiệp vụ cốt lõi mạng lại trạng thái và định danh duy nhất (ví dụ: `User`, `Product`). Các logic thay đổi nội bộ của model được đặt trong class này.
- **Value Objects**: Các đối tượng mang giá trị nhưng không quan tâm đến định danh, đặc tính bất biến (ví dụ: `Address`, `Email`, `Money`).
- **Repository Interfaces**: Định nghĩa các "hợp đồng" (interface) cho việc lưu/đọc dữ liệu (ví dụ: `IUserRepository`). Việc các thao tác liên kết Database được viết ở file Interface giúp đảo ngược sự phụ thuộc (Dependency Inversion), và các layer khác chỉ quan tâm tới Interface, không quan tâm tới việc dùng TypeORM hay MongoDB.

**2. Application Layer (`src/application`)**
Lớp này chứa các quy tắc nghiệp vụ đặc thù của ứng dụng (Application Business Rules), chịu trách nhiệm điều phối công việc: nhận yêu cầu từ bên ngoài, gọi/thay đổi trạng thái ở lớp Core/Domain, và trả về kết quả.
- **Use Cases**: Tập hợp các hành động/lệnh cụ thể mà hệ thống đang vận hành (ví dụ: `RegisterUserUseCase`, `CheckoutOrderUseCase`). Mỗi Use Case thường tuân thủ quy tắc Single Responsibility Principle (SRP).
- **DTOs (Data Transfer Objects)**: Các Data class chuyên dùng để truyền tải dữ liệu giữa các layer. Định nghĩa input/output chuẩn cho Use Case để tách biệt hoàn toàn với Request/Response từ giao thức HTTP.

**3. Infrastructure Layer (`src/infrastructure`)**
Lớp chịu trách nhiệm giao tiếp với thế giới kỹ thuật bên ngoài: Database, API bên thứ 3, Caching (Redis), Filesystem, Message Broker... Chứa các đoạn code thực tế thực thi các Interface/Port được định nghĩa ở lớp Core.
- **ORM Entities**: Các file định nghĩa bảng/cột cho cơ sở dữ liệu (ví dụ: các class dùng hàm `@Entity()` của TypeORM).
- **Repository Implementations**: Lớp thực thi (implementation) viết bằng TypeORM, Mongoose... làm nhiệm vụ thực hiện giao tiếp dữ liệu Database để thỏa mãn Interface yêu cầu từ Core (ví dụ: `UserRepositoryImpl`).
- **External Services**: Nơi thực thi các logic liên quan kỹ thuật gửi Email (Nodemailer), mã hóa Password (Bcrypt), xử lý Token (JWT), hoặc thao tác đám mây.

**4. Presentation Layer (`src/presentation`)**
Lớp ngoài cùng, có nhiệm vụ tiếp nhận yêu cầu từ người dùng (HTTP Request, GraphQL, gRPC, WebSocket...) và định dạng kết quả trả lời (Reponse). Lớp này chỉ quan tâm tới giao thức giao tiếp và không chứa bất kỳ logic tính toán nghiệp vụ nào.
- **Controllers**: Nơi nhận Request từ Client, trích xuất dữ liệu, gọi đến Use Case (Application) tương ứng và gửi đi Response định dạng JSON.
- **Guards / Strategies**: Xử lý việc xác thực (Authentication) và phân quyền (Authorization) trước khi request trạm đến luồng xử lý bên trong.
- **Filters / Interceptors**: Xử lý format lỗi chung toàn cục toàn ứng dụng (Global Exception Handling) hoặc chặn lấy và format lại cấu trúc JSON trả về.
- **Decorators**: Các custom decorator để lấy thông tin người request tiện lợi hơn (ví dụ định nghĩa `@CurrentUser()`).

**5. Modules (`src/modules`)**
Lớp này theo sát khái niệm Modules của NestJS. Thư mục này giữ vai trò "Chất kết dính" (Wiring), nó đăng ký thiết lập các lớp kể trên thành Injectable và áp dụng hệ thống Dependency Injection (DI) để ứng dụng có thể có cái nhìn tổng quan kết nối được các phần tử lại với nhau.

> **📌 Quy tắc hướng phụ thuộc (The Dependency Rule):**
> Code ở các layer bên ngoài chỉ được phép phụ thuộc (import / tiêm vào) hướng vào các layer bên trong. Tuyệt đối không có chiều ngược lại.
> - `Presentation` ➡️ `Application` ➡️ `Core`.
> - `Infrastructure` ➡️ `Application` ➡️ `Core`.
> - Lớp **Core** không biết và không phụ thuộc vào thứ gì đang tồn tại ở bên ngoài nó!

---

## 🛠 Công nghệ (Technology Stack)
- **Framework**: NestJS (Node.js)
- **Ngôn ngữ**: TypeScript
- **Database**: MySQL 8.x
- **ORM**: TypeORM
- **Authentication**: Passport (JWT, Google OAuth, GitHub OAuth)
- **Validation**: Class Validator & Class Transformer
- **Documentation**: Swagger API

---

## 📂 Cấu trúc thư mục (Project Structure)
```text
src/
├── core/               # Lớp Domain chính
│   ├── entities/       # Các đối tượng nghiệp vụ
│   ├── repositories/   # Interface của repository
│   └── value-objects/  # Các đối tượng giá trị không đổi
├── application/        # Lớp logic xử lý
│   ├── use-cases/      # Luồng xử lý nghiệp vụ cụ thể
│   ├── dtos/           # Data Transfer Objects
│   └── ports/          # Interface cho các service bên ngoài
├── infrastructure/     # Triển khai hạ tầng kỹ thuật
│   ├── database/       # TypeORM entities & migrations
│   └── services/       # Triển khai các service (JWT, Hash...)
├── presentation/       # Lớp giao diện API
│   ├── controllers/    # API Endpoints
│   ├── guards/         # Bảo mật (JWT, Roles)
│   └── strategies/     # Chiến lược xác thực (Passport)
├── modules/            # Đóng gói logic theo Feature
└── main.ts             # Điểm khởi đầu ứng dụng
```

---

## 💾 Cơ sở dữ liệu (Database)
Hệ thống sử dụng **TypeORM Migrations** để quản lý Schema.
- Các entity nằm trong `src/infrastructure/database/entities`.
- Dữ liệu hiện tại bao gồm các bảng chính: `users`, `products` (scaffold)...

**Quy trình Flow chung (Data Flow):**

```mermaid
sequenceDiagram
    participant Client
    participant Controller as Presentation (Controller)
    participant UseCase as Application (Use Case)
    participant Core as Core (Repository Interface)
    participant Infra as Infrastructure (Repository Impl)
    participant DB as Database

    Client->>Controller: HTTP Request
    Controller->>UseCase: Chuyển dữ liệu (DTO) sang Use Case
    UseCase->>Core: Gọi Interface (tách biệt công nghệ)
    Note over Core, Infra: ⚠️ Dependency Inversion Principle
    Core->>Infra: Thực thi logic thực tế (TypeORM/Mongoose)
    Infra->>DB: Truy vấn (SQL/NoSQL)
    DB-->>Infra: Trả về dữ liệu thô
    Infra-->>Core: Trả Domain Entity về cho Core
    Core-->>UseCase: Kết quả xử lý Database
    UseCase-->>Controller: Dữ liệu đã định dạng (Response DTO)
    Controller-->>Client: HTTP Response (JSON)
```
