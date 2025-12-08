# CV Analytics Dashboard - System Architecture

## Overview

A real-time analytics dashboard for monitoring CV chatbot query matching performance. The system uses a hybrid AWS/GCP architecture with real-time data synchronization via webhooks and Firestore.

## Stakeholders & Components

### System Participants

| Participant | Role | Responsibilities |
|-------|------|------------------|
| **End User** | Dashboard viewer | Views real-time analytics, monitors query performance |
| **CV Chatbot** | Data producer | Generates query/response events, publishes to SQS |
| **Processor Lambda** | Event correlator | Matches queries with responses, stores complete analytics |
| **Webhook Receiver** | Real-time bridge | Forwards analytics to Firestore for instant Dashboard updates |
| **Reporter Lambda** | Weekly analyst | Aggregates statistics, sends email reports |
| **System Administrator** | Operations | Monitors health, manages deployments, investigates errors |

### Component Interactions

```mermaid
graph LR
    User[👤 End User]
    Admin[👨‍💼 Administrator]
    Chatbot[🤖 CV Chatbot]
    Processor[⚙️ Processor Lambda]
    Webhook[🔗 Webhook Receiver]
    Reporter[📊 Reporter Lambda]
    Dashboard[📱 Dashboard]
    
    User -->|Views analytics| Dashboard
    Admin -->|Monitors| Dashboard
    Admin -->|Receives reports| Reporter
    Admin -->|Investigates errors| Processor
    
    Chatbot -->|Publishes events| Processor
    Processor -->|Notifies| Webhook
    Webhook -->|Updates| Dashboard
    Reporter -->|Queries data| Processor
    
    style User fill:#e1f5ff
    style Admin fill:#fff3e0
    style Chatbot fill:#f3e5f5
    style Dashboard fill:#e8f5e9
```

### Use Cases by Participant

**End User:**

- View real-time query analytics
- Monitor match quality trends
- Analyze session performance
- Track vector match effectiveness

**CV Chatbot:**

- Send query event when user asks question
- Send response event after LLM processes query
- Include metadata (requestId, sessionId, timestamp)

**Processor Lambda:**

- Receive events from SQS
- Store interim queries in DynamoDB
- Correlate query + response using requestId
- Store complete analytics record
- Send webhook to GCP for real-time updates

**Webhook Receiver:**

- Validate HMAC signature from AWS
- Transform data to Firestore format
- Write to analytics collection (idempotent)
- Log errors and validation failures

**Reporter Lambda:**

- Trigger weekly on EventBridge schedule
- Query DynamoDB for previous week
- Aggregate statistics (match rates, performance)
- Generate HTML email report
- Send via AWS SES

**System Administrator:**

- Monitor CloudWatch metrics and logs
- Investigate DLQ messages
- Review weekly email reports
- Manage deployments and configuration

## Technology Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Chatbot Worker** | Cloudflare Workers | Serves CV chatbot, generates analytics events |
| **Message Queue** | AWS SQS (FIFO) | Reliable event delivery, decouples worker from processing |
| **Event Processor** | AWS Lambda (Node.js) | Correlates query+response events, stores analytics |
| **Permanent Storage** | AWS DynamoDB | Source of truth for all analytics data |
| **Weekly Reporter** | AWS Lambda (Node.js) | Generates weekly email reports via SES |
| **Webhook Bridge** | GCP Cloud Functions (Go) | Receives analytics from AWS, writes to Firestore |
| **Real-time Database** | GCP Firestore | Real-time data cache for Dashboard |
| **Dashboard** | React + Vite + TypeScript | Real-time visualization UI |

## Complete System Architecture

