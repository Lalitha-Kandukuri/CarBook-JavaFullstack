Write-Host "==========================================================" -ForegroundColor Orange
Write-Host "   Starting Car Rental System Microservices & React JS" -ForegroundColor Orange
Write-Host "==========================================================" -ForegroundColor Orange

# 1. Service Registry (Eureka Server)
Write-Host "1. Starting Service Registry (Eureka Server) on port 8761..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", ".\apache-maven-3.9.6\bin\mvn.cmd -pl service-registry spring-boot:run"

# Wait for Eureka to startup
Write-Host "Waiting 10 seconds for Service Registry to boot up..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# 2. User Service
Write-Host "2. Starting User Service on port 8081..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", ".\apache-maven-3.9.6\bin\mvn.cmd -pl user-service spring-boot:run"

# 3. Car Service
Write-Host "3. Starting Car Service on port 8082..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", ".\apache-maven-3.9.6\bin\mvn.cmd -pl car-service spring-boot:run"

# 4. Booking Service
Write-Host "4. Starting Booking Service on port 8083..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", ".\apache-maven-3.9.6\bin\mvn.cmd -pl booking-service spring-boot:run"

# Wait for microservices to register with Eureka
Write-Host "Waiting 10 seconds for services to register with Eureka..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# 5. API Gateway
Write-Host "5. Starting API Gateway on port 8080..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", ".\apache-maven-3.9.6\bin\mvn.cmd -pl api-gateway spring-boot:run"

# 6. React Frontend
Write-Host "6. Starting React Frontend on port 3000..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev -- --port 3000"

Write-Host "==========================================================" -ForegroundColor Green
Write-Host "All services started in separate window processes!" -ForegroundColor Green
Write-Host "Access React Frontend:      http://localhost:3000" -ForegroundColor Green
Write-Host "Access Eureka Registry:     http://localhost:8761" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
