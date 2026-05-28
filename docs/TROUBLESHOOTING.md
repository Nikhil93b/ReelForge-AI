# ReelForge AI - Troubleshooting Guide

This guide helps you resolve common issues with ReelForge AI.

## Table of Contents

- [Installation & Setup](#installation--setup)
- [Development Issues](#development-issues)
- [API Issues](#api-issues)
- [Database Issues](#database-issues)
- [Redis/Queue Issues](#redisqueue-issues)
- [AI Worker Issues](#ai-worker-issues)
- [Storage Issues](#storage-issues)
- [Performance Issues](#performance-issues)
- [Deployment Issues](#deployment-issues)

## Installation & Setup

### Dependencies won't install

**Symptom**: `npm install` or `pip install` fails

**Solutions**:
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# For Python, create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### Prisma client not generated

**Symptom**: TypeScript errors about Prisma types

**Solution**:
```bash
cd packages/db
pnpm prisma generate
```

### Database migration fails

**Symptom**: `prisma migrate dev` fails

**Solutions**:
```bash
# Check database connection
echo $DATABASE_URL

# Reset database (development only)
pnpm prisma migrate reset

# Create new migration
pnpm prisma migrate dev --name your_migration
```

## Development Issues

### Development server won't start

**Symptom**: `pnpm dev` fails or crashes

**Solutions**:
```bash
# Check port availability
netstat -an | grep 3000  # Linux/Mac
netstat -ano | findstr :3000  # Windows

# Kill process on port 3000
kill -9 $(lsof -ti:3000)  # Linux/Mac
taskkill /PID <pid> /F  # Windows

# Check for TypeScript errors
cd apps/web
pnpm tsc --noEmit

# Clear Next.js cache
rm -rf .next
pnpm dev
```

### Hot reload not working

**Symptom**: Changes not reflected in browser

**Solutions**:
```bash
# Clear .next cache
rm -rf .next

# Restart dev server
pnpm dev

# Check file watchers (Linux/Mac)
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

## API Issues

### 401 Unauthorized errors

**Symptom**: API returns 401 status

**Solutions**:
- Check JWT token is valid and not expired
- Verify token is sent in Authorization header
- Check NEXTAUTH_SECRET matches between client and server
- Verify token hasn't been tampered with

```typescript
// Verify token format
const token = localStorage.getItem('token');
if (!token || !token.startsWith('Bearer ')) {
  console.error('Invalid token format');
}

// Check token expiration
const decoded = jwt.decode(token);
if (decoded.exp < Date.now() / 1000) {
  console.error('Token expired');
}
```

### 429 Rate Limit errors

**Symptom**: API returns 429 status

**Solutions**:
- Wait for rate limit to reset (check X-RateLimit-Reset header)
- Implement exponential backoff in your client
- Contact support for higher rate limits
- Check if you're being rate-limited due to multiple users sharing an IP

```typescript
// Implement exponential backoff
async function apiCallWithRetry(url, options, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url, options);
      if (response.status === 429) {
        const resetTime = response.headers.get('X-RateLimit-Reset');
        const waitTime = resetTime ? (parseInt(resetTime) - Date.now()) : 1000 * Math.pow(2, i);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      } else {
        return response;
      }
    } catch (error) {
      if (i === maxRetries - 1) throw error;
    }
  }
}
```

### 500 Internal Server errors

**Symptom**: API returns 500 status

**Solutions**:
- Check server logs for detailed error messages
- Verify all environment variables are set correctly
- Check database and Redis connections
- Review error tracking dashboard

```bash
# Check logs
kubectl logs <pod-name>  # Kubernetes
docker logs <container-id>  # Docker
```

## Database Issues

### Connection refused

**Symptom**: Can't connect to PostgreSQL

**Solutions**:
```bash
# Check if PostgreSQL is running
pg_isready -h localhost -p 5432

# Check connection string format
# Should be: postgresql://user:password@host:port/database

# Test connection
psql $DATABASE_URL

# Check firewall rules
telnet localhost 5432
```

### Migration conflicts

**Symptom**: Prisma migration fails with conflicts

**Solutions**:
```bash
# Reset database (development only)
cd packages/db
pnpm prisma migrate reset

# Resolve conflict manually
# 1. Edit migration file
# 2. Mark as resolved
pnpm prisma migrate resolve --applied <migration-name>
```

### Slow queries

**Symptom**: Database queries are slow

**Solutions**:
```bash
# Enable query logging in Prisma
# In schema.prisma:
generator client {
  provider = "prisma-client-js"
  previewFeatures = ["tracing"]
}

# Analyze slow queries
psql $DATABASE_URL -c "SELECT * FROM pg_stat_statements ORDER BY mean_exec_time DESC LIMIT 10;"

# Add indexes
# In schema.prisma:
model Project {
  @@index([userId, createdAt])
}
```

## Redis/Queue Issues

### Redis connection refused

**Symptom**: Can't connect to Redis

**Solutions**:
```bash
# Check if Redis is running
redis-cli ping

# Check connection string
# Should be: redis://host:port or rediss://host:port (SSL)

# Test connection
redis-cli -h localhost -p 6379 ping

# Check Redis logs
docker logs <redis-container>
```

### Jobs not processing

**Symptom**: Queue jobs are stuck in pending state

**Solutions**:
```bash
# Check worker is running
# For Kubernetes:
kubectl get pods -l app=reelforge-worker

# Check worker logs
kubectl logs <worker-pod>

# Check queue status
redis-cli
> KEYS *
> LLEN bull:audio-analysis:waiting
> LLEN bull:audio-analysis:active

# Clear stuck jobs (careful!)
redis-cli FLUSHDB  # Development only
```

### Queue memory issues

**Symptom**: Redis running out of memory

**Solutions**:
```bash
# Check Redis memory usage
redis-cli INFO memory

# Set max memory policy
redis-cli CONFIG SET maxmemory 2gb
redis-cli CONFIG SET maxmemory-policy allkeys-lru

# Monitor queue size
redis-cli
> SCARD bull:audio-analysis:waiting
```

## AI Worker Issues

### Worker crashes on startup

**Symptom**: Python worker fails to start

**Solutions**:
```bash
# Check Python version (must be 3.11+)
python --version

# Check dependencies
pip install -r requirements.txt

# Check for import errors
python -m src.main

# Check logs for specific error
tail -f worker.log
```

### GPU not detected

**Symptom**: AI worker can't use GPU

**Solutions**:
```bash
# Check if CUDA is installed
nvidia-smi

# Check PyTorch CUDA support
python -c "import torch; print(torch.cuda.is_available())"

# Install CUDA version of PyTorch
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
```

### Worker processing slowly

**Symptom**: Jobs take longer than expected

**Solutions**:
- Check if GPU is being used (nvidia-smi)
- Reduce video resolution
- Use smaller Whisper model
- Increase worker concurrency
- Check system resources (CPU, memory, disk I/O)

## Storage Issues

### S3/R2 upload fails

**Symptom**: File upload to storage fails

**Solutions**:
```bash
# Verify credentials
aws s3 ls s3://your-bucket --endpoint-url https://your-r2-endpoint

# Check bucket permissions
# Ensure bucket has write access

# Check endpoint URL
# For R2, use: https://<account-id>.r2.cloudflarestorage.com

# Test upload
aws s3 cp test.txt s3://your-bucket/test.txt --endpoint-url https://your-r2-endpoint
```

### File not found after upload

**Symptom**: Uploaded file can't be accessed

**Solutions**:
- Check file was actually uploaded
- Verify file key is correct
- Check bucket permissions (public read if needed)
- Check CDN configuration if using CDN

## Performance Issues

### Slow API response times

**Symptom**: API endpoints are slow

**Solutions**:
- Check response time headers (x-response-time)
- Enable database query logging
- Check N+1 query problems
- Add database indexes
- Enable caching
- Check rate limiting overhead

```typescript
// Check response time
const response = await fetch(url);
const responseTime = response.headers.get('x-response-time');
console.log(`Response took ${responseTime}ms`);
```

### High memory usage

**Symptom**: Application using too much memory

**Solutions**:
- Check for memory leaks
- Limit cache sizes
- Optimize database queries
- Check for large object retention
- Use memory profiling tools

```bash
# Node.js memory profiling
node --inspect app.js

# Python memory profiling
python -m memory_profiler your_script.py
```

## Deployment Issues

### Pods not starting

**Symptom**: Kubernetes pods stuck in Pending or CrashLoopBackOff

**Solutions**:
```bash
# Check pod status
kubectl describe pod <pod-name>

# Check pod logs
kubectl logs <pod-name>

# Check events
kubectl get events

# Common issues:
# - Image pull error: Check image name and registry credentials
# - Resource limits: Increase CPU/memory limits
# - Missing secrets: Verify secrets are created
# - Config map errors: Check environment variables
```

### Health check failing

**Symptom**: Health check returns 503

**Solutions**:
- Check database connection
- Check Redis connection
- Verify environment variables
- Check configuration validation
- Review health check logs

```bash
# Test health endpoint locally
curl http://localhost:3000/api/health

# Check database connectivity
kubectl exec -it <pod-name> -- psql $DATABASE_URL -c "SELECT 1"

# Check Redis connectivity
kubectl exec -it <pod-name> -- redis-cli -h $REDIS_HOST ping
```

### SSL/TLS errors

**Symptom**: HTTPS connection errors

**Solutions**:
- Verify SSL certificate is valid
- Check certificate chain
- Verify domain DNS configuration
- Check firewall allows 443
- Check load balancer SSL configuration

```bash
# Check SSL certificate
openssl s_client -connect api.reelforge.ai:443 -servername api.reelforge.ai

# Check certificate expiration
echo | openssl s_client -connect api.reelforge.ai:443 2>/dev/null | openssl x509 -noout -dates
```

## Getting Help

If you can't resolve your issue using this guide:

1. **Check Logs**: Review application logs for specific error messages
2. **Check Status**: Visit https://status.reelforge.ai for system status
3. **Search Issues**: Check GitHub Issues for similar problems
4. **Contact Support**: Email dev-support@reelforge.ai
5. **Join Discord**: Get help from the community at https://discord.gg/reelforge

### When Creating a Support Request

Include:
- Error message (exact text)
- Environment (development/staging/production)
- Steps to reproduce
- Logs and screenshots
- System information (OS, Node.js version, Python version)
- Configuration (sanitized, no secrets)
