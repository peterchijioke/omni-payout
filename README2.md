# WakaEat Backend Microservices Platform

[![Node.js](https://img.shields.io/badge/Node.js-v20%2B-green.svg)](https://nodejs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-v10-red.svg)](https://nestjs.com/)
[![CI/CD](https://img.shields.io/badge/CI%2FCD-Jenkins%20Pipelines-blue.svg)](https://jenkins.io/)
[![Deployment](https://img.shields.io/badge/Deployment-AWS%20EC2%20%2B%20Docker%20Compose-orange.svg)](https://aws.amazon.com/ec2/)
[![Broker](https://img.shields.io/badge/Message%20Broker-NATS-brightgreen.svg)](https://nats.io/)
[![Push](https://img.shields.io/badge/Push%20Notifications-OneSignal-purple.svg)](https://onesignal.com/)

WakaEat is a distributed, high-throughput food delivery and restaurant management platform connecting Africans and African food enthusiasts worldwide. The backend is structured as an event-driven microservices architecture built with **NestJS**, **NATS**, **PostgreSQL**, **Redis 7**, and **OneSignal**.

---

## 1. System Architecture

```
                                  HTTPS (443) / WSS
                                         │
                                         ▼
                             ┌───────────────────────┐
                             │     Caddy / Nginx     │ (Reverse Proxy & SSL Termination)
                             └───────────┬───────────┘
                                         │ (Port 8000)
                                         ▼
                             ┌───────────────────────┐
                             │      API Gateway      │ (Routing, Rate Limiting, Auth, Swagger)
                             └───────────┬───────────┘
                                         │
                     ┌───────────────────┴───────────────────┐
                     │         NATS Event Broker             │ (Port 4222)
                     │  (Pub/Sub, Request-Reply IPC Bus)     │
                     └───────────────────┬───────────────────┘
                                         │
        ┌──────────────┬─────────────────┼─────────────────┬──────────────┐
        ▼              ▼                 ▼                 ▼              ▼
┌──────────────┐┌──────────────┐  ┌──────────────┐  ┌──────────────┐┌──────────────┐
│     User     ││   Orders     │  │   Delivery   │  │   Payments   ││ Notification │
│ Microservice ││ Microservice │  │ Microservice │  │ Microservice ││ Microservice │
└───────┬──────┘└───────┬──────┘  └───────┬──────┘  └───────┬──────┘└───────┬──────┘
        │               │                 │                 │               │
        │               │                 │                 │               │
        ▼               ▼                 ▼                 │               ▼
┌──────────────────────────────┐  ┌──────────────┐          │       ┌──────────────┐
│      PostgreSQL (RDS)        │  │   Redis 7    │          │       │  OneSignal   │
│ (Transactional Core Data)    │  │ (GEO & Cache)│          │       │ (Push Alerts)│
└──────────────────────────────┘  └──────────────┘          │       └──────────────┘
                                                            ▼
                                                    ┌──────────────┐
                                                    │ Stripe / Flw │
                                                    │  (Gateways)  │
                                                    └──────────────┘
```

### Microservice Directory

| Service | Port | Description | Primary Dependencies |
| :--- | :--- | :--- | :--- |
| **[`api-gateway`](file:///Users/a2019/Documents/wakaeat/backend/api-gateway)** | `8000` | Unified REST entry point, JWT authentication, rate limiting, Socket.IO gateway (`/socket.io`), and Swagger UI documentation. | NATS, Redis, Passport |
| **[`orders-microservice`](file:///Users/a2019/Documents/wakaeat/backend/orders-microservice)** | Internal | Order state machine, transactional outbox pattern (`outbox_events`), courier-assignment guards, and 300s grace-period timers. | PostgreSQL, NATS |
| **[`delivery-microservice`](file:///Users/a2019/Documents/wakaeat/backend/delivery-microservice)** | Internal | Smart Dispatch (Uber DISCO grade), Redis Progressive Rings ($0-3\text{km} \rightarrow 3-8\text{km} \rightarrow 8-25\text{km}$), PostGIS spatial fallback, 45s courier offer cascades. | Redis 7, PostgreSQL (PostGIS), NATS |
| **[`payments-microservice`](file:///Users/a2019/Documents/wakaeat/backend/payments-microservice)** | Internal | Multi-currency payments, Stripe & Flutterwave checkouts, vendor payouts, courier cashouts, and webhook processing. | PostgreSQL, NATS, Stripe, Flutterwave |
| **[`notification-microservice`](file:///Users/a2019/Documents/wakaeat/backend/notification-microservice)** | Internal | Multi-app push notifications (**OneSignal REST API**), transactional emails (Mailtrap/SMTP), and SMS (Twilio). | NATS, OneSignal, Nodemailer |
| **[`restaurant-microservice`](file:///Users/a2019/Documents/wakaeat/backend/restaurant-microservice)** | Internal | Restaurant onboardings, multi-currency menu catalogues, operating hours, stock reservations, and search caching. | PostgreSQL, Redis, NATS |
| **[`user-microservice`](file:///Users/a2019/Documents/wakaeat/backend/user-microservice)** | Internal | Customer, Courier, and Restaurant profile lifecycle, KYC verification, and authentication credentials. | PostgreSQL, NATS |
| **[`trainings-microservice`](file:///Users/a2019/Documents/wakaeat/backend/trainings-microservice)** | Internal | Courier onboarding curriculum, quiz evaluations, and training certifications. | PostgreSQL, NATS |

---

## 2. Key Operational Mechanisms (Clarifications)

### 2.1. Dispatch Architecture (Redis-First with PostGIS Fallback)
* **Primary Hot-Path:** Courier proximity evaluation uses **Redis GEO** commands (`findNearbyAvailableRiders`) with progressive concentric rings ($0-3\text{km} \rightarrow 3-8\text{km} \rightarrow 8-25\text{km}$). Liveness is enforced via 90-second TTL heartbeats without database polling.
* **Secondary Fallback:** If Redis is down or returns 0 available candidates (e.g. cold start), the dispatch engine automatically falls back to a **PostGIS spatial query** (`ST_DWithin` / `ST_Distance`) in PostgreSQL.

### 2.2. Push Notifications (**OneSignal Active**, Firebase Deprecated)
* Push alerts for customers, couriers, and restaurants are powered exclusively by **OneSignal** via the OneSignal REST API (`PushNotificationService` & `OneSignalService`).
* Legacy Firebase / FCM references in the codebase are deprecated and inactive.

### 2.3. CI/CD & Deployment Infrastructure (**Jenkins + EC2**, Not ECS)
* **Hosting:** Microservices run in Docker containers via **Docker Compose** on dedicated **AWS EC2 instances** behind Caddy reverse proxies:
  - **Live Production:** `108.132.63.42` / `34.248.209.206` / `34.241.62.234`
  - **Sandbox (Staging):** `34.251.220.10`
  - **Development (Dev):** `54.217.219.28`
* **Pipelines:** Every service repo contains a `Jenkinsfile`. Automated deployments are orchestrated via our **Jenkins CI/CD Web Platform**, building Docker images, pushing them to Amazon ECR, and executing zero-downtime rolling updates on EC2 via SSH and `docker compose up -d`.
* *Note: Legacy documentation referencing AWS ECS (Fargate) and GitHub Actions has been superseded by this Jenkins + EC2 architecture.*

---

## 3. Local Development Quickstart

### Prerequisites
* [Node.js v20+](https://nodejs.org/)
* [Docker Desktop](https://www.docker.com/) & Docker Compose
* PostgreSQL client (`psql`)

### Step 1: Start Shared Infrastructure
From the `/backend` root directory, spin up local NATS and Redis containers:
```bash
docker compose -f docker-compose.dev.yml up -d nats redis
```
Verify services are active:
* **NATS:** `localhost:4222` (Monitor: `http://localhost:8222`)
* **Redis 7:** `localhost:6379`

### Step 2: Environment Variables
Copy `.env.example` to `.env` in the microservice(s) you wish to run:
```bash
cp api-gateway/.env.example api-gateway/.env
cp orders-microservice/.env.example orders-microservice/.env
# ... repeat for target services
```

### Step 3: Run Microservices
```bash
# Run API Gateway
cd api-gateway && npm install && npm run start:dev

# In separate terminal windows, run the required microservices:
cd delivery-microservice && npm install && npm run start:dev
cd orders-microservice && npm install && npm run start:dev
```

### Step 4: Interactive API Documentation
Navigate to `http://localhost:8000/api-docs` to explore Swagger UI documentation for all endpoints.

---

## 4. Key Engineering Documentation

* **Engineering & Onboarding Guide:** [`DEVELOPER_ONBOARDING_AND_ENGINEERING_GUIDE.md`](file:///Users/a2019/Documents/wakaeat/backend/DEVELOPER_ONBOARDING_AND_ENGINEERING_GUIDE.md)
* **Jenkins CI/CD Architecture:** [`api-gateway/JENKINS_CICD.md`](file:///Users/a2019/Documents/wakaeat/backend/api-gateway/JENKINS_CICD.md)
* **WADCO / DISCO Dispatch Architecture:** [`api-gateway/DISCO_DISPATCH_ARCHITECTURE.md`](file:///Users/a2019/Documents/wakaeat/backend/api-gateway/DISCO_DISPATCH_ARCHITECTURE.md)
* **BullMQ Retry Strategy & Distributed Timers:** [`LINEAR_TICKETS_BULLMQ_MIGRATION.md`](file:///Users/a2019/Documents/wakaeat/backend/LINEAR_TICKETS_BULLMQ_MIGRATION.md)
* **QA & Testing Guide:** [`QA_ENGINEER_ONBOARDING_AND_TESTING_GUIDE.md`](file:///Users/a2019/Documents/wakaeat/backend/QA_ENGINEER_ONBOARDING_AND_TESTING_GUIDE.md)
