## Глава 4. Transaction и Kafka

Из каталога account выполните `docker compose up -d --wait`. Основной файл находится в docker/docker-compose.yaml. Прежняя команда из account работает через include. При первом запуске PostgreSQL создаёт account-db и выполняет docker/sql/init.sql для создания transaction-db. Если том уже существовал, выполните один раз из account следующую команду. Она безопасна и при наличии обеих баз.

```powershell
docker compose exec -T postgres psql -U postgres -f /docker-entrypoint-initdb.d/init.sql
```

Запустите `yarn start:dev` отдельно в account, auth и transaction. У каждого приложения собственный .env. Для новой установки скопируйте .env.example также в account/docker/.env. Параметры подключения к PostgreSQL и Redis в двух конфигурациях Account должны совпадать. Используйте отдельный топик для каждого события и разные группы потребителей. Брокер доступен на 127.0.0.1:29092.

- [Swagger Transaction](http://localhost:9002/api/transaction/docs)
- [Kafka UI](http://localhost:29093)
- [Redis Commander](http://localhost:29094)

Создайте два тестовых профиля. Получите их UUID через GET /api/account/v1/user. Отправьте на POST /api/transaction/v1 сначала пополнение, затем перевод, заменив значения UUID. Сумма задаётся строкой в копейках. Для отдельного списания используйте WITHDRAWL, как в книге.

```json
{"userId":"UUID-1","amount":"10000","transactionType":"DEPOSIT"}
```
```json
{"userId":"UUID-1","recipient":"UUID-2","amount":"3500","transactionType":"TRANSFER"}
```

Ответ 201 подтверждает приём операции. Дождитесь COMPLETED через GET /api/transaction/v1 перед переводом. История поддерживает ids, userIds, amounts, type, status, take и skip. Отдельная запись доступна по GET /api/transaction/v1/{id}. При начальных нулевых балансах результат примера составит 6500 и 3500 копеек.

Transaction сохраняет операцию в состоянии IN_PROGRESS и публикует TransactionSaved. Account меняет баланс и публикует BalanceChanged. Transaction выставляет COMPLETED или FAILED. Для перевода создаются две строки и два события. В отличие от листинга на стр. 202, поле pair связывает обе части перевода. Account блокирует строки пользователей в порядке UUID, применяет обе суммы совместно и запоминает результат в balance_result для защиты от повторной доставки. Отдельная операция WITHDRAWL хранит положительную сумму, у исходящей части TRANSFER сумма отрицательная.

В итоговой версии используется Kafka. Промежуточный маршрут POST /api/account/v1/user/balance из раздела про HTTP меняет баланс напрямую без записи в истории. Не используйте его для дублирования событий. Учебные маршруты открыты, используйте только тестовые данные. При сбое между записью операции и публикацией события возможен незавершённый статус IN_PROGRESS. Автоматический повтор такой публикации в этой главе не реализован.

При запущенных сервисах выполните `yarn test:e2e` сначала в account, затем в transaction. Тестовые профили помечаются удалёнными. История и записи с isDeleted=true остаются в БД. Удалённые профили не участвуют в проверке уникальности. Откат миграции индексов потребует устранить повторяющиеся логины и телефоны, если они уже использованы повторно.