```mermaid
graph TB
    subgraph "Cloudflare Edge"
        Worker[CV Chatbot Worker<br/>Cloudflare Workers]
    end
    
    subgraph "AWS Cloud"
        SQS[SQS FIFO Queue<br/>cv-analytics-queue.fifo]
        DLQ[Dead Letter Queue<br/>cv-analytics-dlq.fifo]
        
        Processor[Processor Lambda<br/>Node.js 20.x]
        
        QueryTable[(QueryEvents Table<br/>DynamoDB<br/>Interim storage)]
        AnalyticsTable[(Analytics Table<br/>DynamoDB<br/>Source of truth)]
        
        Reporter[Reporter Lambda<br/>Node.js 20.x]
        EventBridge[EventBridge<br/>Weekly trigger]
        SES[AWS SES<br/>Email delivery]
    end
    
    subgraph "GCP Cloud"
        CloudFunction[Webhook Receiver<br/>Cloud Functions Gen2<br/>Go 1.21]
        Firestore[(Firestore<br/>analytics collection<br/>Real-time cache)]
    end
    
    subgraph "Client Browser"
        Dashboard[React Dashboard<br/>Vite + TypeScript<br/>Real-time UI]
    end
    
    Worker -->|1. Query event| SQS
    Worker -->|2. Response event| SQS
    SQS -->|Batch trigger| Processor
    SQS -.->|Failed messages| DLQ
    
    Processor -->|Store query| QueryTable
    Processor -->|Retrieve query| QueryTable
    Processor -->|Store complete record| AnalyticsTable
    Processor -->|HTTP POST webhook| CloudFunction
    
    CloudFunction -->|Write analytics| Firestore
    
    Firestore -.->|WebSocket real-time| Dashboard
    
    EventBridge -->|Cron: Mon 7AM UTC| Reporter
    Reporter -->|Query weekly data| AnalyticsTable
    Reporter -->|Send report| SES
    
    style Worker fill:#f9f,stroke:#333
    style Dashboard fill:#9ff,stroke:#333
    style Firestore fill:#9f9,stroke:#333
    style AnalyticsTable fill:#ff9,stroke:#333
```

## Data Flow Details

### 1. Query Event Flow (Stage 1)

```mermaid
sequenceDiagram
    participant Worker as Cloudflare Worker
    participant SQS as AWS SQS
    participant Lambda as Processor Lambda
    participant QueryDB as QueryEvents Table
    
    Worker->>SQS: POST query event<br/>{requestId, query, timestamp}
    Note over Worker: Fire-and-forget<br/>No await
    
    SQS->>Lambda: Trigger (batch)
    Lambda->>QueryDB: Store query<br/>status: awaiting_response
    Note over QueryDB: TTL: 24 hours
```

### 2. Response Event Flow (Stage 2 - Full Correlation)

```mermaid
sequenceDiagram
    participant Worker as Cloudflare Worker
    participant SQS as AWS SQS
    participant Lambda as Processor Lambda
    participant QueryDB as QueryEvents Table
    participant AnalyticsDB as Analytics Table
    participant Webhook as Cloud Function
    participant Firestore as Firestore
    participant Dashboard as React Dashboard
    
    Worker->>SQS: POST response event<br/>{requestId, matchType, matchScore, reasoning}
    Note over Worker: With await<br/>Ensures delivery
    
    SQS->>Lambda: Trigger (batch)
    Lambda->>QueryDB: GET query by requestId
    QueryDB-->>Lambda: Return query data
    
    Lambda->>Lambda: Correlate query + response<br/>Create AnalyticsRecord
    
    par Parallel writes
        Lambda->>AnalyticsDB: Store complete record<br/>Permanent storage
        Lambda->>Webhook: HTTP POST<br/>HMAC-SHA256 signature
    end
    
    Lambda->>QueryDB: DELETE interim query<br/>Cleanup
    
    Webhook->>Webhook: Validate HMAC signature
    Webhook->>Firestore: Write to analytics collection<br/>doc ID = requestId
    
    Note over Firestore: Real-time listener active
    Firestore-->>Dashboard: WebSocket push<br/>onSnapshot callback
    Dashboard->>Dashboard: React re-render<br/>New data appears!
```

### 3. Weekly Reporter Flow

```mermaid
sequenceDiagram
    participant EventBridge as EventBridge
    participant Reporter as Reporter Lambda
    participant DynamoDB as Analytics Table
    participant SES as AWS SES
    participant Email as User Email
    
    EventBridge->>Reporter: Cron trigger<br/>Mon 7AM UTC
    Reporter->>DynamoDB: Query week data<br/>GSI: week-index
    DynamoDB-->>Reporter: Return all records
    
    Reporter->>Reporter: Aggregate statistics<br/>- Total queries<br/>- Match rates<br/>- Top queries<br/>- Performance metrics
    
    Reporter->>Reporter: Generate HTML email<br/>Beautiful template
    
    Reporter->>SES: Send email
    SES->>Email: Deliver report
```

## Key Design Patterns

### Idempotency Guarantee

**Problem:** Network failures, retries, or duplicate events could create duplicate analytics records.

**Solution:** Use `requestId` as document ID in Firestore.

```typescript
// Webhook receiver writes to Firestore
await firestore.collection('analytics').doc(record.requestId).set(record)
```

- If `requestId` already exists → Firestore overwrites (idempotent)
- If `requestId` is new → Firestore creates new document
- **No duplicates possible!**

### Real-time Updates (No Polling)

