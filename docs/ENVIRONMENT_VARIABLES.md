# ReelForge AI - Environment Variables

This document lists all environment variables used in ReelForge AI and their purposes.

## Application Configuration

### NODE_ENV
**Description**: Application environment  
**Values**: `development`, `staging`, `production`  
**Default**: `development`  
**Required**: No  
**Example**: `NODE_ENV=production`

### NEXT_PUBLIC_API_URL
**Description**: Public API URL for frontend  
**Values**: Any valid URL  
**Default**: `http://localhost:3000`  
**Required**: No (production: Yes)  
**Example**: `NEXT_PUBLIC_API_URL=https://api.reelforge.ai`

## Database Configuration

### DATABASE_URL
**Description**: PostgreSQL connection string  
**Format**: `postgresql://user:password@host:port/database`  
**Required**: Yes  
**Example**: `DATABASE_URL=postgresql://reelforge:password@localhost:5432/reelforge`

### DATABASE_POOL_SIZE
**Description**: Maximum number of database connections in pool  
**Values**: Positive integer  
**Default**: `10`  
**Required**: No  
**Example**: `DATABASE_POOL_SIZE=20`

## Authentication

### NEXTAUTH_SECRET
**Description**: Secret key for JWT token generation  
**Values**: Any secure random string (min 32 characters)  
**Required**: Yes  
**Example**: `NEXTAUTH_SECRET=your-very-secure-secret-key-here`

### JWT_EXPIRES_IN
**Description**: JWT token expiration time  
**Values**: Time string (e.g., `7d`, `24h`, `3600s`)  
**Default**: `7d`  
**Required**: No  
**Example**: `JWT_EXPIRES_IN=7d`

## Redis Configuration

### QUEUE_REDIS_URL
**Description**: Redis connection URL for job queues  
**Format**: `redis://host:port` or `rediss://host:port` (for SSL)  
**Required**: Yes  
**Example**: `QUEUE_REDIS_URL=redis://localhost:6379`

### REDIS_MAX_RETRIES
**Description**: Maximum number of Redis connection retries  
**Values**: Positive integer  
**Default**: `3`  
**Required**: No  
**Example**: `REDIS_MAX_RETRIES=5`

## Storage Configuration (S3/R2)

### S3_REGION
**Description**: AWS S3 or R2 region  
**Values**: AWS region code  
**Default**: `us-east-1`  
**Required**: Yes  
**Example**: `S3_REGION=us-east-1`

### S3_BUCKET_NAME
**Description**: S3 or R2 bucket name  
**Values**: Valid bucket name  
**Required**: Yes  
**Example**: `S3_BUCKET_NAME=reelforge-uploads`

### S3_ENDPOINT
**Description**: Custom S3 endpoint (for R2 or MinIO)  
**Values**: Valid URL  
**Default**: None (uses AWS S3)  
**Required**: No (for R2/MinIO: Yes)  
**Example**: `S3_ENDPOINT=https://your-r2-endpoint.r2.cloudflarestorage.com`

### S3_ACCESS_KEY_ID
**Description**: S3 access key ID  
**Values**: Valid access key  
**Required**: Yes  
**Example**: `S3_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE`

### S3_SECRET_ACCESS_KEY
**Description**: S3 secret access key  
**Values**: Valid secret key  
**Required**: Yes  
**Example**: `S3_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY`

## AI Worker Configuration

### AI_WORKER_URL
**Description**: URL of the AI worker service  
**Values**: Valid URL  
**Default**: `http://localhost:8000`  
**Required**: Yes  
**Example**: `AI_WORKER_URL=https://worker.reelforge.ai`

### RENDER_WORKER_URL
**Description**: URL of the render worker service  
**Values**: Valid URL  
**Default**: `http://localhost:8000`  
**Required**: Yes  
**Example**: `RENDER_WORKER_URL=https://worker.reelforge.ai`

### AI_WORKER_TIMEOUT
**Description**: Timeout for AI worker requests (milliseconds)  
**Values**: Positive integer  
**Default**: `300000` (5 minutes)  
**Required**: No  
**Example**: `AI_WORKER_TIMEOUT=300000`

## Email Configuration

