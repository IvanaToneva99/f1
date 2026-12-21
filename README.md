# F1 Store

F1 магазин с Angular frontend и Spring Boot backend.

## Стартиране

Backend:

```bash
cd backend
./mvnw spring-boot:run
```

Frontend:

```bash
cd frontend
npm install
npx ng serve --host 127.0.0.1 --port 4200 --proxy-config proxy.conf.json
```

Магазин: http://127.0.0.1:4200/

Админ: http://127.0.0.1:4200/admin