**Traditional approach:** Dashboard polls server every N seconds

```typescript
// ❌ Old approach - wasteful
setInterval(() => fetch('/api/analytics'), 5000)
```

**Our approach:** Firestore real-time listeners

```typescript
// ✅ Real-time - efficient
onSnapshot(analyticsQuery, (snapshot) => {
  const records = snapshot.docs.map(doc => doc.data())
  callback(records)  // Automatic updates!
})
```

**Benefits:**

- No server polling overhead
- Instant updates (< 1 second latency)
- Automatic reconnection on network issues
- Built-in Firebase SDK optimization

### Event Correlation Pattern

**Challenge:** Query and response arrive as separate events at different times.

**Solution:** Two-phase commit with interim storage.

1. **Query arrives** → Store in `QueryEvents` table (status: awaiting_response)
2. **Response arrives** → Retrieve query, correlate, store complete record, cleanup

**Why this works:**

- Decouples query/response timing
- Handles out-of-order delivery
- TTL (24h) prevents orphaned queries from accumulating
- DynamoDB composite key (`requestId` + `timestamp`) enables efficient lookups

### Webhook Security (HMAC Signature)

**Problem:** Public webhook endpoint vulnerable to unauthorized requests.

**Solution:** HMAC-SHA256 signature verification.

```typescript
// AWS Lambda Processor
const signature = crypto
  .createHmac('sha256', WEBHOOK_SECRET)
  .update(JSON.stringify(payload))
  .digest('hex')

headers['X-Webhook-Signature'] = `sha256=${signature}`
```

```go
// GCP Cloud Function
func (v *HMACValidator) Validate(payload []byte, signature string) error {
    mac := hmac.New(sha256.New, []byte(v.secret))
    mac.Write(payload)
    expectedSignature := fmt.Sprintf("sha256=%x", mac.Sum(nil))
    
    if !hmac.Equal([]byte(signature), []byte(expectedSignature)) {
        return ErrInvalidSignature
    }
    return nil
}
```

**Security benefits:**

- Only AWS Lambda can generate valid signatures
- Tampering detection (payload modification invalidates signature)
- Replay attack mitigation (can add timestamp validation)

## Data Models

### AnalyticsRecord (Complete)

```typescript
interface AnalyticsRecord {
  requestId: string        // UUID - unique identifier (idempotency key)
  query: string           // User's original question
  matchType: 'full' | 'partial' | 'none'  // Match quality
  matchScore: number      // 0-100 confidence score
  reasoning: string       // LLM explanation of match
  vectorMatches: number   // Number of CV sections matched
  sessionId: string       // User session identifier
  week: string           // ISO week (e.g., "2025-W47")
  timestamp: number      // Unix timestamp (milliseconds)
}
```

### QueryEvent (Interim)

```typescript
interface QueryEventRecord {
  requestId: string       // Partition key
  timestamp: number      // Sort key
  query: string
  sessionId: string
  status: 'awaiting_response'
  ttl: number           // DynamoDB TTL (24 hours)
}
```

## Database Indexes

### DynamoDB Analytics Table

- **Primary Key:** `requestId` (Partition key)
- **GSI: week-index**
  - Partition key: `week`
  - Sort key: `timestamp`
  - Purpose: Efficient weekly queries for Reporter Lambda

### DynamoDB QueryEvents Table

- **Primary Key:** Composite
  - Partition key: `requestId`
  - Sort key: `timestamp`
- **TTL:** `ttl` attribute (auto-deletion after 24h)

### Firestore Analytics Collection

- **Document ID:** `requestId` (guarantees idempotency)
- **Composite Index:** `timestamp DESC` (for real-time queries)
- **Security Rules:**
  - Read: Allow all (public dashboard)
  - Write: Backend-only (via webhook)

## Resilience Patterns

This system uses **event-driven resilience patterns**, not actor-based supervision. Here's how failures are handled gracefully:

### Pattern Comparison

| Concern | Actor Model (Akka.NET) | Event-Driven (This System) |
|---------|------------------------|---------------------------|
| Failure isolation | Actor crashes independently | Lambda invocation fails independently |
| Recovery decision | Supervisor strategy (restart/stop/escalate) | SQS retry policy (3 attempts → DLQ) |
| State management | Actor reconstructs state | Stateless Lambda + DynamoDB persistence |
| Message delivery | Actor mailbox guarantees | SQS FIFO guarantees ordering |
| Poison pill handling | Supervisor stops problematic actor | DLQ captures after max retries |
| Backpressure | Mailbox overflow strategies | SQS visibility timeout + batch size |

