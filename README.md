# vacancy-bot

A Telegram bot that finds QA vacancies and sends me only the new ones.

Built with TypeScript and Node.js, runs on a schedule with GitHub Actions. Developed with AI assistance (Claude); design decisions, testing and maintenance are mine.

## What it does now

- Reads the QA vacancies feed from [DOU](https://jobs.dou.ua/vacancies/?category=QA) (RSS)
- Remembers what was already sent, so each vacancy arrives only once
- Runs every hour, sends messages only between 08:00 and 24:00 Kyiv time

## Roadmap

1. ~~DOU feed → Telegram~~
2. ~~No duplicates, hourly schedule~~
3. More sources (QA Job Board, Djinni) + filters (remote only, QA/SDET only)
4. AI fit score against my profile
5. Forward a LinkedIn post to the bot and get a score back
6. Tests and CI

## Run locally

1. `npm install`
2. Copy `.env.example` to `.env` and fill in the values (no quotes)
3. `npm run chat-id` — prints your Telegram chat ID after you message the bot
4. `npm start` — sends new vacancies (`FORCE_SEND=1` in `.env` skips the time check)

## Run on GitHub

Add two repository secrets in **Settings → Secrets and variables → Actions**: `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`. The workflow in `.github/workflows/vacancies.yml` runs every hour; you can also start it by hand in the **Actions** tab.
