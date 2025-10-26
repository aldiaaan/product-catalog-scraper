
## 🛠️ Tech Stack

- **Runtime**: Bun (TypeScript/JavaScript)
- **Browser Automation**: Puppeteer
- **AI/LLM**: LangChain with OpenAI support
- **Web Framework**: Fastify

## 📋 Prerequisites

- [Bun](https://bun.sh/) installed on your system
- An API key:
  - OpenAI

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd product-catalog-scraper
bun install
```

### 2. Environment Setup

Create a `.env` file in the root directory:

```bash
OPENAI_API_KEY=your_openai_api_key_here
```

### 3. Run the Server

```bash
bun run dev

```

for production

```bash
bun run start

```

The server will start on `http://localhost:3000`

## 📖 API Usage

### Health Check

```bash
GET /api/health
```

Returns server status.

### Scrape Products

```bash
GET /api/scrape?url=<target_url | encode>&perPageTake=<limit>&concurrency=<concurrency>
```

**Parameters:**
- `url` (required): The e-commerce category page URL to scrape (ENCODED)
- `perPageTake` (optional): Maximum products to scrape per page (default: 9999999)
- `concurrency` (optional): Number of concurrent requests (default: 5)

**Example:**
```bash
curl "http://localhost:3000/api/scrape?url=https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dtest%26page%3D2%26sort%3Dasc&perPageTake=10&concurrency=5"
```

**Response:**
```json
{
  "status": "ok",
  "result": [
    {
      "title": "Product Name",
      "price": 29.99,
      "description": "Product description",
      "link": "https://example-store.com/product/123"
    }
  ]
}
```