### RESEND_API_KEY
**Description**: Resend API key for email notifications  
**Values**: Valid Resend API key  
**Required**: No (if email notifications enabled: Yes)  
**Example**: `RESEND_API_KEY=re_xxxxxxxxxx`

### EMAIL_FROM
**Description**: Default sender email address  
**Values**: Valid email address  
**Default**: `noreply@reelforge.ai`  
**Required**: No  
**Example**: `EMAIL_FROM=noreply@reelforge.ai`

## Rate Limiting Configuration

### RATE_LIMIT_ENABLED
**Description**: Enable or disable rate limiting  
**Values**: `true`, `false`  
**Default**: `true`  
**Required**: No  
**Example**: `RATE_LIMIT_ENABLED=true`

### RATE_LIMIT_WINDOW_MS
**Description**: Rate limit time window in milliseconds  
**Values**: Positive integer  
**Default**: `60000` (1 minute)  
**Required**: No  
**Example**: `RATE_LIMIT_WINDOW_MS=60000`

### RATE_LIMIT_MAX_REQUESTS
**Description**: Maximum requests per time window  
**Values**: Positive integer  
**Default**: `100`  
**Required**: No  
**Example**: `RATE_LIMIT_MAX_REQUESTS=100`

## Logging Configuration

### LOG_LEVEL
**Description**: Logging level  
**Values**: `debug`, `info`, `warn`, `error`  
**Default**: `info`  
**Required**: No  
**Example**: `LOG_LEVEL=info`

### ENABLE_PERFORMANCE_LOGGING
**Description**: Enable performance logging  
**Values**: `true`, `false`  
**Default**: `true`  
**Required**: No  
**Example**: `ENABLE_PERFORMANCE_LOGGING=true`

## Monitoring Configuration

### MONITORING_ENABLED
**Description**: Enable monitoring service integration  
**Values**: `true`, `false`  
**Default**: `false`  
**Required**: No  
**Example**: `MONITORING_ENABLED=true`

### SENTRY_DSN
**Description**: Sentry DSN for error tracking  
**Values**: Valid Sentry DSN  
**Required**: No (if monitoring enabled: Yes)  
**Example**: `SENTRY_DSN=https://xxxxxxxxxxxxx@o1234.ingest.sentry.io/123456`

## Feature Flags

### FEATURE_EMAIL_NOTIFICATIONS
**Description**: Enable email notifications  
**Values**: `true`, `false`  
**Default**: `true`  
**Required**: No  
**Example**: `FEATURE_EMAIL_NOTIFICATIONS=true`

### FEATURE_SOCIAL_SHARING
**Description**: Enable social media sharing  
**Values**: `true`, `false`  
**Default**: `true`  
**Required**: No  
**Example**: `FEATURE_SOCIAL_SHARING=true`

### FEATURE_CREDIT_SYSTEM
**Description**: Enable credit system  
**Values**: `true`, `false`  
**Default**: `true`  
**Required**: No  
**Example**: `FEATURE_CREDIT_SYSTEM=true`

## Webhook Configuration

### WEBHOOK_URL
**Description**: Webhook URL for synthesis completion notifications  
**Values**: Valid URL  
**Default**: None  
**Required**: No  
**Example**: `WEBHOOK_URL=https://your-app.com/webhook`

### WEBHOOK_SECRET
**Description**: Secret for webhook signature verification  
**Values**: Any secure random string  
**Default**: None  
**Required**: No  
**Example**: `WEBHOOK_SECRET=your-webhook-secret`

## AI Worker Specific (Python)

### STORAGE_REGION
**Description**: Storage region (same as S3_REGION)  
**Values**: AWS region code  
**Default**: `us-east-1`  
**Required**: Yes  
**Example**: `STORAGE_REGION=us-east-1`

### STORAGE_BUCKET_NAME
**Description**: Storage bucket name (same as S3_BUCKET_NAME)  
**Values**: Valid bucket name  
**Required**: Yes  
**Example**: `STORAGE_BUCKET_NAME=reelforge-uploads`

### STORAGE_ENDPOINT
**Description**: Storage endpoint (same as S3_ENDPOINT)  
**Values**: Valid URL  
**Default**: None  
**Required**: No (for R2/MinIO: Yes)  
**Example**: `STORAGE_ENDPOINT=https://your-r2-endpoint.r2.cloudflarestorage.com`

