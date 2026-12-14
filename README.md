# Product Inventory Management System

A Java-based web application for managing product inventory. Built using Spring Boot, MySQL, HTML, CSS, and JavaScript.

## Technologies Used

- Java 21
- Spring Boot 3.5.16
- Maven
- Spring Data JPA
- Hibernate
- MySQL 8.4
- HTML5
- CSS3
- JavaScript
- Fetch API
- Swagger UI

## Features

1. Add new products.
2. View all products.
3. Search products by ID or name.
4. Update product details.
5. Delete products.
6. Check stock quantities.
7. Filter products by category.
8. Calculate total inventory value.

## Project Setup

### Prerequisites

- Java JDK 21
- MySQL Server 8.4
- Git (optional)

### 1. Clone the Repository
git clone https://github.com/sundaramtiwari7/Product-Inventory-Management.git
cd Product-Inventory-Management
### 2. Create the Database

Open MySQL Workbench and execute:

```sql
CREATE DATABASE product_inventory;
```

### 3. Configure Database Credentials

Set the following environment variables before running the application:

```text
DB_USERNAME=your_mysql_username
DB_PASSWORD=your_mysql_password
```

Do not commit actual database credentials to GitHub.

### 4. Run the Application

On Windows, open the project folder in the terminal and execute:

```powershell
.\mvnw.cmd spring-boot:run
```

### 5. Open the Application

Dashboard:

http://localhost:8080/

Swagger UI:

http://localhost:8080/swagger-ui/index.html

## Project Structure

```text
Product-Inventory-Management/
├── src/
│   └── main/
│       ├── java/com/inventory/
│       │   ├── controller/
│       │   ├── service/
│       │   ├── repository/
│       │   ├── model/
│       │   ├── exception/
│       │   ├── config/
│       │   └── InventoryApplication.java
│       └── resources/
│           ├── static/
│           │   ├── css/
│           │   ├── js/
│           │   └── index.html
│           └── application.properties
├── .mvn/
├── mvnw
├── mvnw.cmd
├── pom.xml
└── README.md
```

## Database

The application uses MySQL to store product information. Spring Data JPA and Hibernate handle database operations and table management.

## Author

Developed as an MCA mini-project for Java Software Development.