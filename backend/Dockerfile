# =====================================================
# Stage 1: Build do JAR com Maven + JDK 21
# =====================================================
FROM maven:3.9-eclipse-temurin-21-alpine AS build
WORKDIR /build

COPY pom.xml .
RUN mvn dependency:go-offline -B

COPY src ./src
RUN mvn clean package -DskipTests -B

# =====================================================
# Stage 2: Runtime enxuto com suporte a fontes p/ PDF
# =====================================================
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

RUN apk add --no-cache fontconfig ttf-dejavu curl \
    && mkdir -p /app/uploads/solicitacoes

COPY --from=build /build/target/*.jar /app/app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-Djava.awt.headless=true", "-jar", "/app/app.jar"]
