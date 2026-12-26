# Twiggy Genie

Order food from any AI assistant over MCP, with the safety rules in server code.
India AI Open, Round 2 (AI Engineer). **Build in progress**: this README is completed at the end.

```bash
npm ci
cp .env.example .env.local   # add your Postgres URL and a model key
npm run seed
npm run dev                  # web app, Commerce API and /mcp on http://localhost:3000
npm test
node scripts/smoke.ts        # real MCP client against the running server
```