### STORAGE_ACCESS_KEY_ID
**Description**: Storage access key (same as S3_ACCESS_KEY_ID)  
**Values**: Valid access key  
**Required**: Yes  
**Example**: `STORAGE_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE`

### STORAGE_SECRET_ACCESS_KEY
**Description**: Storage secret key (same as S3_SECRET_ACCESS_KEY)  
**Values**: Valid secret key  
**Required**: Yes  
**Example**: `STORAGE_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY`

### API_URL
**Description**: API URL for worker to report results  
**Values**: Valid URL  
**Required**: Yes  
**Example**: `API_URL=http://localhost:3000`

### WHISPER_MODEL
**Description**: Whisper model for transcription  
**Values**: `tiny`, `base`, `small`, `medium`, `large`  
**Default**: `base`  
**Required**: No  
**Example**: `WHISPER_MODEL=base`

## Development Environment (.env.development)

```env
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:3000
DATABASE_URL=postgresql://reelforge:password@localhost:5432/reelforge
NEXTAUTH_SECRET=development-secret-key
QUEUE_REDIS_URL=redis://localhost:6379
S3_REGION=us-east-1
S3_BUCKET_NAME=reelforge-dev
S3_ACCESS_KEY_ID=dev-access-key
S3_SECRET_ACCESS_KEY=dev-secret-key
AI_WORKER_URL=http://localhost:8000
RENDER_WORKER_URL=http://localhost:8000
LOG_LEVEL=debug
ENABLE_PERFORMANCE_LOGGING=true
```

## Production Environment (.env.production)

```env
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://api.reelforge.ai
DATABASE_URL=postgresql://user:password@prod-db.example.com:5432/reelforge
NEXTAUTH_SECRET=<secure-production-secret>
QUEUE_REDIS_URL=rediss://prod-redis.example.com:6380
S3_REGION=us-east-1
S3_BUCKET_NAME=reelforge-production
S3_ENDPOINT=https://r2.example.com
S3_ACCESS_KEY_ID=<production-access-key>
S3_SECRET_ACCESS_KEY=<production-secret-key>
AI_WORKER_URL=https://worker.reelforge.ai
RENDER_WORKER_URL=https://worker.reelforge.ai
RESEND_API_KEY=<resend-api-key>
RATE_LIMIT_ENABLED=true
MONITORING_ENABLED=true
SENTRY_DSN=<sentry-dsn>
FEATURE_EMAIL_NOTIFICATIONS=true
FEATURE_SOCIAL_SHARING=true
FEATURE_CREDIT_SYSTEM=true
```

## Security Best Practices

1. **Never commit environment variables to version control**
2. **Use strong, randomly generated secrets**
3. **Rotate secrets regularly**
4. **Use different secrets for different environments**
5. **Limit access to production secrets**
6. **Use secret management services (AWS Secrets Manager, HashiCorp Vault)**
7. **Enable encryption at rest for databases**
8. **Use SSL/TLS for all connections**

## Generating Secure Secrets

### Generate JWT Secret
```bash
openssl rand -base64 32
```

### Generate Webhook Secret
```bash
openssl rand -hex 32
```

### Generate Database Password
```bash
openssl rand -base64 24
```

## Validation

The application validates required environment variables on startup. If validation fails, the application will log errors and may fail to start.

Run validation manually:
```typescript
import { validateConfig } from '@/lib/config';

const validation = validateConfig();
if (!validation.valid) {
  console.error('Configuration errors:', validation.errors);
}
```

## Troubleshooting

### Application won't start
- Check all required environment variables are set
- Verify database and Redis are accessible
- Check log files for specific error messages

### Database connection errors
- Verify DATABASE_URL is correct
- Check database is running
- Verify network connectivity
- Check firewall rules

### Redis connection errors
- Verify QUEUE_REDIS_URL is correct
- Check Redis is running
- Verify network connectivity
- Check authentication if using Redis AUTH

### Storage errors
- Verify S3 credentials are correct
- Check bucket exists and is accessible
- Verify region is correct
- Check IAM permissions (for AWS S3)
