# ReelForge AI - Deployment Guide

This guide covers deploying ReelForge AI to production environments.

## Prerequisites

- Kubernetes cluster or cloud hosting (AWS, GCP, Azure)
- PostgreSQL database (managed or self-hosted)
- Redis cluster (managed or self-hosted)
- S3-compatible storage (AWS S3, Cloudflare R2, MinIO)
- Domain name with SSL certificate
- CI/CD pipeline (GitHub Actions, GitLab CI, etc.)

## Environment Variables

### Required Environment Variables

Create `.env.production` with:

```env
# Application
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://api.reelforge.ai

# Database
DATABASE_URL=postgresql://user:password@host:5432/reelforge

# Authentication
NEXTAUTH_SECRET=your-production-secret-key

# Redis
QUEUE_REDIS_URL=redis://host:6379

# Storage
S3_REGION=us-east-1
S3_BUCKET_NAME=reelforge-production
S3_ENDPOINT=https://your-r2-endpoint.r2.cloudflarestorage.com
S3_ACCESS_KEY_ID=your-access-key
S3_SECRET_ACCESS_KEY=your-secret-key

# AI Worker
AI_WORKER_URL=https://worker.reelforge.ai
RENDER_WORKER_URL=https://worker.reelforge.ai

# Email
RESEND_API_KEY=your-resend-api-key

# Monitoring
MONITORING_ENABLED=true
SENTRY_DSN=https://your-sentry-dsn
LOG_LEVEL=info

# Rate Limiting
RATE_LIMIT_ENABLED=true
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# Feature Flags
FEATURE_EMAIL_NOTIFICATIONS=true
FEATURE_SOCIAL_SHARING=true
FEATURE_CREDIT_SYSTEM=true
```

## Deployment Options

### Option 1: Kubernetes (Recommended)

#### 1. Create Kubernetes Secrets

```bash
kubectl create secret generic reelforge-secrets \
  --from-literal=database-url="postgresql://..." \
  --from-literal=jwt-secret="..." \
  --from-literal=redis-url="redis://..." \
  --from-literal=s3-access-key="..." \
  --from-literal=s3-secret-key="..."
```

#### 2. Deploy PostgreSQL

```yaml
# postgres-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: postgres
spec:
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
      - name: postgres
        image: postgres:15
        env:
        - name: POSTGRES_DB
          value: reelforge
        - name: POSTGRES_USER
          valueFrom:
            secretKeyRef:
              name: reelforge-secrets
              key: database-url
        ports:
        - containerPort: 5432
        volumeMounts:
        - name: postgres-storage
          mountPath: /var/lib/postgresql/data
  volumes:
  - name: postgres-storage
    persistentVolumeClaim:
      claimName: postgres-pvc
---
apiVersion: v1
kind: Service
metadata:
  name: postgres
spec:
  selector:
    app: postgres
  ports:
  - port: 5432
```

#### 3. Deploy Redis

```yaml
# redis-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
spec:
  replicas: 1
  selector:
    matchLabels:
      app: redis
  template:
    metadata:
      labels:
        app: redis
    spec:
      containers:
      - name: redis
        image: redis:7-alpine
        ports:
        - containerPort: 6379
---
apiVersion: v1
kind: Service
metadata:
  name: redis
spec:
  selector:
    app: redis
  ports:
  - port: 6379
```

#### 4. Deploy Web Application

```yaml
# web-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: reelforge-web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: reelforge-web
  template:
    metadata:
      labels:
        app: reelforge-web
    spec:
      containers:
      - name: web
        image: ghcr.io/your-org/reelforge-web:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: "production"
        envFrom:
        - secretRef:
            name: reelforge-secrets
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "1Gi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /api/health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /api/health
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: reelforge-web
spec:
  selector:
    app: reelforge-web
  ports:
  - port: 80
    targetPort: 3000
  type: LoadBalancer
```

#### 5. Deploy AI Worker

```yaml
# worker-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: reelforge-worker
spec:
  replicas: 2
  selector:
    matchLabels:
      app: reelforge-worker
  template:
    metadata:
      labels:
        app: reelforge-worker
    spec:
      containers:
      - name: worker
        image: ghcr.io/your-org/reelforge-worker:latest
        ports:
        - containerPort: 8000
        envFrom:
        - secretRef:
            name: reelforge-secrets
        resources:
          requests:
            memory: "2Gi"
            cpu: "1000m"
          limits:
            memory: "4Gi"
            cpu: "2000m"
---
apiVersion: v1
kind: Service
metadata:
  name: reelforge-worker
spec:
  selector:
    app: reelforge-worker
  ports:
  - port: 8000
```

#### 6. Deploy Ingress

```yaml
# ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: reelforge-ingress
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  tls:
  - hosts:
    - api.reelforge.ai
    secretName: reelforge-tls
  rules:
  - host: api.reelforge.ai
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: reelforge-web
            port:
              number: 80
```