### Why Event-Driven Over Actor Model?

For this analytics workload, event-driven is the better fit:

| Factor | Actor Model | Event-Driven | Winner |
|--------|-------------|--------------|--------|
| Operational complexity | Requires actor runtime (Akka cluster) | Managed services (SQS, Lambda) | Event-Driven |
| Cold start latency | JVM/CLR warm-up | Lambda cold start (~200ms) | Tie |
| Cost at low traffic | Always-on cluster | Pay-per-invocation | Event-Driven |
| State recovery | Custom actor persistence | DynamoDB built-in | Event-Driven |
| Debugging | Actor hierarchy tracing | CloudWatch Logs | Event-Driven |

The actor model excels for **long-running stateful systems** (game servers, trading systems). Event-driven excels for **stateless event processing** (analytics, ETL pipelines).

### Resilience Mechanisms

```mermaid
graph TB
    subgraph "Failure Handling Flow"
        Event["Incoming Event"]
        Lambda["Processor Lambda"]
        Success["✓ Success Path"]
        Retry["↻ Retry (up to 3x)"]
        DLQ["☠ Dead Letter Queue"]
        Alert["🔔 CloudWatch Alarm"]
        
        Event --> Lambda
        Lambda -->|"Success"| Success
        Lambda -->|"Failure"| Retry
        Retry -->|"< 3 attempts"| Lambda
        Retry -->|"≥ 3 attempts"| DLQ
        DLQ --> Alert
    end
    
    style Success fill:#c8e6c9,stroke:#2e7d32,color:#000
    style DLQ fill:#ffcdd2,stroke:#c62828,color:#000
    style Alert fill:#fff3e0,stroke:#f57c00,color:#000
```

## Error Handling & Reliability

### SQS Dead Letter Queue (DLQ)

**Trigger:** Message fails processing 3 times

**Contents:**

- Malformed JSON
- Missing required fields
- DynamoDB errors
- Correlation failures (orphaned responses)

**Monitoring:** CloudWatch alarm triggers on DLQ depth > 0

### Lambda Partial Batch Failures

```typescript
// Processor Lambda returns failed message IDs
return {
  batchItemFailures: [
    { itemIdentifier: messageId }  // Retry only failed messages
  ]
}
```

**Benefits:**

- Failed messages retry automatically
- Successful messages don't reprocess
- Prevents poison pill blocking entire queue

### Idempotency Guarantees

Every write operation is idempotent:

| Operation | Idempotency Key | Behaviour |
|-----------|-----------------|-----------|
| DynamoDB analytics | `requestId` | Overwrites existing |
| Firestore write | `requestId` as doc ID | Overwrites existing |
| Webhook delivery | N/A | Receiver handles duplicates |

**Result:** Retries never create duplicate records.

### TTL-Based Cleanup

Orphaned interim queries (no matching response) are automatically deleted:

```typescript
ttl: Math.floor(Date.now() / 1000) + 86400  // 24 hours
```

**No cleanup jobs, no manual intervention, no storage bloat.**

### Webhook Retry Logic

**Status:** ✅ Implemented (December 2025)

**Implementation:** Exponential backoff with 3 retries (1s, 2s, 4s delays)

```typescript
// Retry pattern in cv-analytics-processor-private/src/services/WebhookService.ts
const MAX_RETRIES = 3;
const BASE_DELAY = 1000;

for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
  try {
    await sendWebhookOnce(payload, config);
    return; // Success
  } catch (error) {
    if (attempt < MAX_RETRIES) {
      const delay = BASE_DELAY * Math.pow(2, attempt - 1);
      await sleep(delay);
    } else {
      await storeInDLQ(record, 'webhook_delivery_failed', error.message);
    }
  }
}
```

**See also:** [WEBHOOK_IMPLEMENTATION_ROADMAP.md](../cv-ai-agent-private/docs/WEBHOOK_IMPLEMENTATION_ROADMAP.md)

## Performance Characteristics

### Latency Metrics

| Stage | Expected Latency |
|-------|-----------------|
| Worker → SQS | < 50ms |
| SQS → Lambda trigger | < 1s (batch) |
| Lambda processing | 100-500ms |
| Lambda → Webhook | 100-300ms |
| Firestore write | < 100ms |
| Firestore → Dashboard | < 1s (WebSocket) |
| **End-to-end** | **2-3 seconds** |

### Cost Analysis (Free Tier)

