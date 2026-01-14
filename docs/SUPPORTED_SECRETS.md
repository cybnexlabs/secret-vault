# Supported Secrets & Encryption Value

Complete guide to secret types that SecretVault protects, organized by category with real-world risk analysis and pricing tier availability.

## Why Secret Classification Matters

Not all secrets are created equal. A leaked API key for a free-tier analytics service has different implications than a leaked database password. Understanding secret categories helps you:

- **Prioritize protection** for highest-risk credentials
- **Set appropriate rotation schedules** based on exposure risk
- **Meet compliance requirements** by documenting what you encrypt
- **Justify security investment** with concrete risk scenarios

For technical encryption details, see [TECH_STACK.md](TECH_STACK.md#encryption-strategy).

---

## Secret Categories

SecretVault organizes secrets into six categories based on their function and risk profile.

### 1. Authentication Credentials

**Risk Level: Critical**

Credentials that authenticate your application to external services or validate user identity.

| Secret Type     | Examples                         | Risk if Leaked                                       |
| --------------- | -------------------------------- | ---------------------------------------------------- |
| API Keys        | Stripe, Twilio, SendGrid, OpenAI | Unauthorized charges, data access, service abuse     |
| OAuth Tokens    | GitHub, Google, Slack, Microsoft | Account takeover, repository access, data theft      |
| JWT Secrets     | Application signing keys         | Token forgery, user impersonation, session hijacking |
| SSO Credentials | SAML certificates, OIDC secrets  | Enterprise-wide account compromise                   |

**Real-World Breach: CircleCI (2022)**

Attackers compromised CircleCI's systems and stole customer OAuth tokens stored in the platform. This gave attackers direct access to customer GitHub repositories, enabling source code theft and potential supply chain attacks. CircleCI had to advise all customers to rotate every secret stored in their platform.

**Impact:** Hundreds of organizations potentially affected. Demonstrates that even "trusted" platforms can be compromised.

**SecretVault Protection:**

- AES-256-CTR encryption at rest (secrets never stored in plaintext)
- Audit trail shows exactly who accessed each credential and when
- Automated rotation before credentials become stale attack targets
- Role-based access prevents unnecessary exposure to team members

---

### 2. Database Secrets

**Risk Level: Critical**

Credentials that provide access to your data stores containing user data, financial records, and business-critical information.

| Secret Type         | Examples                                | Risk if Leaked                           |
| ------------------- | --------------------------------------- | ---------------------------------------- |
| Connection Strings  | PostgreSQL, MySQL, MongoDB URLs         | Full database exfiltration               |
| Database Passwords  | Root, admin, application user passwords | Complete database compromise             |
| Replica Credentials | Read replicas, analytics databases      | Data breach, business intelligence theft |
| Cache Credentials   | Redis, Memcached passwords              | Session hijacking, data manipulation     |

**Real-World Breach: Twitch (2021)**

An exposed server configuration containing database credentials led to a massive 125GB data leak including:

- Complete source code for Twitch.tv
- Creator payout reports (financial data)
- Internal security tools
- Unreleased projects

The leak originated from a server misconfiguration that exposed credentials, highlighting how a single database secret can lead to catastrophic data exposure.

**Impact:** $1B+ reputational damage, regulatory scrutiny, creator trust erosion.

**SecretVault Protection:**

- Encrypted connection strings prevent accidental exposure in logs
- Separate read/write credentials with granular permissions
- Rotation schedules ensure credentials don't persist after employee offboarding
- Audit logs provide forensic trail for compliance investigations

---

### 3. Infrastructure Secrets

**Risk Level: High**

Credentials that provide access to your cloud infrastructure, servers, and deployment pipelines.

| Secret Type        | Examples                                              | Risk if Leaked                                  |
| ------------------ | ----------------------------------------------------- | ----------------------------------------------- |
| SSH Keys           | Server access keys, deploy keys                       | Full server compromise, lateral movement        |
| Cloud Credentials  | AWS IAM keys, GCP service accounts, Azure credentials | Resource hijacking, data access, crypto mining  |
| Container Registry | Docker Hub, ECR, GCR tokens                           | Supply chain attacks, malicious image injection |
| Kubernetes Secrets | kubeconfig, service account tokens                    | Cluster takeover, workload compromise           |

**Real-World Breach: Capital One (2019)**

A former AWS employee exploited a misconfigured web application firewall to steal AWS credentials. Using those credentials, the attacker accessed S3 buckets containing:

- 100 million credit card applications
- 140,000 Social Security numbers
- 80,000 bank account numbers

**Impact:** $80M fine from OCC, $190M class action settlement, criminal conviction.

**SecretVault Protection:**

- Cloud credentials never stored in code repositories or .env files
- Time-limited access tokens with automatic rotation
- Separate credentials per environment (dev/staging/prod)
- Integration with AWS KMS for production key management

---

### 4. Application Secrets

**Risk Level: High**

Internal secrets that protect your application's cryptographic operations and data integrity.

| Secret Type       | Examples                                        | Risk if Leaked                        |
| ----------------- | ----------------------------------------------- | ------------------------------------- |
| Encryption Keys   | AES master keys, data encryption keys           | All encrypted data becomes readable   |
| Signing Keys      | Code signing certificates, webhook verification | Malware distribution, request forgery |
| Session Secrets   | Cookie signing keys, CSRF tokens                | Session hijacking, cross-site attacks |
| Backup Encryption | Backup encryption passwords                     | Historical data exposure              |

**Real-World Breach: SolarWinds (2020)**

Attackers compromised SolarWinds' build system and injected malicious code into the Orion software update. The attack succeeded because attackers obtained code signing keys, allowing malicious updates to appear legitimate.

The compromised update was distributed to 18,000+ organizations including:

- US Treasury Department
- US Department of Homeland Security
- Microsoft, Intel, Cisco
- Fortune 500 companies

**Impact:** Estimated $100B+ in damages across affected organizations. Multi-year nation-state operation.

**SecretVault Protection:**

- Signing keys stored with highest permission restrictions
- Mandatory multi-person approval for key access
- Immutable audit trail for compliance and forensics
- Key versioning supports rotation without service disruption

---

### 5. Third-Party Integrations

**Risk Level: Medium-High**

API credentials for external services that process payments, send communications, or analyze data.

| Secret Type        | Examples                               | Risk if Leaked                              |
| ------------------ | -------------------------------------- | ------------------------------------------- |
| Payment Processors | Stripe secret keys, PayPal credentials | Fraudulent transactions, refund abuse       |
| Communication APIs | Twilio, SendGrid, Mailgun              | Spam campaigns, phishing attacks, SMS fraud |
| Analytics Services | Segment, Mixpanel, Amplitude           | Data manipulation, competitive intelligence |
| AI/ML APIs         | OpenAI, Anthropic, Google AI           | Unauthorized usage, cost exploitation       |

**Real-World Breach: Uber (2022)**

An attacker gained access to Uber's internal systems through a compromised Slack webhook. From there, they accessed:

- Internal Slack channels
- AWS and GCP credentials
- Source code repositories
- Vulnerability reports

The attacker posted screenshots of internal systems to demonstrate access, causing significant reputational damage.

**Impact:** Stock price drop, regulatory investigations, security team restructuring.

**SecretVault Protection:**

- API keys isolated per integration (Stripe keys separate from SendGrid)
- Usage alerts detect anomalous API consumption
- Rotation schedules aligned with vendor recommendations
- Revocation workflow for immediate incident response

---

### 6. Environment Configuration

**Risk Level: Medium**

Configuration values that, while not directly credentials, can expand attack surface or leak sensitive information.

| Secret Type   | Examples                                          | Risk if Leaked                                     |
| ------------- | ------------------------------------------------- | -------------------------------------------------- |
| Feature Flags | LaunchDarkly keys, feature toggle configs         | Unauthorized feature access, A/B test manipulation |
| Internal URLs | Admin panels, staging environments, internal APIs | Attack surface expansion, reconnaissance           |
| Debug Tokens  | Sentry DSN, logging service keys                  | Error message exposure, information disclosure     |
| Webhook URLs  | Slack webhooks, Discord notifications             | Social engineering, phishing                       |

**Why Environment Config Matters**

While these secrets may seem less critical, they often provide the reconnaissance attackers need:

- Internal URLs reveal infrastructure architecture
- Debug tokens expose error messages with stack traces
- Feature flags can enable hidden administrative features
- Webhook URLs enable social engineering attacks

**SecretVault Protection:**

- All configuration encrypted (no "low priority" plaintext)
- Environment-specific secrets (dev webhooks separate from prod)
- Audit trail helps identify reconnaissance attempts
- Easy rotation when URLs or endpoints change

---

## Encryption Value Proposition

### What We Encrypt

Every secret stored in SecretVault is protected with military-grade encryption:

| Layer                     | Implementation                                            |
| ------------------------- | --------------------------------------------------------- |
| **Algorithm**             | AES-256-CTR (Advanced Encryption Standard, Counter Mode)  |
| **Key Derivation**        | PBKDF2 with 1,000,000 iterations                          |
| **Initialization Vector** | Random 16 bytes per secret (prevents pattern analysis)    |
| **Authentication**        | HMAC-SHA256 (prevents tampering, ensures integrity)       |
| **Key Storage**           | AWS KMS (production) / Local encrypted file (development) |

### Before vs. After SecretVault

| Without SecretVault                   | With SecretVault                       |
| ------------------------------------- | -------------------------------------- |
| Secrets in plaintext `.env` files     | AES-256 encrypted at rest              |
| Scattered across GitHub, Slack, email | Single source of truth                 |
| No idea who accessed what             | Full audit trail (user, IP, timestamp) |
| Manual rotation (rarely happens)      | Automated rotation (30/60/90 days)     |
| Shared via insecure channels          | Role-based access control              |
| Single compromise exposes everything  | Defense in depth architecture          |
| No compliance documentation           | Audit logs satisfy SOC 2, GDPR, HIPAA  |

### Compliance Benefits

SecretVault's encryption and audit capabilities help satisfy:

| Standard      | Requirement                        | How SecretVault Helps                     |
| ------------- | ---------------------------------- | ----------------------------------------- |
| **SOC 2**     | Access logging, encryption at rest | Complete audit trail, AES-256 encryption  |
| **GDPR**      | Protection of personal data        | Encryption prevents unauthorized access   |
| **HIPAA**     | PHI safeguards                     | Encryption + access controls + audit logs |
| **PCI-DSS**   | Cardholder data encryption         | AES-256 meets encryption requirements     |
| **ISO 27001** | Information security controls      | Comprehensive security documentation      |

---

## Pricing Tier Availability

All pricing tiers include AES-256 encryption and support for all secret categories. Tiers differ in limits, retention, and advanced features.

| Feature                        | Free                 | Team                          | Enterprise          |
| ------------------------------ | -------------------- | ----------------------------- | ------------------- |
| **Price**                      | $0/month             | $59/month                     | $199/month          |
| **Secrets Limit**              | 10                   | 500                           | Unlimited           |
| **Secret Categories**          | All 6                | All 6                         | All 6               |
| **AES-256 Encryption**         | Yes                  | Yes                           | Yes                 |
| **Audit Log Retention**        | 7 days               | 90 days                       | Unlimited           |
| **Auto-Rotation**              | -                    | Yes                           | Yes                 |
| **Custom Rotation Schedules**  | -                    | -                             | Yes                 |
| **Team Members**               | 2                    | 10                            | Unlimited           |
| **Role-Based Permissions**     | Basic (admin/viewer) | Full (admin/developer/viewer) | Full + Custom Roles |
| **GitHub Actions Integration** | Yes                  | Yes                           | Yes                 |
| **Mobile Emergency Access**    | -                    | Yes                           | Yes                 |
| **SSO/SAML**                   | -                    | -                             | Yes                 |
| **Priority Support**           | -                    | -                             | Yes                 |
| **SLA**                        | -                    | 99.9%                         | 99.99%              |

### Tier Recommendations

| Use Case                                 | Recommended Tier   |
| ---------------------------------------- | ------------------ |
| Solo developer, side projects            | Free               |
| Startup (2-10 engineers)                 | Team               |
| Startup (10-50 engineers)                | Enterprise         |
| Compliance requirements (SOC 2, HIPAA)   | Enterprise         |
| Multiple environments (dev/staging/prod) | Team or Enterprise |

---

## Security Statistics

Understanding the threat landscape helps justify security investment:

| Statistic                                                   | Source                         |
| ----------------------------------------------------------- | ------------------------------ |
| **6M+ secrets leaked on GitHub annually**                   | GitHub Secret Scanning Report  |
| **$4.45M average data breach cost**                         | IBM Cost of a Data Breach 2023 |
| **82% of breaches involve human element**                   | Verizon DBIR 2023              |
| **207 days median time to detect breach**                   | IBM Cost of a Data Breach 2023 |
| **277 days average breach lifecycle**                       | IBM Cost of a Data Breach 2023 |
| **$180 per record cost for breaches involving credentials** | IBM Cost of a Data Breach 2023 |

### The Cost of Inaction

A startup with 1,000 user records faces potential exposure of:

- **Direct costs:** $180,000+ (breach response, notification, remediation)
- **Indirect costs:** Customer churn, reputation damage, fundraising impact
- **Regulatory fines:** GDPR fines up to 4% of annual revenue

SecretVault at $59/month provides insurance against six-figure breach costs.

---

## Quick Reference: Secret Type to Category

| If you're storing...  | Category                   | Risk Level  |
| --------------------- | -------------------------- | ----------- |
| Stripe API key        | Authentication Credentials | Critical    |
| DATABASE_URL          | Database Secrets           | Critical    |
| AWS_SECRET_ACCESS_KEY | Infrastructure Secrets     | High        |
| JWT_SECRET            | Application Secrets        | High        |
| SENDGRID_API_KEY      | Third-Party Integrations   | Medium-High |
| SENTRY_DSN            | Environment Configuration  | Medium      |

---

## Next Steps

1. **Inventory your secrets** - List all credentials across .env files, GitHub secrets, and team communications
2. **Classify by category** - Use this guide to understand risk levels
3. **Prioritize migration** - Start with Critical and High risk secrets
4. **Set rotation schedules** - Configure automated rotation based on risk
5. **Enable audit logging** - Track access for compliance and security

Ready to secure your secrets? [Get started with SecretVault](https://secretvault.io).