#### 7. Apply Manifests

```bash
kubectl apply -f postgres-deployment.yaml
kubectl apply -f redis-deployment.yaml
kubectl apply -f web-deployment.yaml
kubectl apply -f worker-deployment.yaml
kubectl apply -f ingress.yaml
```

### Option 2: Docker Compose (Development/Staging)

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: reelforge
      POSTGRES_USER: reelforge
      POSTGRES_PASSWORD: password
    volumes:
      - postgres-data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  web:
    build:
      context: ./apps/web
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://reelforge:password@postgres:5432/reelforge
      - QUEUE_REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis

  worker:
    build:
      context: ./services/ai-worker
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://reelforge:password@postgres:5432/reelforge
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis

volumes:
  postgres-data:
```

Deploy with:
```bash
docker-compose up -d
```

### Option 3: Vercel (Frontend Only)

1. Connect your GitHub repository to Vercel
2. Configure build settings:
   - Framework: Next.js
   - Build Command: `cd apps/web && pnpm build`
   - Output Directory: `apps/web/.next`
3. Add environment variables in Vercel dashboard
4. Deploy

For backend services, use a different provider (AWS, GCP, or Railway).

## CI/CD Pipeline

### GitHub Actions Example

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  build-and-push:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Build Docker images
        run: |
          docker build -t ghcr.io/your-org/reelforge-web:latest ./apps/web
          docker build -t ghcr.io/your-org/reelforge-worker:latest ./services/ai-worker

      - name: Push to registry
        run: |
          echo ${{ secrets.GITHUB_TOKEN }} | docker login ghcr.io -u ${{ github.actor }} --password-stdin
          docker push ghcr.io/your-org/reelforge-web:latest
          docker push ghcr.io/your-org/reelforge-worker:latest

  deploy:
    needs: build-and-push
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Kubernetes
        run: |
          kubectl set image deployment/reelforge-web web=ghcr.io/your-org/reelforge-web:latest
          kubectl set image deployment/reelforge-worker worker=ghcr.io/your-org/reelforge-worker:latest
```

## Database Migration

```bash
# Generate Prisma client
cd packages/db
pnpm prisma generate

# Run migrations
pnpm prisma migrate deploy

# Seed database (if needed)
pnpm prisma db seed
```

## Monitoring

### Health Checks

The health check endpoint is available at `/api/health` and returns:
- Database status
- Redis status
- Configuration validation
- System uptime

Configure your monitoring service to poll this endpoint.

### Logging

Logs are automatically sent to your configured monitoring service (Sentry, DataDog, etc.).

### Metrics

Key metrics to monitor:
- API response times
- Error rates
- Rate limit violations
- Queue job processing times
- Database query performance

## Scaling

### Horizontal Scaling

- **Web**: Increase replicas in Kubernetes deployment
- **Worker**: Increase replicas based on queue length
- **Database**: Use read replicas for read-heavy workloads

### Vertical Scaling

- Increase CPU/memory limits in deployment specs
- Optimize database queries and indexes
- Use connection pooling

## Security

### SSL/TLS

- Use HTTPS for all endpoints
- Configure SSL certificates (Let's Encrypt, managed certificates)
- Redirect HTTP to HTTPS

### Secrets Management

- Use Kubernetes secrets or secret management service (AWS Secrets Manager, HashiCorp Vault)
- Never commit secrets to version control
- Rotate secrets regularly

### Network Security

- Use network policies in Kubernetes
- Configure firewall rules
- Use private networks for database and Redis

## Backup and Recovery

### Database Backups

```bash
# Backup
pg_dump $DATABASE_URL > backup.sql

# Restore
psql $DATABASE_URL < backup.sql
```

### Automated Backups

Configure automated backups:
- AWS RDS: Enable automated backups
- PostgreSQL: Use pgbackrest or WAL-E
- Schedule regular backups

## Rollback Strategy

### Database Rollback

```bash
# Rollback migration
pnpm prisma migrate resolve --rolled-back <migration-name>

# Restore from backup
psql $DATABASE_URL < backup.sql
```

### Application Rollback

```bash
# Rollback to previous version
kubectl rollout undo deployment/reelforge-web
kubectl rollout undo deployment/reelforge-worker
```

## Troubleshooting

### Common Issues

**Pods not starting:**
- Check logs: `kubectl logs <pod-name>`
- Check events: `kubectl describe pod <pod-name>`
- Verify environment variables and secrets

**Database connection errors:**
- Verify database is accessible
- Check connection string
- Verify network policies

**Queue jobs not processing:**
- Check Redis connection
- Verify worker is running
- Check queue configuration

### Debug Mode

Enable debug logging:
```env
LOG_LEVEL=debug
ENABLE_PERFORMANCE_LOGGING=true
```

## Support

For deployment support:
- Email: dev-support@reelforge.ai
- Documentation: https://docs.reelforge.ai
- Status Page: https://status.reelforge.ai