| Service | Free Tier | Expected Usage | Cost |
|---------|-----------|----------------|------|
| SQS | 1M requests/month | ~10K/month | $0 |
| Lambda (Processor) | 1M invocations | ~5K/month | $0 |
| Lambda (Reporter) | 1M invocations | ~4/month | $0 |
| DynamoDB | 25 GB storage + 25 RCU/WCU | < 1 GB | $0 |
| Cloud Functions | 2M invocations | ~5K/month | $0 |
| Firestore | 50K reads, 20K writes/day | ~200/day | $0 |
| SES | 62K emails/month | ~4/month | $0 |

**Total monthly cost:** $0 (well within free tier)

## Security Best Practices

### AWS IAM Policies

- **Principle of Least Privilege:** Lambda only has access to specific DynamoDB tables
- **No Scan Operations:** Removed `dynamodb:Scan` from IAM policies (forces use of indexes)
- **Encryption:** DynamoDB encryption at rest enabled

### GCP Security

- **Cloud Functions:** Uses HMAC authentication (not IAM for AWS integration)
- **Firestore Rules:** Write-only from backend, public reads for dashboard
- **Service Account:** Minimal permissions (Firestore write, Cloud Logging)

### Environment Variables

**Never commit:**

- `WEBHOOK_SECRET` (AWS Lambda & Cloud Function)
- `WEBHOOK_URL` (AWS Lambda)
- Firebase config (Dashboard `.env.local`)

**Use:**

- AWS Systems Manager Parameter Store (Lambda)
- GCP Secret Manager (Cloud Functions)
- `.env.local` for local development (gitignored)

## Deployment Pipeline

### AWS Components

```bash
# Infrastructure (Terraform)
cd cv-analytics-infrastructure-private/processor-infra
terraform apply

# Processor Lambda
cd cv-analytics-processor-private
npm run build
npm run deploy

# Reporter Lambda
cd cv-analytics-reporter-private
npm run build
npm run deploy
```

### GCP Components

```bash
# Webhook receiver (Cloud Functions)
cd cv-analytics-webhook-receiver-private
gcloud functions deploy cv-analytics-webhook \
  --gen2 \
  --runtime=go121 \
  --region=us-central1 \
  --source=. \
  --entry-point=AnalyticsWebhook \
  --trigger-http \
  --allow-unauthenticated \
  --set-secrets=WEBHOOK_SECRET=webhook-secret:latest \
  --memory=128MB \
  --timeout=10s
```

### Dashboard

```bash
# Local development
cd cv-analytics-dashboard-private
npm install
npm run dev

# Production build
npm run build
firebase deploy --only hosting
```

## Monitoring & Observability

### CloudWatch Metrics (AWS)

- **Processor Lambda:** Invocations, errors, duration, throttles
- **Reporter Lambda:** Invocations, errors, email sent
- **SQS:** Messages sent, received, deleted, DLQ depth
- **DynamoDB:** Read/write capacity, throttles

### Cloud Logging (GCP)

- **Cloud Functions:** Request logs, errors, signature validation failures
- **Firestore:** Write operations, security rule violations

### Dashboard Monitoring

- **Console Errors:** Real-time error tracking in browser
- **Firebase Analytics:** User engagement, session duration

## Future Enhancements

### Phase 1: Reliability

- [x] Webhook retry logic with exponential backoff ✅ (December 2025)
- [x] Webhook DLQ for failed deliveries ✅ (December 2025)
- [x] CloudWatch alarms for Lambda errors ✅ (December 2025)
- [x] Firestore write error handling ✅ (December 2025)

### Phase 2: Performance

- [ ] Lambda reserved concurrency (prevent cold starts)
- [ ] DynamoDB auto-scaling (if usage grows)
- [ ] Firestore composite indexes for complex queries
- [ ] Dashboard pagination (if > 1000 records)

### Phase 3: Features

- [ ] Session analytics (multi-query conversations)
- [ ] Performance trends over time
- [ ] A/B testing for prompt variations
- [ ] User feedback integration

### Phase 4: Observability

- [ ] Distributed tracing (AWS X-Ray + Cloud Trace)
- [ ] Custom CloudWatch dashboards
- [ ] Alerting on error rate thresholds
- [ ] Weekly report insights (ML-based)

## Related Documentation

- [Dashboard README](./README.md) - Setup and development guide
- [Webhook Receiver README](../cv-analytics-webhook-receiver-private/README.md) - Go Cloud Function details
- [Processor Lambda](../cv-analytics-processor-private/README.md) - Event correlation logic
- [Reporter Lambda](../cv-analytics-reporter-private/README.md) - Weekly email reports
- [Infrastructure](../cv-analytics-infrastructure-private/README.md) - Terraform IaC

## License

Private repository - All rights reserved
