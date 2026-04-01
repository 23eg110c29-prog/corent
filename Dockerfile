FROM maven:3.9.9-eclipse-temurin-17

WORKDIR /app

COPY . .

RUN mvn clean package -DskipTests

# Render uses PORT env variable
ENV PORT=8080

EXPOSE 8080

CMD ["sh", "-c", "java -jar target/ccrent-0.0.1-SNAPSHOT.jar --server.port=$PORT"]