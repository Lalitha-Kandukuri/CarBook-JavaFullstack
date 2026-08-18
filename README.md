# Car Rental System - Spring Boot Microservices & React JS

This project is a microservices-based Car Rental System built using Spring Boot, React, and MySQL.

---

## How to Upload to your GitHub

Since the project has been initialized as a Git repository and all files are committed locally, follow these simple steps to upload it to your GitHub:

1. **Create a new Repository on GitHub:**
   - Go to [GitHub](https://github.com/) and create a new repository (do **not** initialize it with README, license, or `.gitignore` since we already have them).

2. **Link and Push your local repository:**
   - Open a terminal or Command Prompt in the project folder (`c:\Users\Sushm\OneDrive\Desktop\SpringBoot-Project\`) and run:
     ```bash
     # Add the link to your new GitHub repository (replace with your actual GitHub URL)
     git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
     
     # Rename default branch to main (recommended)
     git branch -M main
     
     # Push the code to GitHub
     git push -u origin main
     ```

---

## Deployment Guidelines

### 1. Backend Microservices Deployment
To deploy the backend services to a cloud server (AWS EC2, DigitalOcean, etc.):

- **Database Setup:** 
  - Ensure a MySQL instance is running on the hosting server on port `3309` (or update port configs in `application.yml` files to `3306` or your target host).
  
- **Build JAR files:**
  - Build executable jar files for all 5 services using Maven:
    ```bash
    .\apache-maven-3.9.6\bin\mvn.cmd clean package -DskipTests
    ```
  - This generates a `.jar` file in the `target/` directory of each sub-module:
    - `service-registry/target/service-registry-1.0.0.jar`
    - `api-gateway/target/api-gateway-1.0.0.jar`
    - `user-service/target/user-service-1.0.0.jar`
    - `car-service/target/car-service-1.0.0.jar`
    - `booking-service/target/booking-service-1.0.0.jar`

- **Run JARs:**
  - Launch each jar in sequence on your server using `java -jar <jar-name>.jar` (ensure correct JVM is installed).
  - Alternatively, containerize them using Docker by writing basic Dockerfiles.

### 2. Frontend React Deployment
The frontend Vite app can be built and hosted on static hosting sites (Vercel, Netlify) or an Nginx server:

- **Configure API Base URL:**
  - In production, update the `baseURL` inside `frontend/src/api.js` to point to your deployed **API Gateway URL** (e.g. `http://YOUR_SERVER_IP:8080`).

- **Generate Production Build:**
  - Run the build command inside the `frontend/` directory:
    ```bash
    npm run build
    ```
  - This compiles your JS/CSS assets and outputs them to the `frontend/dist/` folder.

- **Host the Dist folder:**
  - Drag and drop the `frontend/dist/` folder into **Netlify** or **Vercel** to host it for free in seconds!
