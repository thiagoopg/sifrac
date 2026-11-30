# =====================================================================
# Dockerfile Unificado (Frontend Vue 3 + Backend Spring Boot + LDAP Demo)
# Ideal para deploy gratuito em 1 clique no Render.com ou Railway
# =====================================================================

# Stage 1: Build do Frontend (Vue 3 + Vite)
FROM node:22-alpine AS frontend-build
WORKDIR /frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# Stage 2: Build do Backend (Spring Boot + Frontend estático embutido)
FROM maven:3.9-eclipse-temurin-21-alpine AS backend-build
WORKDIR /build

COPY backend/pom.xml ./
RUN mvn dependency:go-offline -B

COPY backend/src ./src
COPY --from=frontend-build /frontend/dist ./src/main/resources/static

RUN mvn clean package -DskipTests -B

# Stage 3: Runtime enxuto otimizado para planos de 512MB RAM (Render Free)
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

RUN apk add --no-cache fontconfig ttf-dejavu curl \
    && mkdir -p /app/uploads/solicitacoes /tmp

COPY --from=backend-build /build/target/*.jar /app/app.jar

ENV SPRING_PROFILES_ACTIVE=cloud
ENV JAVA_TOOL_OPTIONS="-Xmx320m -Xms128m -XX:+UseSerialGC -Djava.awt.headless=true"

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
